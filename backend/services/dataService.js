const db = require('../config/database');

const numeric = value => value == null ? value : Number(value);
const dateString = value => value instanceof Date ? value.toISOString().slice(0, 10) : value;

function numericId(value, label) {
  if (!/^\d+$/.test(String(value))) {
    throw Object.assign(new Error(`Mã ${label} không hợp lệ`), { status: 400 });
  }
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw Object.assign(new Error(`Mã ${label} không hợp lệ`), { status: 400 });
  }
  return id;
}

async function branches() {
  const result = await db.execute(
    `SELECT MaCN AS "id", TenCN AS "name", DiaChi AS "address",
            KhuVuc AS "region", TrangThai AS "status"
       FROM CAFE.CHINHANH
      ORDER BY MaCN`
  );
  return result.rows;
}

async function branchById(value) {
  const id = numericId(value, 'chi nhánh');
  const result = await db.execute(
    `SELECT MaCN AS "id", TenCN AS "name", DiaChi AS "address",
            KhuVuc AS "region", TrangThai AS "status"
       FROM CAFE.CHINHANH
      WHERE MaCN = :id`,
    { id }
  );
  if (!result.rows.length) {
    throw Object.assign(new Error('Không tìm thấy chi nhánh'), { status: 404 });
  }

  const [employeeResult, invoiceResult] = await Promise.all([
    db.execute(
      `SELECT MaNV AS "id", HoTen AS "name", ChucVu AS "position", MaCN AS "branchId"
         FROM CAFE.NHANVIEN
        WHERE MaCN = :id
        ORDER BY MaNV`,
      { id }
    ),
    db.execute(
      `SELECT MaHD AS "id", NgayLap AS "date", MaCN AS "branchId",
              MaKH AS "customerId", MaNV AS "employeeId",
              PhuongThucTT AS "paymentMethod", TrangThai AS "status",
              TongTien AS "total"
         FROM CAFE.HOADON
        WHERE MaCN = :id
        ORDER BY NgayLap DESC, MaHD DESC`,
      { id }
    )
  ]);
  return {
    ...result.rows[0],
    employees: employeeResult.rows,
    invoices: invoiceResult.rows.map(invoice => ({
      ...invoice,
      date: dateString(invoice.date),
      total: numeric(invoice.total)
    }))
  };
}

async function products() {
  const result = await db.execute(
    `SELECT s.MaSP AS "id", s.TenSP AS "name", s.MaLoai AS "categoryId",
            l.TenLoai AS "category", s.GiaBan AS "price", s.TrangThai AS "status"
       FROM CAFE.SANPHAM s
       JOIN CAFE.LOAISP l ON l.MaLoai = s.MaLoai
      ORDER BY s.MaSP`
  );
  return result.rows.map(row => ({ ...row, price: numeric(row.price) }));
}

async function productById(value) {
  const id = numericId(value, 'sản phẩm');
  const result = await db.execute(
    `SELECT s.MaSP AS "id", s.TenSP AS "name", s.MaLoai AS "categoryId",
            l.TenLoai AS "category", s.GiaBan AS "price", s.TrangThai AS "status"
       FROM CAFE.SANPHAM s
       JOIN CAFE.LOAISP l ON l.MaLoai = s.MaLoai
      WHERE s.MaSP = :id`,
    { id }
  );
  if (!result.rows.length) {
    throw Object.assign(new Error('Không tìm thấy sản phẩm'), { status: 404 });
  }
  return { ...result.rows[0], price: numeric(result.rows[0].price) };
}

async function employees() {
  const result = await db.execute(
    `SELECT MaNV AS "id", HoTen AS "name", ChucVu AS "position", MaCN AS "branchId"
       FROM CAFE.NHANVIEN
      ORDER BY MaNV`
  );
  return result.rows;
}

async function employeeById(value) {
  const id = numericId(value, 'nhân viên');
  const result = await db.execute(
    `SELECT n.MaNV AS "id", n.HoTen AS "name", n.ChucVu AS "position",
            n.MaCN AS "branchId", c.TenCN AS "branchName"
       FROM CAFE.NHANVIEN n
       JOIN CAFE.CHINHANH c ON c.MaCN = n.MaCN
      WHERE n.MaNV = :id`,
    { id }
  );
  if (!result.rows.length) {
    throw Object.assign(new Error('Không tìm thấy nhân viên'), { status: 404 });
  }
  return result.rows[0];
}

