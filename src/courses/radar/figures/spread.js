/** Fixed list of pseudo-random numbers in [0, 1), so that drawings never change. */
export const spread = (n, seed = 1) => Array.from({ length: n }, (_, k) => { const v = Math.sin((k + 1) * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); });
