import * as React from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import {
  DISPLAY_GLASS,
  HOMEVIEW_BASE,
  HOMEVIEW_COLORWAYS,
  HOMEVIEW_DEFAULT_VARIANT,
  HOMEVIEW_DISPLAY,
  HOMEVIEW_GRILLE,
  HOMEVIEW_HINGE,
  HOMEVIEW_STAGE_OFFSET,
  HOMEVIEW_VARIANTS,
  HOMEVIEW_WALL,
  SCREEN_REGIONS,
  findColorway,
  homeViewTilt,
  roundedRectShape,
  smoothShaded,
  type HomeViewVariant,
} from '../../core'
import { checkColorway, checkDeviceVariant } from '../../core/lifecycle'
import { DeviceScreen } from '../../screen/device-screen'
import { collectSlots, createSlots, resolveSurface, type SurfaceProps } from '../../slots'
import { StudioMaterial } from '../../studio-material'

type GroupProps = ThreeElements['group']

export interface HomeViewProps extends Omit<GroupProps, 'children' | 'color'>, SurfaceProps {
  /**
   * Anything you want on the display: React components, an <iframe>, a
   * <video>… Wrap in `<HomeView.Screen>` to set per-screen surface props.
   */
  children?: React.ReactNode
  /**
   * Which HomeView to render: `tabletop` (the default - the display on its
   * stainless-steel hinge over the domed speaker base) or `wall` (HomeView
   * Wall Mounted - the display slab alone).
   */
  variant?: HomeViewVariant
  /**
   * Aluminium finish of the slab and the base. Takes a retail colorway id
   * from `HOMEVIEW_COLORWAYS` (`silver`, `starlight`, `rosepink`, `spacegray`
   * on the tabletop; `silver`, `spacegray` on the wall) or any CSS color. A
   * colorway id wins over a CSS color of the same name - pass hex if you
   * meant the CSS one.
   */
  color?: string
  /**
   * How far the display tilts back on its hinge, in degrees from upright:
   * 0 to 60, default 20. The tabletop only - the wall slab hangs flat.
   */
  tilt?: number
  /**
   * CSS pixel width of the virtual display. The default 544 is the 1088 px
   * square panel at 2x.
   */
  resolution?: number
}

const ALUMINIUM = { metalness: 0.5, roughness: 0.42 } as const
/** The hinge's polished stainless steel: brighter than the aluminium and
 * glossier. Only part metal to the renderer, though: a full mirror has nothing
 * to show underneath but the studio's dark floor, where the real one reflects
 * the pale dome and slab it sits between. */
const STEEL = { color: '#eef0f2', metalness: 0.6, roughness: 0.3, envMapIntensity: 1.5 } as const
/** The inside of a hole or a port. */
const DARK = '#141518'
/** How far the hinge's sleeve is let into the slab's back, so the two meet
 * without a seam. */
const SEAT = 0.01

/**
 * Where the display's speaker holes go: three rows along the bottom edge and
 * on up both bottom corners, each hole with the outward normal of the wall it
 * is in. Follows `roundedRectShape`'s quadratic corner exactly, then steps out
 * by the bevel onto the side wall the extrusion builds there.
 */
