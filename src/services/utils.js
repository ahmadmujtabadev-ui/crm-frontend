export const fmtCurrency = (amount, currency = 'CAD') =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: currency || 'CAD' }).format(amount || 0)

export const fmtDate = (d) => {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' })
}

export const fmtDateInput = (d) => {
  if (!d) return ''
  return new Date(d).toISOString().split('T')[0]
}

export const statusBadge = (status) => {
  const map = {
    Draft: 'badge-gray', Sent: 'badge-blue', Paid: 'badge-green',
    Partial: 'badge-yellow', Overdue: 'badge-red',
    active: 'badge-green', inactive: 'badge-gray',
    Pending: 'badge-yellow',
  }
  return map[status] || 'badge-gray'
}

export const INVOICE_STATUSES = ['Draft', 'Sent', 'Paid', 'Partial', 'Overdue']
export const EXPENSE_CATEGORIES = ['Rent', 'Payroll', 'Supplies', 'Software', 'Marketing', 'Travel', 'Utilities', 'Other']
export const CURRENCIES = ['CAD', 'USD', 'EUR', 'GBP', 'PKR']
