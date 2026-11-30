import { useEffect,useState } from 'react'
import { useApp } from '../context/AppContext'
import { PageHeader,StatusBadge,DataTable } from '../components/UI'
import { api } from '../services/api'

export function Admin(){
 const {dbStatus}=useApp(),[tab,setTab]=useState('Users'),[users,setUsers]=useState([]),[error,setError]=useState('')
 useEffect(()=>{
  let active=true
  api.systemUsers().then(data=>{if(active)setUsers(data)}).catch(e=>{if(active)setError(e.message)})
  return ()=>{active=false}
 },[])
 return <div className="page"><PageHeader title="Quản trị hệ thống" subtitle="Người dùng và vai trò Oracle chỉ đọc"/><div className="mode-banner">Chế độ dữ liệu Oracle: {dbStatus==='live'?'đã kết nối.':'chưa xác minh kết nối.'}</div><div className="card"><div className="tabs"><button className={`tab ${tab==='Users'?'active':''}`} onClick={()=>setTab('Users')}>Người dùng</button><button className={`tab ${tab==='Roles'?'active':''}`} onClick={()=>setTab('Roles')}>Vai trò & quyền</button><button className={`tab ${tab==='Settings'?'active':''}`} onClick={()=>setTab('Settings')}>Cài đặt</button></div>
 {error&&<div className="empty">Không thể đọc danh sách tài khoản Oracle: {error}</div>}
 {tab==='Users'&&<DataTable columns={[{key:'username',label:'Tên đăng nhập Oracle'},{key:'role',label:'Vai trò'},{key:'created',label:'Ngày tạo'},{key:'status',label:'Thông tin' }]} rows={users} empty="Không có tài khoản CAFE được phép hiển thị"/>}
 {tab==='Roles'&&<DataTable columns={[{key:'role',label:'Vai trò Oracle'},{key:'scope',label:'Quyền truy cập'}]} rows={[{id:'1',role:'ROLE_CAFE_THUNGAN',scope:'Lập và hủy hóa đơn theo quyền'},{id:'2',role:'ROLE_CAFE_QUANLY',scope:'Danh mục, kho, khách hàng và báo cáo'},{id:'3',role:'ROLE_CAFE_BANQL',scope:'Chỉ đọc báo cáo'}]} />}
 {tab==='Settings'&&<div className="detail-info"><div><div className="info-label">Tên hệ thống</div><div className="info-value">BrewMetrics</div></div><div><div className="info-label">Đơn vị tiền tệ</div><div className="info-value">Việt Nam Đồng (VND)</div></div><div><div className="info-label">Múi giờ</div><div className="info-value">GMT+7</div></div><div><div className="info-label">Chế độ dữ liệu</div><StatusBadge status="Dữ liệu Oracle"/></div></div>}
 </div></div>
}