async function customers() {
  const result = await db.execute(
    `SELECT MaKH AS "id", HoTen AS "name", SDT AS "phone", HangThanhVien AS "membership"
       FROM CAFE.KHACHHANG
      ORDER BY MaKH`
  );
  return result.rows;
}

async function customerById(value) {
  const id = numericId(value, 'khách hàng');
  const result = await db.execute(
    `SELECT MaKH AS "id", HoTen AS "name", SDT AS "phone",
            HangThanhVien AS "membership"
       FROM CAFE.KHACHHANG
      WHERE MaKH = :id`,
    { id }
  );
  if (!result.rows.length) {
    throw Object.assign(new Error('Không tìm thấy khách hàng'), { status: 404 });
  }
  const invoiceResult = await db.execute(
    `SELECT MaHD AS "id", NgayLap AS "date", MaCN AS "branchId",
            MaKH AS "customerId", MaNV AS "employeeId",
            PhuongThucTT AS "paymentMethod", TrangThai AS "status",
            TongTien AS "total"
       FROM CAFE.HOADON
      WHERE MaKH = :id
      ORDER BY NgayLap DESC, MaHD DESC`,
    { id }
  );
  return {
    ...result.rows[0],
    invoices: invoiceResult.rows.map(invoice => ({
      ...invoice,
      date: dateString(invoice.date),
      total: numeric(invoice.total)
    }))
  };
}

async function invoices() {
  const result = await db.execute(
    `SELECT h.MaHD AS "id", h.NgayLap AS "date", h.MaCN AS "branchId",
            h.MaKH AS "customerId", h.MaNV AS "employeeId",
            h.PhuongThucTT AS "paymentMethod", h.TrangThai AS "status",
            h.TongTien AS "total"
       FROM CAFE.HOADON h
      ORDER BY h.NgayLap DESC, h.MaHD DESC`
  );

  const detailResult = await db.execute(
    `SELECT c.MaHD AS "invoiceId", c.MaSP AS "productId",
            s.TenSP AS "productName", c.SoLuong AS "quantity",
            c.DonGia AS "unitPrice", c.ThanhTien AS "total"
       FROM CAFE.CHITIETHOADON c
       JOIN CAFE.SANPHAM s ON s.MaSP = c.MaSP
      ORDER BY c.MaHD, c.MaSP`
  );
  const itemsByInvoice = new Map();
  for (const item of detailResult.rows) {
    item.quantity = numeric(item.quantity);
    item.unitPrice = numeric(item.unitPrice);
    item.total = numeric(item.total);
    const items = itemsByInvoice.get(item.invoiceId) || [];
    items.push(item);
    itemsByInvoice.set(item.invoiceId, items);
  }
  return result.rows.map(row => ({
    ...row,
    date: row.date instanceof Date ? row.date.toISOString().slice(0, 10) : row.date,
    total: numeric(row.total),
    items: itemsByInvoice.get(row.id) || []
  }));
}

async function invoiceById(id) {
  const invoiceId = Number(id);
  if (!Number.isSafeInteger(invoiceId) || invoiceId < 1) {
    throw Object.assign(new Error('Mã hóa đơn không hợp lệ'), { status: 400 });
  }

  const result = await db.execute(
    `SELECT h.MaHD AS "id", h.NgayLap AS "date", h.MaCN AS "branchId",
            h.MaKH AS "customerId", h.MaNV AS "employeeId",
            h.PhuongThucTT AS "paymentMethod", h.TrangThai AS "status",
            h.TongTien AS "total"
       FROM CAFE.HOADON h
      WHERE h.MaHD = :id`,
    { id: invoiceId }
  );
  if (!result.rows.length) {
    throw Object.assign(new Error('Không tìm thấy hóa đơn'), { status: 404 });
  }

  const detailResult = await db.execute(
    `SELECT c.MaHD AS "invoiceId", c.MaSP AS "productId",
            s.TenSP AS "productName", c.SoLuong AS "quantity",
            c.DonGia AS "unitPrice", c.ThanhTien AS "total"
       FROM CAFE.CHITIETHOADON c
       JOIN CAFE.SANPHAM s ON s.MaSP = c.MaSP
      WHERE c.MaHD = :id
      ORDER BY c.MaSP`,
    { id: invoiceId }
  );
  const invoice = result.rows[0];
  return {
    ...invoice,
    date: invoice.date instanceof Date ? invoice.date.toISOString().slice(0, 10) : invoice.date,
    total: numeric(invoice.total),
    items: detailResult.rows.map(item => ({
      ...item,
      quantity: numeric(item.quantity),
      unitPrice: numeric(item.unitPrice),
      total: numeric(item.total)
    }))
  };
}

