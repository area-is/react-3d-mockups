import { PIXEL_FRAMING, PIXEL_METRICS, SCREEN_REGIONS } from './core'
import { createMockup, type MockupProps } from './create-mockup'
import { Pixel, pixelSlots, type PixelProps } from './devices/pixel/pixel'

export type PixelMockupProps = MockupProps<PixelProps>

/**
 * The one-liner: a complete, interactive 3D Google Pixel mockup.
 *
 * ```tsx
 * <PixelMockup autoRotate float>
 *   <YourApp />
 * </PixelMockup>
 * ```
 *
 * Wrap children in `<PixelMockup.Screen>` to set per-screen surface props:
 *
 * ```tsx
 * <PixelMockup variant="11pro" color="canyon">
 *   <PixelMockup.Screen surfaceBackground="#000">
 *     <MusicPlayer />
 *   </PixelMockup.Screen>
 * </PixelMockup>
 * ```
 */
export const PixelMockup = createMockup({
  kind: 'pixel',
  regions: SCREEN_REGIONS,
  metrics: PIXEL_METRICS,
  object: Pixel,
  label: '3D mockup of a Google Pixel phone',
  framing: PIXEL_FRAMING,
  slots: pixelSlots,
  displayName: 'PixelMockup',
})
