export function generateInvoiceNumber() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const random = Math.floor(Math.random() * 9000) + 1000
  return `INV-${year}${month}-${random}`
}

export function formatCurrency(amount, currency = 'GHC') {
  const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₵'
  if (currency === 'GHC') {
    return `GHC ${amount.toFixed(2)}`
  }
  return `${symbol}${amount.toFixed(2)}`
}

export function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}
