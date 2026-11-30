export const branches = [
  { id:'BR-001', name:'BrewMetrics Nguyễn Huệ', address:'72 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh', phone:'028 3822 1101', status:'Active', opening:'07:00', employees:12 },
  { id:'BR-002', name:'BrewMetrics Thảo Điền', address:'38 Xa lộ Hà Nội, Thảo Điền, TP. Thủ Đức', phone:'028 3744 2256', status:'Active', opening:'06:30', employees:9 },
  { id:'BR-003', name:'BrewMetrics Phú Mỹ Hưng', address:'12 Nguyễn Lương Bằng, Quận 7, TP. Hồ Chí Minh', phone:'028 5412 7788', status:'Active', opening:'07:00', employees:10 },
]

export const products = [
  { id:'PR-001', name:'Cà phê sữa đá', category:'Coffee', price:45000, status:'Active' },
  { id:'PR-002', name:'Bạc xỉu', category:'Coffee', price:55000, status:'Active' },
  { id:'PR-003', name:'Cold Brew cam', category:'Coffee', price:65000, status:'Active' },
  { id:'PR-004', name:'Matcha latte', category:'Tea', price:59000, status:'Active' },
  { id:'PR-005', name:'Trà đào cam sả', category:'Tea', price:55000, status:'Active' },
  { id:'PR-006', name:'Chocolate đá xay', category:'Other', price:69000, status:'Active' },
  { id:'PR-007', name:'Americano', category:'Coffee', price:39000, status:'Active' },
  { id:'PR-008', name:'Tiramisu', category:'Bakery', price:52000, status:'Active' },
]

export const customers = [
  { id:'CU-001', name:'Nguyễn Minh Anh', phone:'0908 123 456', email:'minhanh@gmail.com', membership:'Gold', visits:28, address:'Quận 1, TP.HCM' },
  { id:'CU-002', name:'Trần Gia Huy', phone:'0913 456 789', email:'huy.tran@gmail.com', membership:'Silver', visits:15, address:'Thủ Đức, TP.HCM' },
  { id:'CU-003', name:'Lê Thu Hà', phone:'0938 222 901', email:'thuha.le@gmail.com', membership:'Gold', visits:34, address:'Quận 7, TP.HCM' },
  { id:'CU-004', name:'Phạm Quốc Bảo', phone:'0977 654 321', email:'bao.pham@gmail.com', membership:'Bronze', visits:8, address:'Bình Thạnh, TP.HCM' },
  { id:'CU-005', name:'Võ Thanh Tâm', phone:'0902 345 678', email:'tam.vo@gmail.com', membership:'Silver', visits:19, address:'Gò Vấp, TP.HCM' },
]

export const ingredients = [
  { id:'IN-001', name:'Cà phê Arabica', quantity:42, unit:'kg', reorderLevel:10 },
  { id:'IN-002', name:'Sữa tươi', quantity:8, unit:'lít', reorderLevel:15 },
  { id:'IN-003', name:'Bột matcha', quantity:12, unit:'kg', reorderLevel:5 },
  { id:'IN-004', name:'Đào ngâm', quantity:6, unit:'kg', reorderLevel:8 },
  { id:'IN-005', name:'Trân châu', quantity:19, unit:'kg', reorderLevel:6 },
  { id:'IN-006', name:'Siro caramel', quantity:4, unit:'lít', reorderLevel:5 },
]

export const recipes = [
  { id:'RC-001', productId:'PR-001', productName:'Cà phê sữa đá', yield:'1 ly', items:[{ingredientId:'IN-001',ingredientName:'Cà phê Arabica',quantity:18,unit:'g'},{ingredientId:'IN-002',ingredientName:'Sữa tươi',quantity:40,unit:'ml'}] },
  { id:'RC-002', productId:'PR-002', productName:'Bạc xỉu', yield:'1 ly', items:[{ingredientId:'IN-001',ingredientName:'Cà phê Arabica',quantity:12,unit:'g'},{ingredientId:'IN-002',ingredientName:'Sữa tươi',quantity:100,unit:'ml'}] },
  { id:'RC-003', productId:'PR-004', productName:'Matcha latte', yield:'1 ly', items:[{ingredientId:'IN-003',ingredientName:'Bột matcha',quantity:20,unit:'g'},{ingredientId:'IN-002',ingredientName:'Sữa tươi',quantity:180,unit:'ml'}] },
  { id:'RC-004', productId:'PR-005', productName:'Trà đào cam sả', yield:'1 ly', items:[{ingredientId:'IN-004',ingredientName:'Đào ngâm',quantity:80,unit:'g'}] },
]

