import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthGate } from './components/AuthGate'
import { AppShell } from './components/AppShell'
import { ToastProvider } from './components/ui/Toast'

import { DashboardPage } from './features/dashboard/DashboardPage'
import { InventoryListPage } from './features/inventory/InventoryListPage'
import { SoapEditorPage } from './features/inventory/SoapEditorPage'
import { SalesListPage } from './features/sales/SalesListPage'
import { NewSalePage } from './features/sales/NewSalePage'
import { SaleDetailPage } from './features/sales/SaleDetailPage'
import { CustomersListPage } from './features/customers/CustomersListPage'
import { CustomerDetailPage } from './features/customers/CustomerDetailPage'
import { SettingsPage } from './features/settings/SettingsPage'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <AuthGate>
          <AppShell>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/inventory" element={<InventoryListPage />} />
              <Route path="/inventory/new" element={<SoapEditorPage />} />
              <Route path="/inventory/:id" element={<SoapEditorPage />} />
              <Route path="/sales" element={<SalesListPage />} />
              <Route path="/sales/new" element={<NewSalePage />} />
              <Route path="/sales/:id" element={<SaleDetailPage />} />
              <Route path="/customers" element={<CustomersListPage />} />
              <Route path="/customers/:id" element={<CustomerDetailPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        </AuthGate>
      </BrowserRouter>
    </ToastProvider>
  )
}
