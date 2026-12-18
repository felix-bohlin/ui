import paletteSource from "@opui/css/theme.palette.css?raw"
import themeSource from "@opui/css/theme.base.css?raw"
import { tokenModel } from "../tokens/model"

const model = () => tokenModel({ palette: paletteSource, theme: themeSource })

export const themeTokenSections = () => model().sections

export const themeTokens = () => model().themeTokens
