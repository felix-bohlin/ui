const toLinear = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4

const gray = (value: number) =>
  `oklch(${Math.cbrt(toLinear(value / 255)).toFixed(5)} 0 0)`

const stops = (values: number[][]) =>
  values
    .map(
      ([offset, value]) =>
        `<stop offset="${offset}" stop-color="${gray(value)}"/>`,
    )
    .join("")

const NEAR = [
  [0, 0],
  [0.25, 56],
  [0.5, 96],
  [0.75, 120],
  [1, 128],
]

const FAR = [
  [0, 128],
  [0.25, 136],
  [0.5, 160],
  [0.75, 199],
  [1, 255],
]

const EDGE = "8.3333%"

const OPPOSITE_EDGE = "91.6667%"

const map = (axis: "x" | "y", bezel: number) => {
  const horizontal = axis === "x"
  const direction = horizontal ? 'x2="1" y2="0"' : 'x2="0" y2="1"'
  const near = horizontal
    ? `<svg x="${EDGE}" overflow="visible"><rect width="${bezel}" height="100%" fill="url(#near)"/></svg>`
    : `<svg y="${EDGE}" overflow="visible"><rect width="100%" height="${bezel}" fill="url(#near)"/></svg>`
  const far = horizontal
    ? `<svg x="${OPPOSITE_EDGE}" overflow="visible"><rect x="-${bezel}" width="${bezel}" height="100%" fill="url(#far)"/></svg>`
    : `<svg y="${OPPOSITE_EDGE}" overflow="visible"><rect y="-${bezel}" width="100%" height="${bezel}" fill="url(#far)"/></svg>`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><linearGradient id="near" ${direction}>${stops(NEAR)}</linearGradient><linearGradient id="far" ${direction}>${stops(FAR)}</linearGradient><rect width="100%" height="100%" fill="${gray(128)}"/>${near}${far}</svg>`
}

const image = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`

export const lens = ({ bezel, scale }: { bezel: number; scale: number }) => {
  const filter = `<svg xmlns="http://www.w3.org/2000/svg"><filter id="lens" color-interpolation-filters="sRGB"><feImage href="${image(map("x", bezel))}" preserveAspectRatio="none" result="x"/><feImage href="${image(map("y", bezel))}" preserveAspectRatio="none" result="y"/><feColorMatrix in="x" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1" result="red"/><feColorMatrix in="y" values="0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1" result="green"/><feComposite in="red" in2="green" operator="arithmetic" k2="1" k3="1" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`
  return `url("${image(filter)}#lens")`
}
