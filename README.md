# NexusCRM — React Frontend

> A complete, production-grade CRM frontend built with **React + Vite**, featuring white & blue design system.

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Make sure your backend is running on port 5000
# (see crm-backend project)

# 3. Start dev server
npm run dev
# → Opens at http://localhost:3000

# 4. Build for production
npm run build
```

## 📁 Project Structure

```
src/
├── pages/
│   ├── LoginPage.jsx      # Login & Register (two-panel layout)
│   ├── Dashboard.jsx      # Analytics with Recharts
│   ├── Clients.jsx        # Full CRUD with search/pagination
│   ├── Invoices.jsx       # Create invoices + PDF download
│   ├── Expenses.jsx       # Expense tracking + file upload
│   ├── Reports.jsx        # Financial analytics charts
│   └── Settings.jsx       # Org profile + logo upload
├── components/
│   ├── layout/
│   │   ├── Sidebar.jsx    # Fixed nav sidebar
│   │   ├── Header.jsx     # Top header bar
│   │   └── AppLayout.jsx  # Page wrapper
│   └── ui/
│       └── index.jsx      # Modal, Badge, Pagination, etc.
├── context/
│   ├── AuthContext.jsx    # JWT auth state
│   └── ToastContext.jsx   # Global toast notifications
├── services/
│   ├── api.js             # Axios API client
│   └── utils.js           # Formatters & constants
└── index.css              # Complete design system
```

## 🎨 Design System

- **Primary font**: Sora (display headings)
- **Body font**: DM Sans (UI elements)  
- **Color palette**: White + Navy blue (`#0a1628`) + Royal blue (`#2563eb`)
- **Design tone**: Refined corporate precision — clean, sharp, professional

## 🔌 Backend Connection

The API client (`src/services/api.js`) connects to `http://localhost:5000/api/v1`.

To change the backend URL, edit the `BASE` constant in `src/services/api.js`.

## 📋 Pages & Features

| Page | Features |
|------|----------|
| Login/Register | Two-panel auth, JWT stored in localStorage |
| Dashboard | Revenue/expense area chart, invoice status donut, top clients, quick actions |
| Clients | Search + filter table, add/edit modal, soft delete |
| Invoices | Status filters, date range, create with line items, auto-calculated totals, PDF download |
| Expenses | Category/date filters, file upload for receipts, monthly summary |
| Reports | Bar/line/pie charts, expense breakdown, profit trend |
| Settings | Org profile, logo upload, currency selector, invoice preview |
