import * as React from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import {
  DISPLAY_GLASS,
  PIXEL_COLORWAYS,
  PIXEL_DEFAULT_VARIANT,
  PIXEL_VARIANTS,
  SCREEN_REGIONS,
  findColorway,
  railColor,
  roundedRectShape,
  type PixelLens,
  type PixelPhoneSpec,
  type PixelVariant,
} from '../../core'
import { checkColorway, checkDeviceVariant } from '../../core/lifecycle'
import { DeviceScreen } from '../../screen/device-screen'
import {
  renderStatusBar,
  statusBarSafeAreaTop,
  type StatusBarOption,
  type StatusBarPlacement,
} from '../../screen/status-bar'
import { collectSlots, createSlots, resolveSurface, type SurfaceProps } from '../../slots'
import { createLogoGeometry } from '../logos'
import {
  EdgeSocket,
  SideKey,
  USB_CUT_DEPTH,
  UsbC,
  cutGeometry,
  smoothShaded,
  stadiumCutter,
} from '../details'
import { StudioMaterial } from '../../studio-material'

type GroupProps = ThreeElements['group']

export interface PixelProps extends Omit<GroupProps, 'children' | 'color'>, SurfaceProps {
  /**
   * Anything you want on the phone screen: React components, an <iframe>, a
   * <video>… Wrap in `<Pixel.Screen>` to set per-screen surface props.
   */
  children?: React.ReactNode
  /**
   * Which Pixel to render. All variants use their true relative sizes: `'11'`
   * (6.3", satin aluminium, a low camera bar), `'11pro'` (6.3", polished, the
   * bar standing 4 mm off the back) and `'11proxl'` (6.8").
   */
  variant?: PixelVariant
  /**
   * `landscape` lays the device on its side and swaps the virtual display to
   * H×W with upright content - exactly like rotating the real phone.
   */
  orientation?: 'portrait' | 'landscape'
  /**
   * Draw the system status bar across the top of the screen: `true` for the
   * platform's defaults, or an object to set the clock, the meters and the
   * ink. It is placed from this device's own camera cutout and logical grid,
   * so it lines up with the hardware on every variant.
   */
  statusBar?: StatusBarOption
  /**
   * Back glass color, and the whole finish: the frame, the keys and the camera
   * bar's rim follow from it. A retail colorway id from `PIXEL_COLORWAYS`
   * (`'frost'`, `'hibiscus'`, the Pros' `'canyon'`…) gets that model's measured
   * metal; any other CSS color gets one derived from it (see `railColor`). A
   * colorway id wins over a CSS color of the same name - pass hex if you meant
   * the CSS one.
   */
  color?: string
  /**
   * CSS pixel width of the virtual display in the current orientation. Height
   * follows the panel aspect. Defaults to the device's logical resolution -
   * e.g. the Pixel 11 gives 411×923 in portrait - so content lays out just
   * like it would on the real device.
   */
  resolution?: number
}

/** How far the optics sit under the camera bar's cover glass. */
const WELL = 0.02

/** The camera bar's metal: an open stadium tube, rolled over at its outer edge. */
function barGeometry({ width, height, raise, rim }: PixelPhoneSpec['cameraBar']): THREE.BufferGeometry {
  const bevel = 0.012
  const shape = roundedRectShape(width - bevel * 2, height - bevel * 2, height / 2 - bevel)
  // The hole is cut a bevel wider, because the extrusion's bevel grows into it.
  shape.holes.push(
    roundedRectShape(width - (rim - bevel) * 2, height - (rim - bevel) * 2, height / 2 - rim + bevel)
  )
  return smoothShaded(
    new THREE.ExtrudeGeometry(shape, {
      depth: raise - bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 32,
    })
  )
}

/**
 * One camera, as it shows through the bar's black glass: no ring of metal, only
 * the faint barrel and the coated element catching the light in the middle of
 * it. Built toward -z from the floor of the bar's well.
 */
