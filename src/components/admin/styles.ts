/** Shared Tailwind class strings for the admin panel. */
export const inputClass =
  'mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-[15px] text-ink shadow-sm outline-none transition focus:border-navy-bright focus:ring-2 focus:ring-navy-bright/20 aria-[invalid=true]:border-breaking aria-[invalid=true]:ring-breaking/20 disabled:bg-slate-100'

export const labelClass = 'block text-sm font-semibold text-slate-800'

export const hintClass = 'mt-1 text-xs text-slate-500'

export const cardClass = 'rounded-lg border border-slate-200 bg-white p-5 shadow-sm'

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60'

export const btn = {
  primary: `${btnBase} bg-navy text-white hover:bg-navy-bright`,
  publish: `${btnBase} bg-green-700 text-white hover:bg-green-800`,
  secondary: `${btnBase} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50`,
  danger: `${btnBase} bg-breaking text-white hover:bg-[#b81f18]`,
  ghost: `${btnBase} text-slate-700 hover:bg-slate-100`,
  small: 'inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition',
}
