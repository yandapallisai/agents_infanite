// true when the visitor asked for less motion (the check is skipped while the pages are being built, outside a browser)
export const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