async function ingredients() {
  const result = await db.execute(
    `SELECT MaNL AS "id", TenNL AS "name", DonVi AS "unit",
            SoLuongTon AS "quantity", MucCanhBao AS "reorderLevel"
       FROM CAFE.NGUYENLIEU
      ORDER BY MaNL`
  );
  return result.rows.map(row => ({
    ...row,
    quantity: numeric(row.quantity),
    reorderLevel: numeric(row.reorderLevel)
  }));
}

async function recipes() {
  const result = await db.execute(
    `SELECT c.MaSP AS "productId", s.TenSP AS "productName",
            c.MaNL AS "ingredientId", n.TenNL AS "ingredientName",
            c.DinhMuc AS "quantity", n.DonVi AS "unit"
       FROM CAFE.CONGTHUC c
       JOIN CAFE.SANPHAM s ON s.MaSP = c.MaSP
       JOIN CAFE.NGUYENLIEU n ON n.MaNL = c.MaNL
      ORDER BY c.MaSP, c.MaNL`
  );
  const recipesByProduct = new Map();
  for (const row of result.rows) {
    const list = recipesByProduct.get(row.productId) || [];
    list.push({
      ingredientId: row.ingredientId,
      ingredientName: row.ingredientName,
      quantity: numeric(row.quantity),
      unit: row.unit
    });
    recipesByProduct.set(row.productId, list);
  }
  return [...recipesByProduct].map(([productId, items]) => ({
    id: `RC-${productId}`,
    productId,
    productName: items.length ? result.rows.find(r => r.productId === productId).productName : '',
    yield: '1 ly',
    items
  }));
}

async function recipeById(value) {
  const match = /^RC-(\d+)$/.exec(String(value)) || /^(\d+)$/.exec(String(value));
  if (!match) {
    throw Object.assign(new Error('Mã công thức không hợp lệ'), { status: 400 });
  }
  const productId = numericId(match[1], 'công thức');
  const result = await db.execute(
    `SELECT c.MaSP AS "productId", s.TenSP AS "productName",
            c.MaNL AS "ingredientId", n.TenNL AS "ingredientName",
            c.DinhMuc AS "quantity", n.DonVi AS "unit"
       FROM CAFE.CONGTHUC c
       JOIN CAFE.SANPHAM s ON s.MaSP = c.MaSP
       JOIN CAFE.NGUYENLIEU n ON n.MaNL = c.MaNL
      WHERE c.MaSP = :id
      ORDER BY c.MaNL`,
    { id: productId }
  );
  if (!result.rows.length) {
    throw Object.assign(new Error('Không tìm thấy công thức'), { status: 404 });
  }
  return {
    id: `RC-${productId}`,
    productId,
    productName: result.rows[0].productName,
    yield: '1 ly',
    items: result.rows.map(row => ({
      ingredientId: row.ingredientId,
      ingredientName: row.ingredientName,
      quantity: numeric(row.quantity),
      unit: row.unit
    }))
  };
}