function speakerHoles() {
  const { body, speaker } = HOMEVIEW_DISPLAY
  const w = body.width / 2 - body.bevel
  const h = body.height / 2 - body.bevel
  const r = body.radius - body.bevel
  // The right half of the strip, measured from the middle of the bottom edge:
  // the straight run, then the bottom-right corner from the bottom edge's end
  // round to the side's.
  const straight = w - r
  const p0 = new THREE.Vector2(w - r, -h)
  const c = new THREE.Vector2(w, -h)
  const p1 = new THREE.Vector2(w, -h + r)
  const at = (t: number) =>
    new THREE.Vector2(
      (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * c.x + t ** 2 * p1.x,
      (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * c.y + t ** 2 * p1.y
    )
  const normalAt = (t: number) => {
    const d = new THREE.Vector2(
      2 * (1 - t) * (c.x - p0.x) + 2 * t * (p1.x - c.x),
      2 * (1 - t) * (c.y - p0.y) + 2 * t * (p1.y - c.y)
    )
    // The tangent runs right along the bottom and then up the side, so a
    // quarter turn clockwise points it out of the slab: (0, -1) on the
    // bottom, (1, 0) on the side.
    return new THREE.Vector2(d.y, -d.x).normalize()
  }
  // The corner, sampled finely with the distance along the strip to each
  // sample, so holes can be laid at the grid's pitch.
  const corner: { s: number; x: number; y: number; nx: number; ny: number }[] = []
  let s = straight
  let last = at(0)
  for (let i = 0; i <= 400; i++) {
    const point = at(i / 400)
    s += point.distanceTo(last)
    last = point
    const normal = normalAt(i / 400)
    corner.push({
      s,
      x: point.x + normal.x * body.bevel,
      y: point.y + normal.y * body.bevel,
      nx: normal.x,
      ny: normal.y,
    })
  }
  const place = (along: number) =>
    along <= straight ? { x: along, y: -body.height / 2, nx: 0, ny: -1 } : corner.find((sample) => sample.s >= along)
  // The strip stops where its holes would reach `rise` above the bottom.
  const top = -body.height / 2 + speaker.rise - speaker.radius
  const holes: { x: number; y: number; z: number; nx: number; ny: number }[] = []
  speaker.rows.forEach((z, row) => {
    // A hex grid: the middle row has a hole on the centre line and the outer
    // rows straddle it. The left half mirrors the right.
    for (let along = row % 2 === 1 ? 0 : speaker.pitch / 2; ; along += speaker.pitch) {
      const hole = place(along)
      if (!hole || hole.y > top) break
      holes.push({ x: hole.x, y: hole.y, z, nx: hole.nx, ny: hole.ny })
      if (along > 0) holes.push({ x: -hole.x, y: hole.y, z, nx: -hole.nx, ny: hole.ny })
    }
  })
  return holes
}

/** Dark pinholes facing out of the slab's edges, in one draw call. */
function Pinholes({ holes, radius }: { holes: ReturnType<typeof speakerHoles>; radius: number }) {
  const meshRef = React.useRef<THREE.InstancedMesh>(null!)
  const geometry = React.useMemo(() => new THREE.CircleGeometry(radius, 16), [radius])
  React.useEffect(() => () => geometry.dispose(), [geometry])
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const forward = new THREE.Vector3(0, 0, 1)
    const one = new THREE.Vector3(1, 1, 1)
    holes.forEach((hole, i) => {
      q.setFromUnitVectors(forward, new THREE.Vector3(hole.nx, hole.ny, 0))
      // A hair proud of the wall, so the depth test never ties with it.
      const p = new THREE.Vector3(hole.x + hole.nx * 0.0006, hole.y + hole.ny * 0.0006, hole.z)
      meshRef.current.setMatrixAt(i, m.compose(p, q, one))
    })
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [holes])
  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, holes.length]} geometry={geometry}>
      <meshStandardMaterial color={DARK} roughness={0.8} />
    </instancedMesh>
  )
}

/**
 * A stadium-shaped patch facing -z, for what sits flush in a back surface:
 * flat, or wrapped round a cylinder of `bend` radius about the y axis so it
 * follows the base's wall. `lift` stands it off the surface, enough for the
 * depth test and no more. Built in strips across its width, because a patch
 * triangulated from its outline alone would cut straight through the curve.
 */
