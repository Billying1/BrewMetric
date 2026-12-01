const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
let authToken = '';
export const setAuthToken = token => { authToken = token || ''; };

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}), ...options.headers },
      ...options
    });
  } catch {
    throw new Error('Không thể kết nối API BrewMetrics. Vui lòng kiểm tra backend đang chạy.');
  }

  const body = await response.json().catch(() => ({ error: 'Phản hồi máy chủ không hợp lệ' }));
  if (!response.ok) {
    const error = new Error(body.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return body;
}

export const api = {
  login: (username, password) => request('/api/auth/login', { method:'POST', body:JSON.stringify({username,password}) }),
  logout: () => request('/api/auth/logout', { method:'POST' }),
  health: () => request('/api/health'),
  healthDb: () => request('/api/health/db'),
  dashboard: params => request(`/api/dashboard${params ? `?${new URLSearchParams(params)}` : ''}`),
  branches: () => request('/api/branches'),
  branch: id => request(`/api/branches/${encodeURIComponent(id)}`),
  products: () => request('/api/products'),
  product: id => request(`/api/products/${encodeURIComponent(id)}`),
  employees: () => request('/api/employees'),
  employee: id => request(`/api/employees/${encodeURIComponent(id)}`),
  customers: () => request('/api/customers'),
  customer: id => request(`/api/customers/${encodeURIComponent(id)}`),
  invoices: () => request('/api/invoices'),
  invoice: id => request(`/api/invoices/${encodeURIComponent(id)}`),
  ingredients: () => request('/api/ingredients'),
  recipes: () => request('/api/recipes'),
  recipe: id => request(`/api/recipes/${encodeURIComponent(id)}`),
  reports: type => request(`/api/reports/${encodeURIComponent(type)}`),
  systemUsers: () => request('/api/system/users'),
  cancelInvoice: id => request(`/api/invoices/${encodeURIComponent(id)}/cancel`, { method:'POST' }),
  saveProduct: item => item.id
    ? request(`/api/products/${encodeURIComponent(item.id)}`, { method:'PUT', body:JSON.stringify(item) })
    : request('/api/products', { method:'POST', body:JSON.stringify(item) }),
  deleteProduct: id => request(`/api/products/${encodeURIComponent(id)}`, { method:'DELETE' }),
  saveIngredient: item => item.id
    ? request(`/api/ingredients/${encodeURIComponent(item.id)}`, { method:'PUT', body:JSON.stringify(item) })
    : request('/api/ingredients', { method:'POST', body:JSON.stringify(item) }),
  deleteIngredient: id => request(`/api/ingredients/${encodeURIComponent(id)}`, { method:'DELETE' })
};
