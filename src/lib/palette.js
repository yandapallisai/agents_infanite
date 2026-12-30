// Fibonacci colour theme.
// Hues: start at coral and turn by the golden angle (137.508 degrees) for every next colour, so no two neighbours clash.
// Lightness: Fibonacci steps 13, 21, 34, 55, 89 percent. The CSS in style.css uses the same numbers.
export const GOLDEN = 180 * (3 - Math.sqrt(5)), SEED = 35
export const hue = (n) => (SEED + n * GOLDEN) % 360

const toLinear = (L, c, h) => {
  const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
}
// OKLCH to hex; chroma is lowered until the colour fits the screen's range
export function oklch(L, c, h) {
  let rgb = toLinear(L, c, h)
  while (c > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) { c -= 0.004; rgb = toLinear(L, Math.max(0, c), h) }
  return '#' + rgb.map((v) => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0') }).join('')
}
export const tone = (n, L, c) => oklch(L, c, hue(n))

// the sequence, in order of importance
export const C = {
  coral: tone(0, 0.7, 0.19), aqua: tone(1, 0.84, 0.11), violet: tone(2, 0.62, 0.17), yellow: tone(3, 0.84, 0.17),
  sky: tone(4, 0.74, 0.13), pink: tone(5, 0.8, 0.1), green: tone(6, 0.8, 0.15), indigo: tone(7, 0.6, 0.15),
  teal: tone(1, 0.63, 0.12), pearl: tone(1, 0.97, 0.005), silver: tone(7, 0.87, 0.012), steel: tone(7, 0.55, 0.05), slate: tone(7, 0.34, 0.04), ink: tone(7, 0.13, 0.02),
}
// chapter n is lit by hue n: dark edge, softly glowing centre
export const chapterTone = (n) => ({ top: tone(n, 0.13, 0.013), bot: tone(n, 0.34, 0.062) })