function BarLens({ lens }: { lens: PixelLens }) {
  const { r, pupil, window } = lens
  const front = r * pupil
  const windowGeometry = React.useMemo(() => {
    if (!window) return null
    const surround = roundedRectShape(window.width, window.height, window.width * 0.24)
    surround.holes.push(roundedRectShape(window.openWidth, window.openHeight, 0.004))
    return new THREE.ShapeGeometry(surround, 8)
  }, [window])
  React.useEffect(() => () => windowGeometry?.dispose(), [windowGeometry])

  return (
    <group position={[lens.x, lens.y, 0]}>
      {windowGeometry ? (
        <mesh geometry={windowGeometry} rotation-y={Math.PI} position-z={-0.004}>
          <meshPhysicalMaterial color="#1b1c1f" metalness={0.2} roughness={0.5} />
        </mesh>
      ) : (
        <>
          <mesh rotation-y={Math.PI} position-z={-0.004}>
            <ringGeometry args={[r * 0.82, r, 48]} />
            <meshPhysicalMaterial color="#1e1f22" metalness={0.3} roughness={0.42} />
          </mesh>
          {/* the barrel, falling away from the ring to the element */}
          <mesh rotation-x={Math.PI / 2} position-z={-0.002}>
            <cylinderGeometry args={[front, r * 0.8, 0.004, 48, 1, true]} />
            <meshPhysicalMaterial color="#121316" metalness={0.3} roughness={0.4} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
      <mesh scale={[1, 1, (WELL * 0.7) / front]} position-z={-0.001}>
        <sphereGeometry args={[front, 32, 20]} />
        <StudioMaterial
          color="#27336a"
          metalness={0.35}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.03}
          iridescence={0.5}
          iridescenceIOR={1.8}
          iridescenceThicknessRange={[140, 460]}
          envMapIntensity={0.9}
        />
      </mesh>
    </group>
  )
}

/**
 * A procedurally built Google Pixel 11-family phone: flat metal frame, centred
 * punch hole, and the camera bar - a stadium of metal with one sheet of black
 * glass over the cameras and the round HiLight. No 3D asset files are loaded -
 * the whole device is generated from geometry at runtime.
 *
 * Must be rendered inside a react-three-fiber `<Canvas>` (or `<MockupCanvas>`).
 */
function PixelImpl({
  children,
  variant = PIXEL_DEFAULT_VARIANT,
  orientation = 'portrait',
  color: colorProp,
  surfaceBackground = '#000000',
  resolution,
  surfaceStyle,
  statusBar,
  ...groupProps
}: PixelProps) {
  checkDeviceVariant('pixel', variant, 'Pixel')
  checkColorway(PIXEL_COLORWAYS, variant, colorProp, 'Pixel')
  const screen = collectSlots(children, SCREEN_REGIONS).screen
  const spec = PIXEL_VARIANTS[variant]
  // `color` doubles as the colorway selector: a catalog id resolves to
  // that retail finish, anything else is passed through as a raw CSS
  // color. Ids win over same-named CSS colors - pass hex for those.
  const retail = findColorway(PIXEL_COLORWAYS[variant], colorProp)
  const color = retail?.color ?? colorProp ?? '#101216'
  const frameColor = retail?.frameColor ?? railColor(color)
  const { body, glass, display, punchHole: hole, cameraBar: bar, bottomEdge, buttonProfile } = spec
  const landscape = orientation === 'landscape'
  const aspect = display.height / display.width
  const res = resolution ?? Math.round(spec.resolution * (landscape ? aspect : 1))

  // Chassis: an extruded rounded-rect with beveled edges, inset by the bevel
  // so the silhouette lands on the spec body, with the port and the two slots
  // machined out of the bottom edge.
  const bodyGeometry = React.useMemo(() => {
    const shape = roundedRectShape(
      body.width - body.bevel * 2,
      body.height - body.bevel * 2,
      body.radius - body.bevel
    )
    const depth = body.depth - body.bevel * 2
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: body.bevel,
      bevelSize: body.bevel,
      bevelSegments: 4,
      curveSegments: 16,
    })
    geometry.translate(0, 0, -depth / 2)
    const bottom = -body.height / 2
    return cutGeometry(geometry, [
      stadiumCutter(bottomEdge.usb.width, bottomEdge.usb.height, USB_CUT_DEPTH).translate(
        bottomEdge.usb.x,
        bottom,
        0
      ),
      ...bottomEdge.slots.map((slot) =>
        stadiumCutter(slot.width, slot.height, 0.06).translate(slot.x, bottom, 0)
      ),
    ])
  }, [body, bottomEdge])

  const glassGeometry = React.useMemo(
    () => new THREE.ShapeGeometry(roundedRectShape(glass.width, glass.height, glass.radius), 16),
    [glass]
  )
  const backGeometry = React.useMemo(
    () =>
      new THREE.ShapeGeometry(
        roundedRectShape(body.width - 0.06, body.height - 0.06, body.radius - 0.03),
        16
      ),
    [body]
  )
  const rimGeometry = React.useMemo(() => barGeometry(bar), [bar])
  // The bar's glass, used twice: the black floor of the well and the cover.
  const coverGeometry = React.useMemo(
    () =>
      new THREE.ShapeGeometry(
        roundedRectShape(bar.width - bar.rim * 2, bar.height - bar.rim * 2, bar.height / 2 - bar.rim),
        32
      ),
    [bar]
  )
  const logoGeometry = React.useMemo(
    () => createLogoGeometry('google', spec.logo.width, spec.logo.height),
    [spec.logo]
  )
  React.useEffect(
    () => () => {
      bodyGeometry.dispose()
      glassGeometry.dispose()
      backGeometry.dispose()
      rimGeometry.dispose()
      coverGeometry.dispose()
      logoGeometry.dispose()
    },
    [bodyGeometry, glassGeometry, backGeometry, rimGeometry, coverGeometry, logoGeometry]
  )

  const polished = spec.trim === 'polished'
  const metal = polished ? { metalness: 0.95, roughness: 0.16 } : { metalness: 0.8, roughness: 0.38 }
  const logoColor = React.useMemo(
    () => (polished ? frameColor : `#${new THREE.Color(color).multiplyScalar(0.6).getHexString()}`),
    [color, frameColor, polished]
  )

  // CSS px per world unit for the virtual display overlay.
  const pxPerUnit = res / (landscape ? display.height : display.width)
  const px = (units: number) => units * pxPerUnit

  /*
   * The bar's placement, derived once. The overlay is drawn from it and the
   * surface publishes the strip it costs as `--mockup-safe-area-top`, so the
   * bar and the content underneath can never disagree about where the band
   * ends. Landscape gets no cutout: the camera is off to the side there.
   */
  const statusBarPlacement = {
    platform: 'android',
    formFactor: 'phone',
    width: res,
    corner: px(display.radius),
    cutout: landscape
      ? undefined
      : { halfWidth: px(hole.radius), centerY: px(hole.offsetY), offsetX: 0 },
  } satisfies StatusBarPlacement

  const shellZ = body.depth / 2 + 0.002
  const barTop = shellZ + bar.raise
  const glassZ = barTop - 0.002

  return (
    <group {...groupProps}>
      {/* landscape lays the body on its side (top edge to the left, the classic
          camera-left pose); the screen plane counter-rotates below */}
      <group rotation-z={landscape ? Math.PI / 2 : 0}>
        {/* chassis */}
        <mesh geometry={bodyGeometry}>
          <meshPhysicalMaterial color={frameColor} {...metal} />
        </mesh>

        {/* back glass colorway */}
        <mesh geometry={backGeometry} rotation-y={Math.PI} position-z={-shellZ}>
          <meshPhysicalMaterial
            color={color}
            metalness={0.05}
            roughness={0.32}
            clearcoat={1}
            clearcoatRoughness={0.25}
          />
        </mesh>

        {/* cover glass (the black ring visible around the display) */}
        <mesh geometry={glassGeometry} position-z={body.depth / 2 + 0.002}>
          <meshPhysicalMaterial color="#020205" {...DISPLAY_GLASS} />
        </mesh>

        {/* camera bar: the metal rim, the black floor of its well, the optics
            standing on that floor and the cover glass over all of them */}
        <mesh geometry={rimGeometry} rotation-y={Math.PI} position={[0, bar.y, -shellZ]}>
          <meshPhysicalMaterial color={frameColor} {...metal} />
        </mesh>
        <mesh geometry={coverGeometry} rotation-y={Math.PI} position={[0, bar.y, -(glassZ - WELL)]}>
          <StudioMaterial color="#040506" metalness={0.1} roughness={0.6} envMapIntensity={0.2} />
        </mesh>
        <group position-z={-(glassZ - WELL)}>
          {bar.lenses.map((lens, i) => (
            <BarLens key={i} lens={lens} />
          ))}
          <mesh position={[bar.sensor.x, bar.sensor.y, -0.004]} rotation-y={Math.PI}>
            <circleGeometry args={[bar.sensor.r, 24]} />
            <meshPhysicalMaterial color="#17181b" metalness={0.2} roughness={0.5} />
          </mesh>
        </group>
        <mesh geometry={coverGeometry} rotation-y={Math.PI} position={[0, bar.y, -glassZ]}>
          <StudioMaterial
            color="#05060a"
            transparent
            opacity={0.34}
            metalness={0.1}
            roughness={0.07}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMapIntensity={0.5}
            depthWrite={false}
          />
        </mesh>
        {/* the HiLight: a frosted disc set flush in the glass, so nothing
            smokes it */}
        <mesh position={[bar.light.x, bar.light.y, -(glassZ + 0.0008)]} rotation-y={Math.PI}>
          <circleGeometry args={[bar.light.r, 40]} />
          <meshPhysicalMaterial color="#f1f0ec" metalness={0} roughness={0.55} />
        </mesh>
        <mesh position={[bar.mic.x, bar.mic.y, -(glassZ + 0.0008)]} rotation-y={Math.PI}>
          <circleGeometry args={[bar.mic.r, 16]} />
          <StudioMaterial color="#000000" metalness={0} roughness={0.9} envMapIntensity={0.1} />
        </mesh>

        {/* the G */}
        <mesh geometry={logoGeometry} rotation-y={Math.PI} position={[0, spec.logo.y, -shellZ - 0.0015]}>
          <meshPhysicalMaterial
            color={logoColor}
            metalness={polished ? 0.45 : 0.3}
            roughness={0.25}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* power above volume, on the right rail */}
        {spec.buttons.map(({ y, length }, i) => (
          <SideKey
            key={i}
            side={1}
            railX={body.width / 2}
            y={y}
            length={length}
            thickness={buttonProfile.thickness}
            protrusion={buttonProfile.protrusion}
            color={frameColor}
          />
        ))}

        {/* antenna seams crossing both rails */}
        {spec.antennaLines.map((y, i) => (
          <React.Fragment key={i}>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * (body.width / 2 - 0.005), y, 0]}>
                <boxGeometry args={[0.012, 0.03, body.depth * 0.86]} />
                <meshStandardMaterial color="#20242a" transparent opacity={0.3} roughness={0.7} />
              </mesh>
            ))}
          </React.Fragment>
        ))}

        {/* bottom edge: the interiors of the cavities cut from the chassis */}
        <UsbC
          x={bottomEdge.usb.x}
          y={-body.height / 2}
          width={bottomEdge.usb.width}
          height={bottomEdge.usb.height}
        />
        {bottomEdge.slots.map((slot, i) => (
          <EdgeSocket
            key={i}
            position={[slot.x, -body.height / 2, 0]}
            width={slot.width}
            height={slot.height}
            depth={0.06}
          />
        ))}

        {/* the live screen: real DOM, CSS3D-transformed onto the display */}
        <DeviceScreen
          finish="glass"
          width={landscape ? display.height : display.width}
          height={landscape ? display.width : display.height}
          radius={display.radius}
          position={[0, 0, body.depth / 2 + 0.006]}
          rotation={landscape ? [0, 0, -Math.PI / 2] : [0, 0, 0]}
          {...resolveSurface(screen, {
            surfaceBackground,
            resolution: res,
            surfaceStyle,
          })}
          // The front camera is part of the hardware, so it is always drawn:
          // it eats the same strip of your layout here that it eats on the
          // real panel, which is most of the point of looking at a mockup.
          safeAreaTop={statusBarSafeAreaTop(statusBar, statusBarPlacement)}
          overlay={
            <>
              {renderStatusBar(statusBar, statusBarPlacement)}
              <div
                aria-hidden
                data-mockup-cutout=""
                style={{
                  position: 'absolute',
                  // the hole sits at the panel's physical top - the left edge in landscape
                  ...(landscape
                    ? { left: px(hole.offsetY - hole.radius), top: '50%', transform: 'translateY(-50%)' }
                    : { top: px(hole.offsetY - hole.radius), left: '50%', transform: 'translateX(-50%)' }),
                  width: px(hole.radius * 2),
                  height: px(hole.radius * 2),
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 38% 38%, #1b2436 0%, #05060a 55%, #000 100%)',
                  boxShadow: '0 0 0 1.5px rgba(255, 255, 255, 0.05)',
                  pointerEvents: 'none',
                  zIndex: 2147483647,
                }}
              />
            </>
          }
        >
          {screen?.children}
        </DeviceScreen>
      </group>
    </group>
  )
}
PixelImpl.displayName = 'Pixel'

/** The device's compound slots, shared by `<Pixel>` and `<PixelMockup>`. */
export const pixelSlots = createSlots(SCREEN_REGIONS)

export const Pixel = Object.assign(PixelImpl, pixelSlots)
