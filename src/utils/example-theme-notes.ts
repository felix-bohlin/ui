export const EXAMPLE_THEME_NOTES = {
  bootstrap: {
    description:
      "Its <code>oklch(0.578 0.228 260)</code> blue, gray secondary buttons, buttons that shade their own color on hover, the danger, warning, info and success colors with the subtle alert palettes, <code>oklch(0.91 0.007 248)</code> borders, 38px controls with 20px text and 8px corners when large, regular weight buttons, labels and links, 16px paragraph spacing with 8px under headings, 16px checks and 32px switches, solid blue selected items with white text, 32px dropdown items, bordered list groups, disabled controls that fade, alerts in body text, 350px toasts, white accordion summaries that turn light blue when open, pink inline code, 500px modals near the top with lines under the header and above the footer, bordered cards, 400px offcanvas drawers, tables in body text without column lines or a border around them, the dark <code>kbd</code>, the heading scale, 1.5 line height and the wide translucent focus ring. No shadow on dropdowns and modals.",
    original: "Bootstrap 5",
  },
  brutalist: {
    description:
      "Black 2px borders, hard 4px shadows on cards, dialogs and menus and on buttons that press into them on hover and stay pressed while held, with no change of fill, disabled controls that fade and keep their colors, checkboxes with the Lucide check, filled in the main blue, white fields on the gray-blue page, the main blue also behind tooltips and selected items, black links, 500 weight body text, the 1.75 line height of Tailwind prose in rich text and Lucide icons.",
    original: "neobrutalism",
  },
  govuk: {
    description:
      "Black text on white, the brand blue, regular weight links in the darker link blue and purple once visited, the error red and the success green as they are, 2px black field borders with gray prefix boxes and bold error messages, square corners, green default buttons with a 2px bottom edge in a darker shade of their fill and gray secondary buttons that darken on hover, 40px checkboxes and radios that draw a black check and dot on white, with the gray hover ring, 19px body, label, hint and control text on 25px lines, the bold heading scale up to 48px on a 2px line height step, callouts in body text with a 5px border, blue tags, 24px accordion headings, plain tables in body text without column lines or a border around them and with a bold caption, 45px tabs set apart, 15px to 20px paragraph spacing, headings spaced from their own size, 5px spacing steps, the 3px yellow focus ring on a black edge, 4px on checkboxes, radios and fields, links and buttons that turn yellow with black text when focused, no shadows, and Arial, its font off GOV.UK. GOV.UK has no dark mode, so the theme swaps its black and white.",
    original: "GOV.UK Design System",
  },
  "liquid-glass": {
    description:
      "Apple's higher contrast blue as the primary, so filled buttons, checkboxes and radios take white text and marks, since white on the system blue falls short of 4.5:1, Apple's grays, with its gray separator for borders and dividers and its gray fills for filled and tonal surfaces, gray avatars and red badges, its red, orange, green and blue for the severities, a light gray page, black in dark mode, translucent dialogs, drawers, menus, the select picker, toasts, toolbars and tab bars that blur and saturate what lies behind them (<code>--ui-backdrop-filter-overlay</code>), with a sheen from the top corner and bright inner rims, filled and outlined buttons with a lighter blur (<code>--ui-backdrop-filter-control</code>), and none for buttons already on glass, capsule buttons and chips that grow on press with a spring easing, 36px dialogs, 24px menus with concentric 18px items, 14px fields on a gray fill, capsule tabs with a white selected tab, toggle groups as Apple's segmented control, a white selected item floating on a gray track (<code>--ui-toggle-group-selected-inset</code>), the 63 by 28px switch of iOS 26 with a capsule thumb (<code>--ui-switch-thumb-aspect-ratio</code>), in Apple's green, apart from the blue checkboxes and radios (<code>--ui-switch-accent</code>), and the 24 by 20px capsule slider thumb (<code>--ui-range-thumb-aspect-ratio</code>), white with a soft shadow, that turn to glass while pressed, a blur under <code>.ui-layout-scroll-edge</code> for Apple's scroll edge effect, the system font at Apple's default Dynamic Type sizes, 17px for body text and controls, 44px controls on touch screens, and squircle corners on cards, sheets, menus, fields, lists and toasts (<code>--ui-corner-shape</code>), like Apple's continuous corners, at 1.75 times their radii where <code>corner-shape</code> works. In Chromium the blur also refracts the edges, around capsule ends and rounded corners, through an SVG lens that <code>backdrop-filter: url()</code> applies. More contrast and reduced transparency make every surface opaque, and more contrast switches the primary to Apple's lighter higher contrast blue with black text in dark mode and the switches and severities to its higher contrast colors. For the clear variant over bright media, give a <code>.ui-scope</code> with <code>.ui-dark</code> an <code>--ui-surface-overlay</code> of <code>oklch(0 0 0 / 35%)</code>, Apple's dimming layer.",
    original: "Apple's Liquid Glass",
  },
  material: {
    description:
      "The baseline purple scheme and its tinted surfaces, the error red, pill buttons with 24px padding that show 8% state layers and lift on hover, outlined ones in the outline gray, 12px cards, centered 28px dialogs on the high surface container with 24px padding and on-surface-variant supporting text, side sheets with 16px inner corners on the low surface container, 4px menus with 48px items, 56px list rows and outlined fields that thicken to 2px when focused, 8px chips, toasts as snackbars on the inverse surface, red badges, 18px checkboxes and 20px radios with 2px borders, 16px field text, switches whose thumb grows to 24px, on-surface text with on-surface-variant secondary text, primary tab labels, 48px line tabs over a divider, 52 by 32px switches, Roboto, the type scale, the emphasized easing, the 3px secondary focus ring over a 32% scrim and Material Symbols icons.",
    original: "Material Design",
  },
  shadcn: {
    description:
      "Neutral grays and foreground text, a near-black primary, the foreground color behind tooltips, 36px controls with 14px text and 16px padding, 32px small and 40px large buttons, light borders with a faint shadow, the accent tint on hover instead of a fill, a 3px gray focus ring over a gray border, 16px checks with 4px corners, a 32px switch with a white thumb, 8px menus with 32px items and a faded select arrow, pill chips, centered 10px dialogs and 14px cards with 24px padding and muted descriptions, 10px callouts with muted descriptions, 32px avatars, 12px tooltips, disabled controls that fade, checkboxes with the Lucide check, muted secondary text, 500 weight links, the 1.75 line height of Tailwind prose in rich text and Lucide icons.",
    original: "shadcn/ui",
  },
  "vice-city": {
    description:
      "Sunset pinks and violets. In dark mode a deep violet night page with a violet and pink glow at the top, in light mode a lavender to pink to peach sky over a blush page (<code>--ui-surface-image</code>), dialogs, drawers, menus and elevated cards that fade down from mauve or blush (<code>--ui-surface-image-raised</code>), the pastel pink primary, a deep magenta in light mode, also on the focus ring, checked checkboxes, radios and switches in that pink with a dark mark, peach default filled buttons with dark violet text, pill buttons and chips, 16px corners with 12px fields and menus and 20px dialogs, lavender borders and secondary text, a pink glow in the shadows, a blurred violet backdrop, Figtree, and GTAArtDeco, the site's font, for headings where it is installed. With more contrast the gradients go flat.",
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
