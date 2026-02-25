import axios from 'axios'

const BASE = 'https://crm-backend-hazel.vercel.app/api/v1'

const client = axios.create({ baseURL: BASE })

client.interceptors.request.use(cfg => {
  const token = localStorage.getItem('crm_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

client.interceptors.response.use(
  r => r.data,
  err => {
    const msg = err.response?.data?.message || err.message || 'Request failed'
    if (err.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/'
    }
    return Promise.reject(new Error(msg))
  }
)

export const api = {
  // Auth
  login: (body) => client.post('/auth/login', body),
  register: (body) => client.post('/auth/register', body),
  getMe: () => client.get('/auth/me'),

  // Clients
  getClients: (params) => client.get('/clients', { params }),
  getClient: (id) => client.get(`/clients/${id}`),
  createClient: (body) => client.post('/clients', body),
  updateClient: (id, body) => client.put(`/clients/${id}`, body),
  deleteClient: (id) => client.delete(`/clients/${id}`),

  // Invoices
  getInvoices: (params) => client.get('/invoices', { params }),
  getInvoice: (id) => client.get(`/invoices/${id}`),
  createInvoice: (body) => client.post('/invoices', body),
  updateInvoice: (id, body) => client.put(`/invoices/${id}`, body),
  updateInvoiceStatus: (id, status) => client.patch(`/invoices/${id}/status`, { status }),
  deleteInvoice: (id) => client.delete(`/invoices/${id}`),
  downloadInvoicePDF: (id) => `${BASE}/invoices/${id}/download`,

  // Expenses
  getExpenses: (params) => client.get('/expenses', { params }),
  getExpense: (id) => client.get(`/expenses/${id}`),
  createExpense: (formData) => client.post('/expenses', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateExpense: (id, formData) => client.put(`/expenses/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteExpense: (id) => client.delete(`/expenses/${id}`),

  // Reports
  getSummary: () => client.get('/reports/summary'),
  getExpenseReport: (params) => client.get('/reports/expenses', { params }),

  // Organization
  getOrg: () => client.get('/organization'),
  updateOrg: (formData) => client.put('/organization', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
}

export default api
