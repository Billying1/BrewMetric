export const formatVND = value => new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND',maximumFractionDigits:0}).format(value)
export const shortVND = value => value >= 1000000 ? `${(value/1000000).toFixed(value%1000000?'1':'0')} tr` : `${Math.round(value/1000)}k`
export const nextId = (prefix, list) => {
  const nums = list.map(x => Number(String(x.id).split('-').pop())).filter(Number.isFinite)
  return `${prefix}-${String((nums.length ? Math.max(...nums) : 0)+1).padStart(3,'0')}`
}
