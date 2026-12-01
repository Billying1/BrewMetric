const service = require('../services/dataService');
const db = require('../config/database');
const crypto = require('crypto');

const sessions = new Map();

function getSession(req) {
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  return token ? sessions.get(token) : null;
}

function requireRole(req, res, roles) {
  const session = getSession(req);
  if (!session) {
    res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' });
    return null;
  }
  if (!roles.some(role => session.roles.includes(role))) {
    res.status(403).json({ error: 'Tài khoản không có quyền thực hiện thao tác này' });
    return null;
  }
  return session;
}

async function login(req, res) {
  try {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    if (!username || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập tên đăng nhập và mật khẩu' });
    }
    const allowed = new Set(['CAFE', 'CAFE_THUNGAN1', 'CAFE_QUANLY1', 'CAFE_BANQL1']);
    if (!allowed.has(username.toUpperCase())) {
      return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng' });
    }
    const session = await db.authenticate(username, password);
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, session);
    res.json({ token, username: session.username, roles: session.roles });
  } catch (error) {
    if (error.code && ['ORA-01017', 'ORA-28000', 'ORA-28001'].includes(error.code)) {
      return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng' });
    }
    return res.status(500).json({ error: 'Không thể xác thực tài khoản Oracle' });
  }
}

function logout(req, res) {
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (token) sessions.delete(token);
  res.json({ status: 'logged_out' });
}

async function cancelInvoice(req, res, next) {
  if (!requireRole(req, res, ['ROLE_CAFE_THUNGAN', 'ROLE_CAFE_QUANLY', 'DBA'])) return;
  try {
    res.json(await service.cancelInvoice(req.params.id));
  } catch (error) {
    next(error);
  }
}

async function invoiceById(req, res, next) {
  try {
    res.json(await service.invoiceById(req.params.id));
  } catch (error) {
    next(error);
  }
}

async function systemUsers(req, res, next) {
  if (!requireRole(req, res, ['ROLE_CAFE_BANQL', 'ROLE_CAFE_QUANLY', 'DBA'])) return;
  try {
    res.json(await service.systemUsers());
  } catch (error) {
    next(error);
  }
}

async function saveProduct(req, res, next) {
  if (!requireRole(req, res, ['ROLE_CAFE_QUANLY', 'DBA'])) return;
  try {
    const item = { ...req.body, id: req.params.id ? Number(req.params.id) : null };
    res.json(await service.saveProduct(item));
  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  if (!requireRole(req, res, ['ROLE_CAFE_QUANLY', 'DBA'])) return;
  try {
    res.json(await service.deleteProduct(req.params.id));
  } catch (error) {
    next(error);
  }
}

async function saveIngredient(req, res, next) {
  if (!requireRole(req, res, ['ROLE_CAFE_QUANLY', 'DBA'])) return;
  try {
    const item = { ...req.body, id: req.params.id ? Number(req.params.id) : null };
    res.json(await service.saveIngredient(item));
  } catch (error) {
    next(error);
  }
}

async function deleteIngredient(req, res, next) {
  if (!requireRole(req, res, ['ROLE_CAFE_QUANLY', 'DBA'])) return;
  try {
    res.json(await service.deleteIngredient(req.params.id));
  } catch (error) {
    next(error);
  }
}

async function health(req, res) {
  res.json({ status: 'ok', database: 'not-tested' });
}

async function healthDb(req, res) {
  try {
    await db.execute('SELECT 1 AS "ok" FROM DUAL');
    res.json({ status: 'connected' });
  } catch (error) {
    res.status(503).json({ status: 'unavailable' });
  }
}

const handlers = {
  dashboard: (req, res) => service.dashboard(req.query.from, req.query.to),
  branches: () => service.branches(),
  branchById: req => service.branchById(req.params.id),
  products: () => service.products(),
  productById: req => service.productById(req.params.id),
  employees: () => service.employees(),
  employeeById: req => service.employeeById(req.params.id),
  customers: () => service.customers(),
  customerById: req => service.customerById(req.params.id),
  invoices: () => service.invoices(),
  ingredients: () => service.ingredients(),
  recipes: () => service.recipes(),
  recipeById: req => service.recipeById(req.params.id),
  reports: (req) => service.reports(req.params.type)
};

module.exports = {
  health,
  healthDb,
  login,
  logout,
  cancelInvoice,
  invoiceById,
  systemUsers,
  saveProduct,
  deleteProduct,
  saveIngredient,
  deleteIngredient,
  route(name) {
    return async (req, res, next) => {
      try {
        res.json(await handlers[name](req, res));
      } catch (error) {
        next(error);
      }
    };
  }
};
