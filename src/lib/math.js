export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const lerp = (a, b, t) => a + (b - a) * t
export const back = (t) => { t = clamp(t); const u = t - 1; return t === 0 ? 0 : 1 + 2.2 * u * u * u + 1.2 * u * u }
