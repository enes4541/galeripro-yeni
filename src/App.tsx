import React, { useState } from 'react';
import type { Customer, Expense, PageId, Vehicle } from './types';
import { AppProvider, useApp } from './context/AppContext';
import { ConfirmProvider } from './context/ConfirmContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/ui/ToastContainer';
import { VehicleFormModal } from './components/modals/VehicleFormModal';
import { VehicleDetailModal } from './components/modals/VehicleDetailModal';
import { CustomerFormModal } from './components/modals/CustomerFormModal';
import { CustomerDetailModal } from './components/modals/CustomerDetailModal';
import { SaleFormModal } from './components/modals/SaleFormModal';
import { ExpenseFormModal } from './components/modals/ExpenseFormModal';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { VehiclesPage } from './pages/VehiclesPage';
import { CustomersPage } from './pages/CustomersPage';
import { SalesPage } from './pages/SalesPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

const GaleriProApp: React.FC = () => {
  const { ready, session, vehicles } = useApp();
  const [activePage, setActivePage] = useState<PageId>('dashboard');

  // Modal durumları
  const [vehicleFormOpen, setVehicleFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [viewingVehicleId, setViewingVehicleId] = useState<string | null>(null);

  const [customerFormOpen, setCustomerFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);

  const [saleFormOpen, setSaleFormOpen] = useState(false);
  const [salePreVehicleId, setSalePreVehicleId] = useState<string | null>(null);

  const [expenseFormOpen, setExpenseFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [expensePreVehicleId, setExpensePreVehicleId] = useState<string | null>(null);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-500">GaleriPro yükleniyor...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <>
        <AuthPage />
        <ToastContainer />
      </>
    );
  }

  const viewingVehicle = viewingVehicleId
    ? vehicles.find((v) => v.id === viewingVehicleId) ?? null
    : null;

  const openNewVehicle = () => {
    setEditingVehicle(null);
    setVehicleFormOpen(true);
  };

  const openEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setVehicleFormOpen(true);
  };

  const openSellVehicle = (vehicleId: string | null) => {
    setSalePreVehicleId(vehicleId);
    setSaleFormOpen(true);
  };

  const openNewExpense = (vehicleId: string | null = null) => {
    setEditingExpense(null);
    setExpensePreVehicleId(vehicleId);
    setExpenseFormOpen(true);
  };

  const openEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setExpensePreVehicleId(null);
    setExpenseFormOpen(true);
  };

  return (
    <>
      <AppShell
        activePage={activePage}
        onNavigate={setActivePage}
        onQuickAddVehicle={openNewVehicle}
      >
        {activePage === 'dashboard' && (
          <DashboardPage
            onNavigate={setActivePage}
            onOpenVehicleDetail={(id) => setViewingVehicleId(id)}
          />
        )}
        {activePage === 'vehicles' && (
          <VehiclesPage
            onAddVehicle={openNewVehicle}
            onEditVehicle={openEditVehicle}
            onViewVehicle={(v) => setViewingVehicleId(v.id)}
            onSellVehicle={(id) => openSellVehicle(id)}
          />
        )}
        {activePage === 'customers' && (
          <CustomersPage
            onAddCustomer={() => {
              setEditingCustomer(null);
              setCustomerFormOpen(true);
            }}
            onEditCustomer={(c) => {
              setEditingCustomer(c);
              setCustomerFormOpen(true);
            }}
            onViewCustomer={(c) => setViewingCustomer(c)}
          />
        )}
        {activePage === 'sales' && <SalesPage onNewSale={() => openSellVehicle(null)} />}
        {activePage === 'expenses' && (
          <ExpensesPage
            onAddExpense={() => openNewExpense(null)}
            onEditExpense={openEditExpense}
          />
        )}
        {activePage === 'reports' && <ReportsPage />}
        {activePage === 'settings' && <SettingsPage />}
      </AppShell>

      <VehicleFormModal
        open={vehicleFormOpen}
        editingVehicle={editingVehicle}
        onClose={() => setVehicleFormOpen(false)}
      />
      <VehicleDetailModal
        vehicle={viewingVehicle}
        onClose={() => setViewingVehicleId(null)}
        onEdit={openEditVehicle}
        onSell={(id) => openSellVehicle(id)}
        onAddExpense={(id) => openNewExpense(id)}
      />
      <CustomerFormModal
        open={customerFormOpen}
        editingCustomer={editingCustomer}
        onClose={() => setCustomerFormOpen(false)}
      />
      <CustomerDetailModal
        customer={viewingCustomer}
        onClose={() => setViewingCustomer(null)}
      />
      <SaleFormModal
        open={saleFormOpen}
        preVehicleId={salePreVehicleId}
        onClose={() => setSaleFormOpen(false)}
      />
      <ExpenseFormModal
        open={expenseFormOpen}
        editingExpense={editingExpense}
        preVehicleId={expensePreVehicleId}
        onClose={() => setExpenseFormOpen(false)}
      />
      <ToastContainer />
    </>
  );
};

export function App() {
  return (
    <ToastProvider>
      <ConfirmProvider>
        <AppProvider>
          <GaleriProApp />
        </AppProvider>
      </ConfirmProvider>
    </ToastProvider>
  );
}

export default App;