function stadiumPatch(width: number, height: number, lift: number, bend?: number) {
  const columns = 48
  const end = height / 2
  const positions: number[] = []
  const normals: number[] = []
  const indices: number[] = []
  for (let i = 0; i <= columns; i++) {
    const x = (i / columns - 0.5) * width
    // Half the patch's height here: full along the middle, rounding off to
    // nothing over the last `end` of each side.
    const into = Math.max(0, Math.abs(x) - (width / 2 - end))
    const half = Math.sqrt(Math.max(0, end * end - into * into))
    const a = bend ? x / bend : 0
    const px = bend ? Math.sin(a) * (bend + lift) : x
    const pz = bend ? -Math.cos(a) * (bend + lift) : -lift
    for (const y of [half, -half]) {
      positions.push(px, y, pz)
      normals.push(Math.sin(a), 0, -Math.cos(a))
    }
    if (i < columns) {
      const k = i * 2
      indices.push(k, k + 3, k + 1, k, k + 2, k + 3)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setIndex(indices)
  return geometry
}

/**
 * A USB-C receptacle, flush in a surface facing -z: the dark opening and the
 * contact tongue across its middle. `bend` wraps it round the base's wall.
 */
function UsbC({ width, height, lift, bend }: { width: number; height: number; lift: number; bend?: number }) {
  const [opening, tongue] = React.useMemo(
    () => [stadiumPatch(width, height, lift, bend), stadiumPatch(width * 0.62, height * 0.26, lift + 0.0006, bend)],
    [width, height, lift, bend]
  )
  React.useEffect(
    () => () => {
      opening.dispose()
      tongue.dispose()
    },
    [opening, tongue]
  )
  return (
    <>
      <mesh geometry={opening}>
        <meshStandardMaterial color="#08090b" roughness={0.6} />
      </mesh>
      <mesh geometry={tongue}>
        <meshStandardMaterial color="#3c4048" metalness={0.65} roughness={0.4} />
      </mesh>
    </>
  )
}

/**
 * The speaker grille's hex perforation, painted once into a tile that repeats
 * round the base. A tile is one hole wide and two rows tall: the lower row's
 * hole is split across the tile's sides and the upper row's is in its middle,
 * so neighbouring rows interlock.
 */
function meshTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const { mesh } = HOMEVIEW_BASE
  const { row, count, pitch } = HOMEVIEW_GRILLE
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = Math.round(canvas.width * ((row * 2) / pitch))
  const ctx = canvas.getContext('2d')!
  const r = (mesh.hole / pitch) * canvas.width
  ctx.fillStyle = '#ffffff'
  const dot = (x: number, y: number) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  dot(canvas.width / 2, canvas.height / 4)
  for (const x of [0, canvas.width]) dot(x, (canvas.height * 3) / 4)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  // Whole holes both ways: `count` of them round the wall, so there is no
  // seam, and `rows` up the band, so none is cut off at its edges.
  texture.repeat.set(count, mesh.rows / 2)
  texture.anisotropy = 8
  return texture
}

/**
 * The domed speaker base: a lathe of the side view's profile - the foot's
 * rounded edge, the straight wall, the half-ellipsoid dome - in the slab's
 * aluminium, standing on its satin foot ring, with the perforated band round
 * the bottom of the wall and the USB-C port in it at the back.
 */
function Base({ color }: { color: string }) {
  const { radius, wallHeight, domeHeight, edge, foot, mesh, usbC } = HOMEVIEW_BASE
  const { row, pitch } = HOMEVIEW_GRILLE
  const bodyGeometry = React.useMemo(() => {
    const points: THREE.Vector2[] = [new THREE.Vector2(0, foot.height)]
    // The bottom edge, rounded up from the foot onto the wall.
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2)
      points.push(new THREE.Vector2(radius - edge + Math.cos(a) * edge, foot.height + edge + Math.sin(a) * edge))
    }
    // The dome: a quarter ellipse from the wall's top to the apex.
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * (Math.PI / 2)
      points.push(new THREE.Vector2(Math.max(0, Math.cos(a) * radius), wallHeight + Math.sin(a) * domeHeight))
    }
    return new THREE.LatheGeometry(points, 128)
  }, [radius, wallHeight, domeHeight, edge, foot.height])
  // The grille's band: the same profile a hair outside the wall, bottom edge's
  // rounding included, since the band starts on it. Evenly spaced up the band,
  // so the lathe's v coordinate, and with it the rows, is even too.
  const grilleGeometry = React.useMemo(() => {
    const points: THREE.Vector2[] = []
    for (let i = 0; i <= 24; i++) {
      const y = mesh.bottom + (i / 24) * (mesh.top - mesh.bottom)
      const below = Math.max(0, foot.height + edge - y)
      points.push(new THREE.Vector2(radius - edge + Math.sqrt(edge * edge - below * below) + 0.0008, y))
    }
    return new THREE.LatheGeometry(points, 128)
  }, [radius, edge, foot.height, mesh])
  // The grille leaves the wall solid round the port: three rows tall, and wide
  // enough to take five holes out of the middle row and four out of the rows
  // either side of it, without clipping the next ones along.
  const island = React.useMemo(() => stadiumPatch(pitch * 4.75, row * 3, 0.0014, radius), [pitch, row, radius])
  const grille = React.useMemo(meshTexture, [])
  const footColor = React.useMemo(() => '#' + new THREE.Color(color).multiplyScalar(0.8).getHexString(), [color])
  React.useEffect(
    () => () => {
      bodyGeometry.dispose()
      grilleGeometry.dispose()
      island.dispose()
      grille?.dispose()
    },
    [bodyGeometry, grilleGeometry, island, grille]
  )

  return (
    <group>
      <mesh geometry={bodyGeometry}>
        <meshPhysicalMaterial color={color} {...ALUMINIUM} />
      </mesh>
      {/* the satin foot ring it stands on, a shade under the aluminium */}
      <mesh position-y={foot.height / 2}>
        <cylinderGeometry args={[foot.radius, foot.radius, foot.height, 64]} />
        <meshStandardMaterial color={footColor} roughness={0.8} />
      </mesh>
      {/* the speaker grille's perforations. The lathe starts at the front, so
          the back is on a tile's side, where the middle row has a hole. */}
      {grille && (
        <mesh geometry={grilleGeometry}>
          <meshStandardMaterial color="#2c2e32" alphaMap={grille} transparent depthWrite={false} roughness={0.9} />
        </mesh>
      )}
      {/* USB-C on the back, where the cable leaves: flush, in solid wall */}
      <group position-y={usbC.y}>
        <mesh geometry={island}>
          <meshPhysicalMaterial color={color} {...ALUMINIUM} />
        </mesh>
        <UsbC width={usbC.width} height={usbC.height} lift={0.002} bend={radius} />
      </group>
    </group>
  )
}

