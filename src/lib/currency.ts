export function toRupiah(value: number) {
  let inRupiah = ""
  let count = 0
  const max = 3
  for (let i = value.toString().length - 1; i >= 0; i--) {
    if (count == max) {
      count = 0
      inRupiah = "." + inRupiah
    }
    inRupiah = value.toString()[i] + inRupiah
    count++
  }
  return "Rp. " + inRupiah
}

export function toCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value)
}

export function toNumberWithThousandsSeparator(value: number) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(value)
}
