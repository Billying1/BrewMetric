import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import { MainLayout } from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import { Branches, BranchDetail } from './pages/Branches'
import { Products, ProductDetail } from './pages/Products'
import { Ingredients } from './pages/Ingredients'
import { Recipes, RecipeDetail } from './pages/Recipes'
import { Invoices, InvoiceDetail } from './pages/Invoices'
import { Inventory } from './pages/Inventory'
import { Employees, EmployeeDetail } from './pages/Employees'
import { Customers, CustomerDetail } from './pages/Customers'
import { Reports, ReportDetail } from './pages/Reports'
import { Admin } from './pages/Admin'

function Protected({ children }) {
  const { isAuthenticated } = useApp()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}
function Routing() {
  return <Routes>
    <Route path="/login" element={<Login/>}/>
    <Route element={<Protected><MainLayout/></Protected>}>
      <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
      <Route path="/dashboard" element={<Dashboard/>}/>
      <Route path="/branches" element={<Branches/>}/><Route path="/branches/:id" element={<BranchDetail/>}/>
      <Route path="/products" element={<Products/>}/><Route path="/products/:id" element={<ProductDetail/>}/>
      <Route path="/ingredients" element={<Ingredients/>}/>
      <Route path="/recipes" element={<Recipes/>}/><Route path="/recipes/:id" element={<RecipeDetail/>}/>
      <Route path="/inventory" element={<Inventory/>}/>
      <Route path="/invoices" element={<Invoices/>}/><Route path="/invoices/:id" element={<InvoiceDetail/>}/>
      <Route path="/employees" element={<Employees/>}/><Route path="/employees/:id" element={<EmployeeDetail/>}/>
      <Route path="/customers" element={<Customers/>}/><Route path="/customers/:id" element={<CustomerDetail/>}/>
      <Route path="/reports" element={<Reports/>}/><Route path="/reports/:type" element={<ReportDetail/>}/>
      <Route path="/admin" element={<Admin/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
  </Routes>
}
export default function App() {
  return <AppProvider><BrowserRouter><Routing/></BrowserRouter></AppProvider>
}