function HomeViewImpl({
  children,
  variant = HOMEVIEW_DEFAULT_VARIANT,
  color: colorProp,
  tilt,
  surfaceBackground = '#000000',
  resolution = HOMEVIEW_DISPLAY.resolution,
  surfaceStyle,
  ...groupProps
}: HomeViewProps) {
  checkDeviceVariant('homeView', variant, 'HomeView')
  checkColorway(HOMEVIEW_COLORWAYS, variant, colorProp, 'HomeView')
  const screen = collectSlots(children, SCREEN_REGIONS).screen
  // `color` doubles as the colorway selector: a catalog id resolves to that
  // retail finish, anything else is passed through as a raw CSS color.
  const retail = findColorway(HOMEVIEW_COLORWAYS[variant], colorProp)
  const color = retail?.color ?? colorProp ?? HOMEVIEW_COLORWAYS[variant][0]!.color
  const onBase = HOMEVIEW_VARIANTS[variant].base
  const angle = onBase ? (homeViewTilt(tilt) * Math.PI) / 180 : 0
  const offset = HOMEVIEW_STAGE_OFFSET[variant]
  const { body, glass, display, camera, frontMic, sideMic, rearMic } = HOMEVIEW_DISPLAY
  const hinge = HOMEVIEW_HINGE

  const bodyGeometry = React.useMemo(() => {
    const shape = roundedRectShape(body.width - body.bevel * 2, body.height - body.bevel * 2, body.radius - body.bevel)
    const depth = body.depth - body.bevel * 2
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: body.bevel,
      bevelSize: body.bevel,
      bevelSegments: 6,
      curveSegments: 32,
    })
    geometry.translate(0, 0, -depth / 2)
    return smoothShaded(geometry)
  }, [body])
  const glassGeometry = React.useMemo(
    () => new THREE.ShapeGeometry(roundedRectShape(glass.width, glass.height, glass.radius), 32),
    [glass]
  )
  const holes = React.useMemo(speakerHoles, [])
  React.useEffect(
    () => () => {
      bodyGeometry.dispose()
      glassGeometry.dispose()
    },
    [bodyGeometry, glassGeometry]
  )

  const face = body.depth / 2

  // The slab in its own frame: centred, face toward +z.
  const slab = (
    <>
      <mesh geometry={bodyGeometry}>
        <meshPhysicalMaterial color={color} {...ALUMINIUM} />
      </mesh>

      {/* cover glass: the black border round the panel, to the bevel */}
      <mesh geometry={glassGeometry} position-z={face + 0.001}>
        <meshPhysicalMaterial color="#020205" {...DISPLAY_GLASS} />
      </mesh>

      {/* the Center Stage camera, centred in the top border, and the front
          microphone's pinhole on its line */}
      <mesh rotation-x={Math.PI / 2} position={[0, camera.y, face + 0.002]}>
        <cylinderGeometry args={[camera.radius, camera.radius, 0.002, 24]} />
        <meshPhysicalMaterial color="#0c1524" metalness={0.4} roughness={0.15} clearcoat={1} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[frontMic.x, camera.y, face + 0.002]}>
        <cylinderGeometry args={[frontMic.radius, frontMic.radius, 0.002, 12]} />
        <meshStandardMaterial color="#1a1c20" roughness={0.6} />
      </mesh>

      {/* left and right microphones, halfway up each side edge */}
      {([1, -1] as const).map((side) => (
        <mesh key={side} rotation-z={Math.PI / 2} position={[side * (body.width / 2 + 0.0004), 0, 0]}>
          <cylinderGeometry args={[sideMic.radius, sideMic.radius, 0.002, 12]} />
          <meshStandardMaterial color={DARK} roughness={0.8} />
        </mesh>
      ))}

      {/* the rear microphone, on the back below the top edge */}
      <mesh rotation-x={Math.PI / 2} position={[0, body.height / 2 - rearMic.fromTop, -face - 0.0004]}>
        <cylinderGeometry args={[rearMic.radius, rearMic.radius, 0.002, 12]} />
        <meshStandardMaterial color={DARK} roughness={0.8} />
      </mesh>

      {/* the wall model's USB-C connectors, flush in the back */}
      {!onBase &&
        HOMEVIEW_WALL.usbC.ys.map((y) => (
          <group key={y} position={[0, y, -face]}>
            <UsbC width={HOMEVIEW_WALL.usbC.width} height={HOMEVIEW_WALL.usbC.height} lift={0.0006} />
          </group>
        ))}

      {/* the display's speaker grille, along the bottom edge and up its corners */}
      <Pinholes holes={holes} radius={HOMEVIEW_DISPLAY.speaker.radius} />

      {/* the live screen: real DOM, CSS3D-transformed onto the panel */}
      <DeviceScreen
        finish="glass"
        width={display.width}
        height={display.height}
        radius={display.radius}
        position={[0, 0, face + 0.004]}
        {...resolveSurface(screen, {
          surfaceBackground,
          resolution,
          surfaceStyle,
        })}
      >
        {screen?.children}
      </DeviceScreen>
    </>
  )

  return (
    <group {...groupProps}>
      <group position={[0, offset.y, offset.z]}>
        {onBase ? (
          <>
            {/* the display turns about this group's origin, a point on the
                hinge's axis behind the slab */}
            <group rotation-x={-angle}>
              <group position={[0, body.height / 2 - hinge.fromBottom, hinge.standoff + body.depth / 2]}>{slab}</group>
              {/* the polished steel sleeve: fixed square to the slab's back,
                  from just inside it, through the pivot and on into the dome */}
              <mesh rotation-x={Math.PI / 2} position-z={(hinge.standoff + SEAT - hinge.sink) / 2}>
                <cylinderGeometry args={[hinge.radius, hinge.radius, hinge.standoff + SEAT + hinge.sink, 48]} />
                <StudioMaterial {...STEEL} />
              </mesh>
            </group>
            <group position={[0, -hinge.height, -hinge.reach]}>
              <Base color={color} />
            </group>
          </>
        ) : (
          slab
        )}
      </group>
    </group>
  )
}
HomeViewImpl.displayName = 'HomeView'

/** The device's compound slots, shared by `<HomeView>` and `<HomeViewMockup>`. */
export const homeViewSlots = createSlots(SCREEN_REGIONS)

/**
 * A procedurally built Apple HomeView (2026): the 7" square display in its
 * 145.5 mm aluminium slab - black glass to a thin aluminium rim, the Center
 * Stage camera and front microphone in the top border, a microphone halfway
 * up each side and one on the back, and a speaker grille along the bottom
 * edge and up its corners. `variant="tabletop"` stands it on its polished
 * stainless-steel hinge over the domed speaker base, perforated round its
 * foot, with the display tilting back up to 60°; `variant="wall"` is HomeView
 * (Wall Mounted), the slab alone, its USB-C connectors on the back. No 3D
 * asset files are loaded.
 *
 * Must be rendered inside a react-three-fiber `<Canvas>` (or `<MockupCanvas>`).
 */
export const HomeView = Object.assign(HomeViewImpl, homeViewSlots)
