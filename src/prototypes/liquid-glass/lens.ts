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

type Axis = "x" | "y"

const RING = [0, 0.25, 0.5, 0.75, 1]

const ring = (inner: number) =>
  RING.map(
    (step) =>
      `<stop offset="${+(inner + (1 - inner) * step).toFixed(4)}" stop-color="${gray(255)}" stop-opacity="${step ** 2}"/>`,
  ).join("")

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

type Shape = { bezel: number; radius: number | "capsule" }

const map = (axis: Axis, bezel: number, radius: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><rect width="100%" height="100%" fill="${gray(128)}"/>${bands(axis, bezel)}${rounded(axis, bezel, radius)}</svg>`

const encode = (svg: string, characters: RegExp) =>
  svg.replace(characters, (character) => encodeURIComponent(character))

const image = (svg: string) =>
  `data:image/svg+xml,${encode(svg.replaceAll('"', "'"), /[#%<>]/g)}`

const CRC = Array.from({ length: 256 }, (_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit++) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  }
  return value >>> 0
})

const crc32 = (bytes: number[]) =>
  (bytes.reduce(
    (value, byte) => CRC[(value ^ byte) & 0xff] ^ (value >>> 8),
    0xffffffff,
  ) ^
    0xffffffff) >>>
  0

const adler32 = (bytes: number[]) => {
  let low = 1
  let high = 0
  for (const byte of bytes) {
    low = (low + byte) % 65521
    high = (high + low) % 65521
  }
  return high * 65536 + low
}

const word = (value: number) =>
  [24, 16, 8, 0].map((shift) => (value >>> shift) & 0xff)

const chunk = (type: string, data: number[]) => {
  const body = [...type]
    .map((character) => character.charCodeAt(0))
    .concat(data)
  return [...word(data.length), ...body, ...word(crc32(body))]
}

const png = (
  width: number,
  height: number,
  pixel: (column: number, row: number) => number[],
) => {
  const rows = Array.from({ length: height }, (_, row) => [
    0,
    ...Array.from({ length: width }, (_, column) => pixel(column, row)).flat(),
  ]).flat()
  const stored = [
    0x78,
    0x01,
    1,
    rows.length & 0xff,
    rows.length >>> 8,
    ~rows.length & 0xff,
    (~rows.length >>> 8) & 0xff,
    ...rows,
    ...word(adler32(rows)),
  ]
  const bytes = [
    0x89,
    0x50,
    0x4e,
    0x47,
    0x0d,
    0x0a,
    0x1a,
    0x0a,
    ...chunk("IHDR", [...word(width), ...word(height), 8, 2, 0, 0, 0]),
    ...chunk("IDAT", stored),
    ...chunk("IEND", []),
  ]
  return `data:image/png;base64,${btoa(String.fromCharCode(...bytes))}`
}

const at = (values: number[][], position: number) => {
  const next = values.findIndex(([offset]) => offset >= position)
  if (next <= 0) return values.at(next)![1]
  const [from, start] = values[next - 1]
  const [to, end] = values[next]
  return start + ((end - start) * (position - from)) / (to - from)
}

const byte = (value: number) => Math.min(255, Math.max(0, Math.round(value)))

const SIZE = 32

const capsule = (bezel: number) => {
  const opacity = RING.map((step) => [1 - 2 * bezel * (1 - step), step ** 2])
  const edge = (position: number, rim: number) => {
    const far = position >= 0.5
    const reach = 1 - 2 * (far ? 1 - position : position)
    return byte(128 + ((far ? 255 : 0) - 128) * reach * rim)
  }
  const cap = (side: number) =>
    png(SIZE / 2, SIZE, (column, row) => {
      const x = side / 2 + (column + 0.5) / SIZE
      const y = (row + 0.5) / SIZE
      const rim = at(opacity, 2 * Math.hypot(x - 0.5, y - 0.5))
      return [edge(x, rim), edge(y, rim), 0]
    })
  const band = png(1, SIZE * 4, (_, row) => {
    const y = (row + 0.5) / (SIZE * 4)
    const value =
      y < bezel
        ? at(NEAR, y / bezel)
        : y > 1 - bezel
          ? at(FAR, (y - 1 + bezel) / bezel)
          : 128
    return [128, byte(value), 0]
  })
  return `<feImage href="${band}" preserveAspectRatio="none" result="band"/><feImage href="${cap(0)}" preserveAspectRatio="xMinYMid meet" result="start"/><feImage href="${cap(1)}" preserveAspectRatio="xMaxYMid meet" result="end"/><feMerge result="map"><feMergeNode in="band"/><feMergeNode in="start"/><feMergeNode in="end"/></feMerge>`
}

const maps = (bezel: number, radius: number) =>
  `<feImage href="${image(map("x", bezel, radius))}" preserveAspectRatio="none" result="x"/><feImage href="${image(map("y", bezel, radius))}" preserveAspectRatio="none" result="y"/><feColorMatrix in="x" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1" result="red"/><feColorMatrix in="y" values="0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0 1" result="green"/><feComposite in="red" in2="green" operator="arithmetic" k2="1" k3="1" result="map"/>`

export const lens = ({ bezel, radius, scale }: Shape & { scale: number }) => {
  const filter = `<svg xmlns="http://www.w3.org/2000/svg"><filter id="lens"${radius === "capsule" ? ' x="0" y="0" width="1" height="1"' : ""} color-interpolation-filters="sRGB">${radius === "capsule" ? capsule(bezel) : maps(bezel, radius)}<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`
  return `url("data:image/svg+xml,${encode(filter, /["#%<>]/g)}#lens")`
}
