import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, ReceiptText, Coffee, Wheat, ClipboardList, Package, Store, Users, UserRound, ChartNoAxesCombined, Settings, Search, Bell, LogOut, Menu, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

const navItems = [
  ['Tổng quan','/dashboard',LayoutDashboard], ['Hóa đơn','/invoices',ReceiptText], ['Sản phẩm','/products',Coffee],
  ['Nguyên liệu','/ingredients',Wheat], ['Công thức','/recipes',ClipboardList], ['Tồn kho','/inventory',Package],
  ['Chi nhánh','/branches',Store], ['Nhân viên','/employees',Users], ['Khách hàng','/customers',UserRound],
  ['Báo cáo','/reports',ChartNoAxesCombined], ['Quản trị hệ thống','/admin',Settings],
]
const titles = {'/dashboard':'Tổng quan','/invoices':'Hóa đơn','/products':'Sản phẩm','/ingredients':'Nguyên liệu','/recipes':'Công thức','/inventory':'Tồn kho','/branches':'Chi nhánh','/employees':'Nhân viên','/customers':'Khách hàng','/reports':'Báo cáo','/admin':'Quản trị hệ thống'}

export function MainLayout() {
  const [open,setOpen] = useState(false)
  const { logout: logoutUser, demoMode, loading, error, dbStatus } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const title = Object.keys(titles).find(key => location.pathname === key || location.pathname.startsWith(key + '/')) || 'BrewMetrics'
  const logout = () => { logoutUser().finally(() => navigate('/login')) }
  return (
    <div className="app-shell">
      {open && <div className="mobile-overlay" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open?'open':''}`}>
        <div className="brand"><div className="brand-mark">B</div><div><div className="brand-name">BrewMetrics</div><div className="brand-sub">QUẢN LÝ CHUỖI CÀ PHÊ</div></div><button className="icon-button" style={{marginLeft:'auto',display:'none'}} onClick={()=>setOpen(false)}><X size={17}/></button></div>
        <nav className="nav">
          {navItems.map(([label,path,Icon]) => <NavLink key={path} to={path} onClick={()=>setOpen(false)} className={({isActive})=>`nav-link ${isActive?'active':''}`}><Icon size={18}/><span>{label}</span></NavLink>)}
        </nav>
        <div className="sidebar-foot"><button className="nav-link" style={{width:'100%',border:0,background:'transparent'}} onClick={logout}><LogOut size={18}/><span>Đăng xuất</span></button></div>
      </aside>
      <main className="main-shell">
        <header className="topbar">
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <button className="icon-button menu-button" onClick={()=>setOpen(true)}><Menu size={19}/></button>
            <div className="topbar-title">{titles[title]}</div>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" title="Tìm kiếm"><Search size={17}/></button>
            <button className="icon-button" title="Thông báo"><Bell size={17}/></button>
            <div className="profile"><div className="avatar">NS</div><div className="profile-text"><div className="profile-name">Nguyễn Sơn</div><div className="profile-role">Quản trị viên</div></div></div>
          </div>
        </header>
        {(loading || error || demoMode) && <div className={error ? 'mode-banner mode-error' : 'mode-banner'}>
          {loading ? 'Đang tải dữ liệu Oracle...' : error ? `Lỗi kết nối Oracle: ${error}` : 'Demo mode — đang sử dụng dữ liệu mô phỏng, không phải dữ liệu Oracle'}
          {!demoMode && dbStatus === 'live' && !error && ' Dữ liệu Oracle đang hoạt động'}
        </div>}
        <Outlet />
      </main>
    </div>
  )
}
