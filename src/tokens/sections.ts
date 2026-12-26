import accordion from "./sections/accordion.ts"
import avatar from "./sections/avatar.ts"
import badge from "./sections/badge.ts"
import borders from "./sections/borders.ts"
import breadcrumb from "./sections/breadcrumb.ts"
import button from "./sections/button.ts"
import callout from "./sections/callout.ts"
import card from "./sections/card.ts"
import carousel from "./sections/carousel.ts"
import chip from "./sections/chip.ts"
import choiceControls from "./sections/choice-controls.ts"
import code from "./sections/code.ts"
import colorScheme from "./sections/color-scheme.ts"
import contrast from "./sections/contrast.ts"
import controlGroup from "./sections/control-group.ts"
import controlSizes from "./sections/control-sizes.ts"
import controls from "./sections/controls.ts"
import dialog from "./sections/dialog.ts"
import divider from "./sections/divider.ts"
import drawer from "./sections/drawer.ts"
import elevation from "./sections/elevation.ts"
import field from "./sections/field.ts"
import focusRing from "./sections/focus-ring.ts"
import icons from "./sections/icons.ts"
import intent from "./sections/intent.ts"
import list from "./sections/list.ts"
import localTokens from "./sections/local-tokens.ts"
import menu from "./sections/menu.ts"
import message from "./sections/message.ts"
import motion from "./sections/motion.ts"
import overlays from "./sections/overlays.ts"
import paletteShades from "./sections/palette-shades.ts"
import paletteSteps from "./sections/palette-steps.ts"
import palette from "./sections/palette.ts"
import primary from "./sections/primary.ts"
import progress from "./sections/progress.ts"
import range from "./sections/range.ts"
import rating from "./sections/rating.ts"
import safeAreas from "./sections/safe-areas.ts"
import select from "./sections/select.ts"
import spacing from "./sections/spacing.ts"
import spinner from "./sections/spinner.ts"
import state from "./sections/state.ts"
import stepper from "./sections/stepper.ts"
import surfaces from "./sections/surfaces.ts"
import table from "./sections/table.ts"
import tabs from "./sections/tabs.ts"
import text from "./sections/text.ts"
import timeline from "./sections/timeline.ts"
import toast from "./sections/toast.ts"
import toggleButton from "./sections/toggle-button.ts"
import toggleGroup from "./sections/toggle-group.ts"
import tooltip from "./sections/tooltip.ts"
import typography from "./sections/typography.ts"
import type { TokenSection } from "./spec.ts"

export const sectionFile = (key: string) => `src/tokens/sections/${key}.ts`

export const TOKEN_SECTIONS: TokenSection[] = [
  colorScheme,
  palette,
  paletteSteps,
  paletteShades,
  intent,
  primary,
  text,
  surfaces,
  borders,
  field,
  focusRing,
  typography,
  code,
  spacing,
  controls,
  controlSizes,
  accordion,
  avatar,
  badge,
  breadcrumb,
  button,
  callout,
  card,
  carousel,
  chip,
  controlGroup,
  dialog,
  drawer,
  list,
  menu,
  message,
  progress,
  range,
  rating,
  select,
  spinner,
  stepper,
  table,
  tabs,
  timeline,
  toast,
  toggleButton,
  toggleGroup,
  tooltip,
  divider,
  motion,
  contrast,
  state,
  icons,
  choiceControls,
  elevation,
  overlays,
  safeAreas,
  localTokens,
]
