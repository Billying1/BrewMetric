import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, setAuthToken } from '../services/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const demoMode = false
  const [branches,setBranches] = useState([])
  const [products,setProducts] = useState([])
  const [ingredients,setIngredients] = useState([])
  const [recipes,setRecipes] = useState([])
  const [inventory,setInventory] = useState([])
  const [inventoryTransactions,setInventoryTransactions] = useState([])
  const [employees,setEmployees] = useState([])
  const [customers,setCustomers] = useState([])
  const [invoices,setInvoices] = useState([])
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState('')
  const [dbStatus,setDbStatus] = useState(demoMode ? 'demo' : 'checking')
  const [users] = useState([])
  const [isAuthenticated,setIsAuthenticated] = useState(() => {
    const token = sessionStorage.getItem('brewmetrics_auth')
    if (token) setAuthToken(token)
    return Boolean(token)
  })

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      setDbStatus('checking')
      try {
        const [branchesData, productsData, employeesData, customersData, invoicesData, ingredientsData, recipesData] = await Promise.all([
          api.branches(), api.products(), api.employees(), api.customers(), api.invoices(), api.ingredients(), api.recipes()
        ])
        if (!active) return
        setBranches(branchesData)
        setProducts(productsData)
        setEmployees(employeesData)
        setCustomers(customersData)
        setInvoices(invoicesData)
        setIngredients(ingredientsData)
        setRecipes(recipesData)
        setInventory([])
        setInventoryTransactions([])
        setDbStatus('live')
      } catch (loadError) {
        if (!active) return
        setError(loadError.message)
        setDbStatus('unavailable')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [demoMode])

  const saveProduct = async item => {
    const data = await api.saveProduct(item)
    setProducts(data)
  }
  const deleteProduct = async id => setProducts(await api.deleteProduct(id))
  const saveIngredient = async item => setIngredients(await api.saveIngredient(item))
  const deleteIngredient = async id => setIngredients(await api.deleteIngredient(id))
  const cancelInvoice = async id => setInvoices(await api.cancelInvoice(id))
  const login = async (username,password) => {
    const session = await api.login(username,password)
    setAuthToken(session.token)
    sessionStorage.setItem('brewmetrics_auth', session.token)
    setIsAuthenticated(true)
    return session
  }
  const logout = async () => {
    await api.logout().catch(() => {})
    setAuthToken('')
    sessionStorage.removeItem('brewmetrics_auth')
    setIsAuthenticated(false)
  }
  const value = useMemo(() => ({
    branches, products, ingredients, recipes, inventory, inventoryTransactions, employees, customers, invoices, users,
    isAuthenticated, setIsAuthenticated, login, logout, demoMode, loading, error, dbStatus,
    saveBranch: (item) => item,
    deleteBranch: () => {},
    saveProduct, deleteProduct,
    saveIngredient, deleteIngredient,
    saveEmployee: (item) => item,
    deleteEmployee: () => {},
    saveCustomer: (item) => item,
    deleteCustomer: () => {},
    saveUser: (item) => item,
    deleteUser: () => {},
    cancelInvoice,
  }), [branches,products,ingredients,recipes,inventory,inventoryTransactions,employees,customers,invoices,users,isAuthenticated,demoMode,loading,error,dbStatus])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(AppContext)
