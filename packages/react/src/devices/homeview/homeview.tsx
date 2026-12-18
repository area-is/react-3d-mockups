import * as React from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'
import {
  HOMEVIEW_BASE,
  HOMEVIEW_COLORWAYS,
  HOMEVIEW_DEFAULT_VARIANT,
  HOMEVIEW_DISPLAY,
  HOMEVIEW_HINGE,
  HOMEVIEW_STAGE_OFFSET,
  HOMEVIEW_VARIANTS,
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
   * 0 to 55, default 20. The tabletop only - the wall slab hangs flat.
   */
  tilt?: number
  /**
   * CSS pixel width of the virtual display. The default 544 is the 1088 px
   * square panel at 2x.
   */
  resolution?: number
}

const ALUMINIUM = { metalness: 0.5, roughness: 0.42 } as const
/** The hinge's stainless steel: brighter than the aluminium, with a satin
 * sheen rather than a mirror, which would only show the studio's dark sides. */
const STEEL = { color: '#dfe2e6', metalness: 0.9, roughness: 0.26, envMapIntensity: 1.4 } as const

/**
 * The slab's corners as a list of points round the outline, with each one's
 * outward normal - where the speaker holes on a bottom corner's curved edge
 * go. Follows `roundedRectShape`'s quadratic corner exactly, then steps out by
 * the bevel onto the side wall the extrusion builds there.
 */
function speakerHoles() {
  const { body, speaker } = HOMEVIEW_DISPLAY
  const w = body.width / 2 - body.bevel
  const h = body.height / 2 - body.bevel
  const r = body.radius - body.bevel
  // Bottom-right corner: from the side's end, through the corner, to the
  // bottom edge's end.
  const p0 = new THREE.Vector2(w, -h + r)
  const c = new THREE.Vector2(w, -h)
  const p1 = new THREE.Vector2(w - r, -h)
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
    // The tangent runs down the side and then left along the bottom, so a
    // quarter turn anticlockwise points it out of the slab: (1, 0) on the
    // side, (0, -1) on the bottom.
    return new THREE.Vector2(-d.y, d.x).normalize()
  }
  // Walk the curve finely, keeping the stretch whose normal sits between
  // `from` and `to` degrees below the side, and lay holes along it at the
  // grid's pitch: the outer columns on whole steps, the middle one on halves.
  const samples: { point: THREE.Vector2; normal: THREE.Vector2; s: number }[] = []
  let s = 0
  let last = at(0)
  for (let i = 0; i <= 400; i++) {
    const t = i / 400
    const point = at(t)
    s += point.distanceTo(last)
    last = point
    const normal = normalAt(t)
    const angle = (Math.atan2(-normal.y, normal.x) * 180) / Math.PI
    if (angle >= speaker.from && angle <= speaker.to) samples.push({ point, normal, s })
  }
  const start = samples[0]!.s
  const end = samples[samples.length - 1]!.s
  const holes: { x: number; y: number; z: number; nx: number; ny: number }[] = []
  speaker.columns.forEach((z, column) => {
    const offset = column === 1 ? speaker.pitch / 2 : 0
    for (let along = start + offset; along <= end; along += speaker.pitch) {
      const sample = samples.reduce((best, x) => (Math.abs(x.s - along) < Math.abs(best.s - along) ? x : best))
      const { point, normal } = sample
      holes.push({
        x: point.x + normal.x * body.bevel,
        y: point.y + normal.y * body.bevel,
        z,
        nx: normal.x,
        ny: normal.y,
      })
    }
  })
  // Both bottom corners: the left one mirrors the right.
  return [...holes, ...holes.map((hole) => ({ ...hole, x: -hole.x, nx: -hole.nx }))]
}

/** Dark pinholes facing out of the slab's edges, in one draw call. */
function Pinholes({ holes, radius }: { holes: ReturnType<typeof speakerHoles>; radius: number }) {
  const meshRef = React.useRef<THREE.InstancedMesh>(null!)
  const geometry = React.useMemo(() => new THREE.CircleGeometry(radius, 12), [radius])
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
      <meshStandardMaterial color="#141518" roughness={0.8} />
    </instancedMesh>
  )
}

/**
 * The speaker grille's hex perforation, painted once into a tile that repeats
 * round the base: one hole at the tile's middle and a half-pitch-offset one
 * split across its corners, so neighbouring rows interlock.
 */
function meshTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null
  const { mesh, radius } = HOMEVIEW_BASE
  const row = mesh.pitch * (Math.sqrt(3) / 2)
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = Math.round(64 * ((row * 2) / mesh.pitch))
  const ctx = canvas.getContext('2d')!
  const r = (mesh.hole / mesh.pitch) * canvas.width
  ctx.fillStyle = '#ffffff'
  const dot = (x: number, y: number) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  dot(canvas.width / 2, canvas.height / 4)
  for (const x of [0, canvas.width]) for (const y of [(canvas.height * 3) / 4]) dot(x, y)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  // A whole number of holes round the circumference, so the seam is invisible.
  texture.repeat.set(Math.round((2 * Math.PI * radius) / mesh.pitch), (mesh.top - mesh.bottom) / (row * 2))
  texture.anisotropy = 8
  return texture
}

/**
 * The domed speaker base: a lathe of the side view's profile - the foot's
 * rounded edge, the straight wall, the half-ellipsoid dome - in the slab's
 * aluminium, standing on its satin foot ring, with the perforated band round
 * the bottom of the wall and the USB-C port at the back.
 */
function Base({ color }: { color: string }) {
  const { radius, wallHeight, domeHeight, edge, foot, mesh, usbC } = HOMEVIEW_BASE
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
  const grille = React.useMemo(meshTexture, [])
  const footColor = React.useMemo(() => '#' + new THREE.Color(color).multiplyScalar(0.8).getHexString(), [color])
  React.useEffect(
    () => () => {
      bodyGeometry.dispose()
      grille?.dispose()
    },
    [bodyGeometry, grille]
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
      {/* the speaker grille's perforations, a hair outside the wall */}
      {grille && (
        <mesh position-y={(mesh.top + mesh.bottom) / 2}>
          <cylinderGeometry args={[radius + 0.0008, radius + 0.0008, mesh.top - mesh.bottom, 128, 1, true]} />
          <meshStandardMaterial
            color="#2c2e32"
            alphaMap={grille}
            transparent
            depthWrite={false}
            roughness={0.9}
          />
        </mesh>
      )}
      {/* USB-C on the back, where the cable leaves */}
      <group position={[0, usbC.y, -radius]}>
        <RoundedBox
          args={[usbC.width + 0.02, usbC.height + 0.02, 0.012]}
          radius={(usbC.height + 0.02) / 2 - 0.002}
          position-z={-0.001}
        >
          <meshPhysicalMaterial color={color} {...ALUMINIUM} />
        </RoundedBox>
        <RoundedBox args={[usbC.width, usbC.height, 0.014]} radius={usbC.height / 2 - 0.002} position-z={-0.002}>
          <meshStandardMaterial color="#08090b" roughness={0.6} />
        </RoundedBox>
        <mesh position-z={-0.0095}>
          <boxGeometry args={[usbC.width * 0.6, usbC.height * 0.26, 0.002]} />
          <meshStandardMaterial color="#3c4048" metalness={0.65} roughness={0.4} />
        </mesh>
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
  const { body, glass, display, camera, frontMic, sideMic } = HOMEVIEW_DISPLAY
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
        <meshPhysicalMaterial color="#020205" metalness={0.1} roughness={0.07} clearcoat={1} />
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
          <meshStandardMaterial color="#141518" roughness={0.8} />
        </mesh>
      ))}

      {/* the display's speaker ports round both bottom corners */}
      <Pinholes holes={holes} radius={HOMEVIEW_DISPLAY.speaker.radius} />

      {/* the live screen: real DOM, CSS3D-transformed onto the panel */}
      <DeviceScreen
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
            {/* the display pivots on the hinge, which is this group's origin */}
            <group rotation-x={-angle}>
              <group position={[0, body.height / 2 - hinge.fromBottom, body.depth / 2]}>{slab}</group>
              {/* the hinge's steel boss on the slab's back */}
              <mesh rotation-x={Math.PI / 2} position-z={-0.012}>
                <cylinderGeometry args={[hinge.radius * 1.2, hinge.radius * 1.2, 0.024, 40]} />
                <meshPhysicalMaterial {...STEEL} />
              </mesh>
            </group>
            {/* the polished stainless-steel arm out of the dome, rounded where
                it turns in the boss */}
            <mesh rotation-x={Math.PI / 2} position-z={-hinge.reach / 2}>
              <cylinderGeometry args={[hinge.radius, hinge.radius, hinge.reach, 40]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
            <mesh>
              <sphereGeometry args={[hinge.radius, 40, 20]} />
              <meshPhysicalMaterial {...STEEL} />
            </mesh>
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
 * up each side and speaker ports round the bottom corners. `variant="tabletop"`
 * stands it on its polished stainless-steel hinge over the domed speaker base,
 * perforated round its foot, with the display tilting back up to 55°;
 * `variant="wall"` is HomeView (Wall Mounted), the slab alone. No 3D asset
 * files are loaded.
 *
 * Must be rendered inside a react-three-fiber `<Canvas>` (or `<MockupCanvas>`).
 */
export const HomeView = Object.assign(HomeViewImpl, homeViewSlots)
