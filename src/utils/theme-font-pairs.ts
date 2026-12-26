import { FONTS } from "./theme-builder-controls"

type FontPair = { body: string; heading: string; id: string; label: string }

export const FONT_PAIRS: FontPair[] = [
  {
    body: "Work Sans",
    heading: "Crimson Pro",
    id: "bookish",
    label: "Bookish",
  },
  { body: "Lora", heading: "EB Garamond", id: "classic", label: "Classic" },
  { body: "DM Sans", heading: "DM Sans", id: "friendly", label: "Friendly" },
  {
    body: "Source Sans 3",
    heading: "Playfair Display",
    id: "magazine",
    label: "Magazine",
  },
  { body: "System", heading: "System", id: "native", label: "Native" },
  { body: "Geist", heading: "Geist", id: "product", label: "Product" },
  { body: "Outfit", heading: "Outfit", id: "rounded", label: "Rounded" },
  {
    body: "Plus Jakarta Sans",
    heading: "Plus Jakarta Sans",
    id: "startup",
    label: "Startup",
  },
  { body: "Nunito", heading: "Fraunces", id: "storybook", label: "Storybook" },
  {
    body: "Inter",
    heading: "Space Grotesk",
    id: "technical",
    label: "Technical",
  },
]

export const fontStackOf = (label: string) =>
  FONTS.find((font) => font.label === label)!.value
