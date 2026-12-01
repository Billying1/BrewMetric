import { Search, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PageHeader({ title, subtitle, actions }) {
  return <div className="page-head"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{actions && <div className="page-actions">{actions}</div>}</div>
}
export function SearchBar({ value, onChange, placeholder }) {
  return <div className="search-box"><Search/><input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder || 'Tìm kiếm...'}/></div>
}
export function StatusBadge({ status }) {
  const cls = String(status).toLowerCase().replace(/\s/g,'')
  const labels = {
    active:'Hoạt động', inactive:'Ngừng hoạt động', low:'Sắp hết', instock:'Còn hàng',
    'đã thanh toán':'Đã thanh toán', 'chờ thanh toán':'Chờ thanh toán', 'đã hủy':'Đã hủy',
    gold:'Vàng', silver:'Bạc', bronze:'Đồng'
  }
  return <span className={`status status-${cls}`}>{labels[cls] || status}</span>
}
export function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null
  return <div className="pagination"><span>Trang {page} / {pages}</span><div className="page-buttons">
    <button className="page-button" disabled={page===1} onClick={()=>onPage(page-1)}><ChevronLeft size={15}/></button>
    {Array.from({length:pages},(_,i)=>i+1).map(n=><button key={n} className={`page-button ${n===page?'active':''}`} onClick={()=>onPage(n)}>{n}</button>)}
    <button className="page-button" disabled={page===pages} onClick={()=>onPage(page+1)}><ChevronRight size={15}/></button>
  </div></div>
}
export function DataTable({ columns, rows, empty }) {
  if (!rows.length) return <div className="empty">{empty || 'Không có dữ liệu'}</div>
  return <div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={row.id||i}>{columns.map(c=><td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>)}</tr>)}</tbody></table></div>
}
export function Modal({ open, title, children, onClose, footer }) {
  if (!open) return null
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal"><div className="modal-head"><span>{title}</span><button className="table-action" onClick={onClose}><X size={16}/></button></div>{children}{footer && <div className="modal-foot">{footer}</div>}</div></div>
}
export function ConfirmDialog({ open, title, message, onCancel, onConfirm }) {
  return <Modal open={open} title={title || 'Xác nhận xóa'} onClose={onCancel} footer={<><button className="btn" onClick={onCancel}>Hủy</button><button className="btn btn-danger" onClick={onConfirm}>Xóa</button></>}><div className="modal-body">{message}</div></Modal>
}
export function StatCard({ label, value, change, icon:Icon }) {
  return <div className="card stat-card"><div><div className="stat-label">{label}</div><div className="stat-value">{value}</div>{change && <div className="stat-change">{change}</div>}</div>{Icon&&<div className="stat-icon"><Icon size={19}/></div>}</div>
}
export function BackLink({ to, label }) {
  return <Link to={to} className="btn"><ChevronLeft size={16}/>{label || 'Quay lại'}</Link>
}
export function DetailState({ status, error, to }) {
  if (status === 'loading') return <div className="page"><BackLink to={to}/>Đang tải dữ liệu...</div>
  if (status === 'notFound') return <div className="page"><BackLink to={to}/>Không tìm thấy dữ liệu</div>
  if (status === 'error') return <div className="page"><BackLink to={to}/><div className="mode-banner mode-error">{error}</div></div>
  return null
}