async function dashboard(from, to) {
  const where = [];
  const binds = {};
  if (from) {
    where.push('h.NgayLap >= TO_DATE(:dateFrom, \'YYYY-MM-DD\')');
    binds.dateFrom = from;
  }
  if (to) {
    where.push('h.NgayLap < TO_DATE(:toDate, \'YYYY-MM-DD\') + 1');
    binds.toDate = to;
  }
  const paidFilter = `h.TrangThai = 'Đã thanh toán'`;
  const whereSql = [...where, paidFilter].length
    ? `WHERE ${[...where, paidFilter].join(' AND ')}`
    : '';

  const summary = await db.execute(
    `SELECT COUNT(*) AS "invoiceCount",
            COALESCE(SUM(h.TongTien), 0) AS "revenue"
       FROM CAFE.HOADON h ${whereSql}`, binds);
  const productsSold = await db.execute(
    `SELECT COALESCE(SUM(c.SoLuong), 0) AS "productsSold"
       FROM CAFE.CHITIETHOADON c
       JOIN CAFE.HOADON h ON h.MaHD = c.MaHD
       ${whereSql}`, binds);
  const customerCount = await db.execute(
    `SELECT COUNT(DISTINCT h.MaKH) AS "customerCount"
       FROM CAFE.HOADON h ${whereSql}`, binds);
  const byDay = await db.execute(
    `SELECT TO_CHAR(h.NgayLap, 'YYYY-MM-DD') AS "date",
            SUM(h.TongTien) AS "value"
       FROM CAFE.HOADON h ${whereSql}
      GROUP BY TO_CHAR(h.NgayLap, 'YYYY-MM-DD')
      ORDER BY "date"`, binds);
  const byBranch = await db.execute(
    `SELECT b.MaCN AS "branchId", b.TenCN AS "name", SUM(h.TongTien) AS "value"
       FROM CAFE.HOADON h
       JOIN CAFE.CHINHANH b ON b.MaCN = h.MaCN
       ${whereSql}
      GROUP BY b.MaCN, b.TenCN
      ORDER BY "value" DESC`, binds);

  let previous = null;
  if (from && to) {
    const start = new Date(`${from}T00:00:00Z`);
    const end = new Date(`${to}T00:00:00Z`);
    const inclusiveDays = Math.floor((end - start) / 86400000) + 1;
    const previousEnd = new Date(start);
    previousEnd.setUTCDate(previousEnd.getUTCDate() - 1);
    const previousStart = new Date(previousEnd);
    previousStart.setUTCDate(previousStart.getUTCDate() - inclusiveDays + 1);
    const previousFrom = previousStart.toISOString().slice(0, 10);
    const previousTo = previousEnd.toISOString().slice(0, 10);
    const previousResult = await db.execute(
      `SELECT COUNT(*) AS "invoiceCount",
              COALESCE(SUM(h.TongTien), 0) AS "revenue",
              COALESCE(COUNT(DISTINCT h.MaKH), 0) AS "customerCount"
         FROM CAFE.HOADON h
        WHERE h.NgayLap >= TO_DATE(:previousFrom, 'YYYY-MM-DD')
          AND h.NgayLap < TO_DATE(:previousTo, 'YYYY-MM-DD') + 1
          AND h.TrangThai = 'Đã thanh toán'`,
      { previousFrom, previousTo }
    );
    previous = previousResult.rows[0];
  }

  const percentageChange = (current, old) => {
    const oldValue = numeric(old);
    const currentValue = numeric(current);
    if (!oldValue) return null;
    return Math.round(((currentValue - oldValue) / oldValue) * 1000) / 10;
  };
  const growth = previous ? {
    revenue: percentageChange(summary.rows[0].revenue, previous.revenue),
    invoiceCount: percentageChange(summary.rows[0].invoiceCount, previous.invoiceCount),
    customerCount: percentageChange(customerCount.rows[0].customerCount, previous.customerCount)
  } : null;

  return {
    revenue: numeric(summary.rows[0].revenue),
    invoiceCount: numeric(summary.rows[0].invoiceCount),
    productsSold: numeric(productsSold.rows[0].productsSold),
    customerCount: numeric(customerCount.rows[0].customerCount),
    growth,
    byDay: byDay.rows.map(row => ({ date: row.date, value: numeric(row.value) })),
    byBranch: byBranch.rows.map(row => ({ branchId: row.branchId, name: row.name, value: numeric(row.value) }))
  };
}

