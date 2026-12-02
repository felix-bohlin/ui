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
import code from "./sections/code.ts"
import colorScheme from "./sections/color-scheme.ts"
import controlSizes from "./sections/control-sizes.ts"
import controls from "./sections/controls.ts"
import dialog from "./sections/dialog.ts"
import drawer from "./sections/drawer.ts"
import field from "./sections/field.ts"
import focusRing from "./sections/focus-ring.ts"
import intent from "./sections/intent.ts"
import paletteShades from "./sections/palette-shades.ts"
import palette from "./sections/palette.ts"
import primary from "./sections/primary.ts"
import spacing from "./sections/spacing.ts"
import surfaces from "./sections/surfaces.ts"
import text from "./sections/text.ts"
import typography from "./sections/typography.ts"
import type { TokenSection } from "./spec.ts"

export const TOKEN_SECTIONS: TokenSection[] = [
  colorScheme,
  palette,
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
  dialog,
  drawer,
]
