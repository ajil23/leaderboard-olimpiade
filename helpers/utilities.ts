const numberFormatter: Intl.NumberFormat = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR'
})

export const formatRupiah = (num: number): string => {
    return numberFormatter.format(num)
}

export function formatUSD(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(value);
}

export const cleanCharacter = (num: string): number => {
  return num.replace(/[^\d.]+/g, '') as unknown as number
}

export const cleanCharacterWithoutDash = (num: string): string => {
  return num.replace(/[^\d.-]+/g, '')
}