async function reports(type) {
  let result;

  if (type === 'branch-revenue') {
    result = await db.execute(
      `WITH dt AS (
         SELECT TO_CHAR(h.NgayLap, 'YYYY-MM') AS "month",
                c.TenCN AS "name",
                SUM(h.TongTien) AS "value"
           FROM CAFE.HOADON h
           JOIN CAFE.CHINHANH c ON c.MaCN = h.MaCN
          WHERE h.TrangThai = 'Đã thanh toán'
          GROUP BY TO_CHAR(h.NgayLap, 'YYYY-MM'), c.TenCN
       )
       SELECT "month", "name", "value",
              RANK() OVER (PARTITION BY "month" ORDER BY "value" DESC) AS "rank"
         FROM dt
        ORDER BY "month", "rank", "name"`
    );
  } else if (type === 'product-sales') {
    result = await db.execute(
      `WITH sp AS (
         SELECT c.TenCN AS "branch", s.TenSP AS "name",
                SUM(ct.SoLuong) AS "quantity", SUM(ct.ThanhTien) AS "value"
           FROM CAFE.CHITIETHOADON ct
           JOIN CAFE.HOADON h ON h.MaHD = ct.MaHD
           JOIN CAFE.CHINHANH c ON c.MaCN = h.MaCN
           JOIN CAFE.SANPHAM s ON s.MaSP = ct.MaSP
          WHERE h.TrangThai = 'Đã thanh toán'
          GROUP BY c.TenCN, s.TenSP
       ), xh AS (
         SELECT sp.*, RANK() OVER (PARTITION BY "branch" ORDER BY "quantity" DESC, "value" DESC) AS "rank"
           FROM sp
       )
       SELECT "branch", "rank", "name", "quantity", "value"
         FROM xh
        WHERE "rank" <= 3
        ORDER BY "branch", "rank", "name"`
    );
  } else if (type === 'employee-performance') {
    result = await db.execute(
      `SELECT n.HoTen AS "name", c.TenCN AS "branch",
              COUNT(*) AS "invoiceCount", SUM(h.TongTien) AS "value",
              RANK() OVER (ORDER BY SUM(h.TongTien) DESC) AS "rank",
              NTILE(4) OVER (ORDER BY SUM(h.TongTien) DESC) AS "quartile"
         FROM CAFE.HOADON h
         JOIN CAFE.NHANVIEN n ON n.MaNV = h.MaNV
         JOIN CAFE.CHINHANH c ON c.MaCN = n.MaCN
        WHERE h.TrangThai = 'Đã thanh toán'
        GROUP BY n.HoTen, c.TenCN
        ORDER BY "rank"`
    );
  } else if (type === 'revenue-period') {
    result = await db.execute(
      `WITH th AS (
         SELECT TO_CHAR(NgayLap, 'YYYY-MM') AS "month",
                SUM(TongTien) AS "value"
           FROM CAFE.HOADON
          WHERE TrangThai = 'Đã thanh toán'
          GROUP BY TO_CHAR(NgayLap, 'YYYY-MM')
       )
       SELECT "month", "value",
              LAG("value") OVER (ORDER BY "month") AS "previousValue",
              ROUND(("value" - LAG("value") OVER (ORDER BY "month"))
                    / NULLIF(LAG("value") OVER (ORDER BY "month"), 0) * 100, 2) AS "growth"
         FROM th
        ORDER BY "month"`
    );
  } else if (type === 'category-analysis') {
    result = await db.execute(
      `WITH hd AS (
         SELECT MaHD, MaCN, TO_CHAR(NgayLap, 'YYYY-MM') AS "month", TongTien AS "value"
           FROM CAFE.HOADON
          WHERE TrangThai = 'Đã thanh toán'
       )
       SELECT "month",
              COUNT(*) AS "invoiceCount",
              SUM("value") AS "value"
         FROM hd
        GROUP BY "month"
        ORDER BY "month"`
    );
  } else if (type === 'customer-analysis') {
    result = await db.execute(
      `WITH th AS (
         SELECT TO_CHAR(NgayLap, 'YYYY-MM') AS "month",
                SUM(TongTien) AS "value"
           FROM CAFE.HOADON
          WHERE TrangThai = 'Đã thanh toán'
            AND EXTRACT(YEAR FROM NgayLap) = 2025
          GROUP BY TO_CHAR(NgayLap, 'YYYY-MM')
       )
       SELECT "month", "value",
              SUM("value") OVER (ORDER BY "month" ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS "cumulative",
              ROUND(AVG("value") OVER (ORDER BY "month" ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 0) AS "movingAverage"
         FROM th
        ORDER BY "month"`
    );
  } else {
    throw Object.assign(new Error('Loại báo cáo không hợp lệ'), { status: 400 });
  }

  return result.rows.map(row => Object.fromEntries(
    Object.entries(row).map(([key, value]) => {
      if (typeof value === 'bigint') return [key, Number(value)];
      if (typeof value === 'string' && value.trim() !== '' && /^-?\d+(?:\.\d+)?$/.test(value.trim())) {
        return [key, numeric(value)];
      }
      return [key, value];
    })
  ));
}

