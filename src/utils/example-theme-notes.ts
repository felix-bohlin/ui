export const EXAMPLE_THEME_NOTES = {
  bootstrap: {
    original: "Bootstrap 5",
  },
  brutalist: {
    original: "neobrutalism",
  },
  govuk: {
    original: "GOV.UK Design System",
  },
  material: {
    original: "Material Design",
  },
  shadcn: {
    original: "shadcn/ui",
  },
  "vice-city": {
    original: "the Grand Theft Auto VI site",
  },
}

export const exampleThemeNotes = (name: string) => {
  if (!Object.hasOwn(EXAMPLE_THEME_NOTES, name)) {
    throw new Error(
      `Describe packages/opui/themes/${name}.css in EXAMPLE_THEME_NOTES (src/utils/example-theme-notes.ts)`,
    )
  }
  return EXAMPLE_THEME_NOTES[name as keyof typeof EXAMPLE_THEME_NOTES]
}
