import { HOMEVIEW_FRAMING, SCREEN_REGIONS, HOMEVIEW_METRICS } from './core'
import { createMockup, type MockupProps } from './create-mockup'
import { HomeView, homeViewSlots, type HomeViewProps } from './devices/homeview/homeview'

export type HomeViewMockupProps = MockupProps<HomeViewProps>

/**
 * The one-liner: a complete, interactive 3D Apple HomeView mockup - the
 * tabletop model on its speaker base by default, or `variant="wall"`.
 *
 * ```tsx
 * <HomeViewMockup>
 *   <YourDashboard />
 * </HomeViewMockup>
 * ```
 *
 * Wrap children in `<HomeViewMockup.Screen>` to set per-screen surface props:
 *
 * ```tsx
 * <HomeViewMockup tilt={10} color="rosepink">
 *   <HomeViewMockup.Screen surfaceBackground="#000">
 *     <HomeControls />
 *   </HomeViewMockup.Screen>
 * </HomeViewMockup>
 * ```
 */
export const HomeViewMockup = createMockup({
  kind: 'homeView',
  regions: SCREEN_REGIONS,
  metrics: HOMEVIEW_METRICS,
  object: HomeView,
  framing: HOMEVIEW_FRAMING,
  slots: homeViewSlots,
  displayName: 'HomeViewMockup',
  label: '3D mockup of an Apple HomeView',
})
