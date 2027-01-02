import type { TokenSection } from "../spec.ts"

export default {
  key: "icons",
  tier: "global",
  title: "Icons",
  tokens: {
    "--ui-icon-check": {
      description:
        "The check that marks the current item of a `Menu`, the selected item of a listbox and select picker, and a complete `Stepper` step. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-clear": {
      description:
        "The clear option of a `Rating`. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-close": {
      description:
        "The close button of a `Callout`, `Dialog`, `Drawer` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-critical": {
      description:
        "The icon of a critical `Callout` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-decrease": {
      description:
        "The icon of a `StepButton` that steps down. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-expand": {
      description:
        "The `Accordion` marker, and the arrow of a select and of an input with a datalist in a `Field`. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-hide": {
      description:
        "The `PasswordToggle` while the password shows. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-increase": {
      description:
        "The icon of a `StepButton` that steps up. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-info": {
      description:
        "The icon of an info `Callout` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-invalid": {
      description:
        "The mark of a `Stepper` step with an error. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-next": {
      description:
        "The `Carousel` buttons, pointing to the next item and turned for the previous one. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-rating": {
      description:
        "A filled star of a `Rating`, drawn over `--ui-icon-rating-empty`, so the two need the same outline. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-rating-empty": {
      description:
        "An empty star of a `Rating`. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-retry": {
      description:
        "The retry button of a failed `FileUpload` file. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-show": {
      description:
        "The `PasswordToggle` while the password is hidden. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-sort": {
      description:
        "The arrow of a sorted `SortableTable` column, turned for the other direction. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-success": {
      description:
        "The icon of a success `Callout` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-warning": {
      description:
        "The icon of a warning `Callout` and `Toaster` toast. An SVG image used as a mask, so only its shape counts and it takes the text color.",
    },
    "--ui-icon-size-x-small": {
      description:
        "Smallest step of the icon size scale, for your own icons in x-small controls. No component reads it.",
      tier: "scale",
      tierReason:
        "no component reads this step: it is there for your own icons in x-small controls, a scale step beside the steps the components read",
    },
    "--ui-icon-size-small": {
      description:
        "Icon size inside `Chip`, x-small `Avatar` and dense `List` rows, and the chevron of a select and of an input with a datalist.",
    },
    "--ui-icon-size": {
      description: "Default icon size inside components.",
    },
    "--ui-icon-size-large": {
      description:
        "Icon size inside `Avatar`, and of an `svg` without a `width` in `normalize.css`.",
    },
  },
} satisfies TokenSection