export const employees = [
  { id:'EM-001', name:'Nguyễn Thái Sơn', branchId:'BR-001', position:'Quản lý cửa hàng', phone:'0901 111 222', status:'Active' },
  { id:'EM-002', name:'Đặng Mỹ Linh', branchId:'BR-001', position:'Barista', phone:'0902 333 444', status:'Active' },
  { id:'EM-003', name:'Trần Văn Khoa', branchId:'BR-002', position:'Quản lý cửa hàng', phone:'0903 555 666', status:'Active' },
  { id:'EM-004', name:'Phạm Bảo Trâm', branchId:'BR-002', position:'Thu ngân', phone:'0904 777 888', status:'Active' },
  { id:'EM-005', name:'Hoàng Đức Long', branchId:'BR-003', position:'Quản lý cửa hàng', phone:'0905 999 000', status:'Active' },
]

const makeItems = (entries) => entries.map(([productId, quantity]) => {
  const product = products.find(p => p.id === productId)
  return { productId, productName:product.name, quantity, unitPrice:product.price, total:quantity*product.price }
})

export const invoices = [
  { id:'HD-2026001', date:'2026-11-18', branchId:'BR-001', customerId:'CU-001', paymentMethod:'Thẻ', status:'Paid', items:makeItems([['PR-001',2],['PR-005',1]]) },
  { id:'HD-2026002', date:'2026-11-18', branchId:'BR-002', customerId:'CU-002', paymentMethod:'Tiền mặt', status:'Paid', items:makeItems([['PR-002',1],['PR-008',1]]) },
  { id:'HD-2026003', date:'2026-11-19', branchId:'BR-003', customerId:'CU-003', paymentMethod:'Ví điện tử', status:'Paid', items:makeItems([['PR-004',2],['PR-006',1]]) },
  { id:'HD-2026004', date:'2026-11-19', branchId:'BR-001', customerId:'CU-004', paymentMethod:'Thẻ', status:'Pending', items:makeItems([['PR-003',1],['PR-001',1]]) },
  { id:'HD-2026005', date:'2026-11-20', branchId:'BR-002', customerId:'CU-005', paymentMethod:'Ví điện tử', status:'Paid', items:makeItems([['PR-007',2],['PR-005',1]]) },
  { id:'HD-2026006', date:'2026-11-20', branchId:'BR-003', customerId:'CU-001', paymentMethod:'Tiền mặt', status:'Paid', items:makeItems([['PR-001',3],['PR-008',1]]) },
]
export const invoiceTotal = invoice => invoice.items.reduce((sum,item)=>sum+item.total,0)

export const inventory = [
  { id:'IV-001', branchId:'BR-001', ingredientId:'IN-001', quantity:18, unit:'kg' },
  { id:'IV-002', branchId:'BR-001', ingredientId:'IN-002', quantity:7, unit:'lít' },
  { id:'IV-003', branchId:'BR-002', ingredientId:'IN-001', quantity:14, unit:'kg' },
  { id:'IV-004', branchId:'BR-002', ingredientId:'IN-004', quantity:5, unit:'kg' },
  { id:'IV-005', branchId:'BR-003', ingredientId:'IN-003', quantity:9, unit:'kg' },
  { id:'IV-006', branchId:'BR-003', ingredientId:'IN-006', quantity:3, unit:'lít' },
]

export const inventoryTransactions = [
  { id:'TX-001', date:'2026-11-20', branchId:'BR-001', ingredientId:'IN-001', type:'Nhập kho', quantity:10, unit:'kg' },
  { id:'TX-002', date:'2026-11-19', branchId:'BR-002', ingredientId:'IN-004', type:'Xuất kho', quantity:3, unit:'kg' },
  { id:'TX-003', date:'2026-11-19', branchId:'BR-003', ingredientId:'IN-006', type:'Kiểm kê', quantity:-1, unit:'lít' },
]
