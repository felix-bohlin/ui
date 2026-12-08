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

const BOX = `x="${EDGE}" y="${EDGE}" width="83.3333%" height="83.3333%"`

type Axis = "x" | "y"

const ring = (inner: number) =>
  [0, 0.25, 0.5, 0.75, 1]
    .map(
      (step) =>
        `<stop offset="${+(inner + (1 - inner) * step).toFixed(4)}" stop-color="${gray(255)}" stop-opacity="${step ** 2}"/>`,
    )
    .join("")

const corner = ({
  axis,
  bezel,
  center,
  id,
  patch,
  radius,
}: {
  axis: Axis
  bezel: number
  center: number[]
  id: string
  patch: number[]
  radius: number
}) => {
  const [cx, cy] = center
  const [x, y, width, height] = patch
  const outer =
    axis === "x" ? (x < cx ? x : x + width) : y < cy ? y : y + height
  const middle = axis === "x" ? cx : cy
  const toward = outer < middle ? gray(0) : gray(255)
  const line =
    axis === "x"
      ? `x1="${outer}" x2="${middle}" y1="0" y2="0"`
      : `x1="0" x2="0" y1="${outer}" y2="${middle}"`
  const rect = `x="${x}" y="${y}" width="${width}" height="${height}"`
  return `<radialGradient id="r${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${radius}">${ring(1 - bezel / radius)}</radialGradient><linearGradient id="n${id}" gradientUnits="userSpaceOnUse" ${line}><stop offset="0" stop-color="${toward}"/><stop offset="1" stop-color="${toward}" stop-opacity="0"/></linearGradient><mask id="m${id}"><rect ${rect} fill="url(#r${id})"/></mask><rect ${rect} fill="${gray(128)}"/><rect ${rect} fill="url(#n${id})" mask="url(#m${id})"/>`
}

const bands = (axis: Axis, bezel: number) => {
  const direction = axis === "x" ? 'x2="1" y2="0"' : 'x2="0" y2="1"'
  return `<linearGradient id="near" ${direction}>${stops(NEAR)}</linearGradient><linearGradient id="far" ${direction}>${stops(FAR)}</linearGradient>${
    axis === "x"
      ? `<svg x="${EDGE}" overflow="visible"><rect width="${bezel}" height="100%" fill="url(#near)"/></svg><svg x="${OPPOSITE_EDGE}" overflow="visible"><rect x="-${bezel}" width="${bezel}" height="100%" fill="url(#far)"/></svg>`
      : `<svg y="${EDGE}" overflow="visible"><rect width="100%" height="${bezel}" fill="url(#near)"/></svg><svg y="${OPPOSITE_EDGE}" overflow="visible"><rect y="-${bezel}" width="100%" height="${bezel}" fill="url(#far)"/></svg>`
  }`
}

const rounded = (axis: Axis, bezel: number, radius: number) =>
  [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]
    .map(
      ([sx, sy], index) =>
        `<svg x="${sx > 0 ? EDGE : OPPOSITE_EDGE}" y="${sy > 0 ? EDGE : OPPOSITE_EDGE}" overflow="visible">${corner(
          {
            axis,
            bezel,
            center: [sx * radius, sy * radius],
            id: `${index}`,
            patch: [
              Math.min(0, sx * radius),
              Math.min(0, sy * radius),
              radius,
              radius,
            ],
            radius,
          },
        )}</svg>`,
    )
    .join("")

const capsule = (axis: Axis, bezel: number) =>
  ["xMinYMid", "xMaxYMid"]
    .map((align, side) => {
      const x = side === 0 ? 0 : 0.5
      const halves =
        axis === "x"
          ? [[x, 0, 0.5, 1]]
          : [
              [x, 0, 0.5, 0.5],
              [x, 0.5, 0.5, 0.5],
            ]
      return `<svg ${BOX} viewBox="0 0 1 1" preserveAspectRatio="${align} meet" overflow="visible">${halves
        .map((patch, half) =>
          corner({
            axis,
            bezel,
            center: [0.5, 0.5],
            id: `${side}${half}`,
            patch,
            radius: 0.5,
          }),
        )
        .join("")}</svg>`
    })
    .join("")

const capsuleBands = (bezel: number) =>
  `<linearGradient id="near" x2="0" y2="1">${stops(NEAR)}</linearGradient><linearGradient id="far" x2="0" y2="1">${stops(FAR)}</linearGradient><svg ${BOX} viewBox="0 0 1 1" preserveAspectRatio="none"><rect width="1" height="${bezel}" fill="url(#near)"/><rect y="${1 - bezel}" width="1" height="${bezel}" fill="url(#far)"/></svg>`

type Shape = { bezel: number; radius: number | "capsule" }

const map = (axis: Axis, { bezel, radius }: Shape) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><rect width="100%" height="100%" fill="${gray(128)}"/>${
    radius === "capsule"
      ? `${axis === "y" ? capsuleBands(bezel) : ""}${capsule(axis, bezel)}`
      : `${bands(axis, bezel)}${rounded(axis, bezel, radius)}`
  }</svg>`

const encode = (svg: string, characters: RegExp) =>
  svg.replace(characters, (character) => encodeURIComponent(character))

const image = (svg: string) =>
  `data:image/svg+xml,${encode(svg.replaceAll('"', "'"), /[#%<>]/g)}`

export const lens = ({ scale, ...shape }: Shape & { scale: number }) => {
  const filter = `<svg xmlns="http://www.w3.org/2000/svg"><filter id="lens" color-interpolation-filters="sRGB"><feImage href="${image(map("x", shape))}" preserveAspectRatio="none" result="x"/><feImage href="${image(map("y", shape))}" preserveAspectRatio="none" result="y"/><feColorMatrix in="x" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1" result="red"/><feColorMatrix in="y" values="0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1" result="green"/><feComposite in="red" in2="green" operator="arithmetic" k2="1" k3="1" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`
  return `url("data:image/svg+xml,${encode(filter, /["#%<>]/g)}#lens")`
}
