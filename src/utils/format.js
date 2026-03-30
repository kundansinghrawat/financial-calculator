export const fmt = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)

export const fmtN = (n, decimals = 2) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: decimals }).format(n)