async function systemUsers() {
  const result = await db.execute(
    `SELECT username AS "username", created AS "created"
       FROM ALL_USERS
      WHERE username LIKE 'CAFE%'
      ORDER BY username`
  );
  return result.rows.map(row => ({
    id: row.username,
    name: row.username,
    username: row.username,
    role: row.username === 'CAFE_THUNGAN1'
      ? 'Thu ngân'
      : row.username === 'CAFE_QUANLY1'
        ? 'Quản lý'
        : row.username === 'CAFE_BANQL1'
          ? 'Ban quản lý'
          : 'Tài khoản Oracle CAFE',
    status: 'Không thể xác minh trạng thái bởi CAFE',
    created: row.created instanceof Date ? row.created.toISOString().slice(0, 10) : row.created
  }));
}

async function cancelInvoice(id) {
  await db.transaction(async connection => {
    const result = await connection.execute(
      `SELECT TrangThai AS "status"
         FROM CAFE.HOADON
        WHERE MaHD = :id`,
      { id: Number(id) },
      { outFormat: require('oracledb').OUT_FORMAT_OBJECT }
    );
    if (!result.rows.length) throw Object.assign(new Error('Không tìm thấy hóa đơn'), { status: 404 });
    if (result.rows[0].status === 'Đã hủy') throw Object.assign(new Error('Hóa đơn đã ở trạng thái đã hủy'), { status: 400 });
    await connection.execute(
      `UPDATE CAFE.HOADON SET TrangThai = 'Đã hủy' WHERE MaHD = :id`,
      { id: Number(id) }
    );
  });
  return invoices();
}

async function saveProduct(item) {
  await db.transaction(async connection => {
    const oracledb = require('oracledb');
    const category = await connection.execute(
      `SELECT MaLoai AS "id" FROM CAFE.LOAISP WHERE TenLoai = :category`,
      { category: item.category },
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    let categoryId;
    if (category.rows.length) categoryId = category.rows[0].id;
    else throw Object.assign(new Error('Danh mục sản phẩm không tồn tại'), { status: 400 });
    if (item.id) {
      await connection.execute(
        `UPDATE CAFE.SANPHAM SET TenSP=:name, MaLoai=:categoryId, GiaBan=:price, TrangThai=:status WHERE MaSP=:id`,
        { name: item.name, categoryId, price: Number(item.price), status: item.status, id: Number(item.id) }
      );
    } else {
      await connection.execute(
        `INSERT INTO CAFE.SANPHAM (TenSP, MaLoai, GiaBan, TrangThai) VALUES (:name, :categoryId, :price, :status)`,
        { name: item.name, categoryId, price: Number(item.price), status: item.status }
      );
    }
  });
  return products();
}

async function deleteProduct(id) {
  await db.transaction(async connection => {
    await connection.execute(`DELETE FROM CAFE.SANPHAM WHERE MaSP = :id`, { id: Number(id) });
  });
  return products();
}

async function saveIngredient(item) {
  await db.transaction(async connection => {
    if (item.id) {
      await connection.execute(
        `UPDATE CAFE.NGUYENLIEU SET TenNL=:name, DonVi=:unit, SoLuongTon=:quantity, MucCanhBao=:reorderLevel WHERE MaNL=:id`,
        { name: item.name, unit: item.unit, quantity: Number(item.quantity), reorderLevel: Number(item.reorderLevel), id: Number(item.id) }
      );
    } else {
      await connection.execute(
        `INSERT INTO CAFE.NGUYENLIEU (TenNL, DonVi, SoLuongTon, MucCanhBao) VALUES (:name, :unit, :quantity, :reorderLevel)`,
        { name: item.name, unit: item.unit, quantity: Number(item.quantity), reorderLevel: Number(item.reorderLevel) }
      );
    }
  });
  return ingredients();
}

async function deleteIngredient(id) {
  await db.transaction(async connection => {
    await connection.execute(`DELETE FROM CAFE.NGUYENLIEU WHERE MaNL = :id`, { id: Number(id) });
  });
  return ingredients();
}

module.exports = {
  branches, branchById, products, productById, employees, employeeById, customers, customerById,
  invoices, invoiceById, ingredients, recipes, recipeById, dashboard, reports,
  systemUsers, cancelInvoice, saveProduct, deleteProduct, saveIngredient, deleteIngredient
};
