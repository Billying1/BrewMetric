import { useState } from 'react'
import { useParams,Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader,SearchBar,StatusBadge,DataTable,BackLink } from '../components/UI'
import { formatVND } from '../utils/format'
import { api } from '../services/api'
import { useEntityDetail } from '../hooks/useEntityDetail'
import { DetailState } from '../components/UI'

export function Customers(){
 const {customers}=useApp(),[search,setSearch]=useState('')
 const filtered=customers.filter(c=>`${c.name} ${c.phone||''}`.toLowerCase().includes(search.toLowerCase()))
 const cols=[{key:'id',label:'Mã'},{key:'name',label:'Họ tên',render:r=><Link className="row-link" to={`/customers/${r.id}`}>{r.name}</Link>},{key:'phone',label:'Điện thoại'},{key:'membership',label:'Thành viên',render:r=><StatusBadge status={r.membership}/>},{key:'actions',label:'',render:r=><Link className="table-action" to={`/customers/${r.id}`}><Eye size={15}/></Link>}]
 return <div className="page"><PageHeader title="Khách hàng" subtitle="Quản lý khách hàng và thành viên"/><div className="card"><div style={{padding:14}}><SearchBar value={search} onChange={setSearch} placeholder="Tìm khách hàng..."/></div><DataTable columns={cols} rows={filtered}/></div></div>
}
export function CustomerDetail(){
 const {id}=useParams(),detail=useEntityDetail(api.customer,id)
 if(detail.status!=='success')return <DetailState status={detail.status} error={detail.error} to="/customers"/>
 const customer=detail.data,history=customer.invoices
 return <div className="page"><PageHeader title={customer.name} subtitle={`Khách hàng ${customer.id}`} actions={<BackLink to="/customers"/>}/><div className="detail-grid"><div className="card"><div style={{padding:18}}><div className="card-title">Lịch sử mua hàng</div></div><DataTable columns={[{key:'id',label:'Hóa đơn',render:r=><Link className="row-link" to={`/invoices/${r.id}`}>{r.id}</Link>},{key:'date',label:'Ngày'},{key:'total',label:'Tổng tiền',render:r=>formatVND(r.total)},{key:'status',label:'Trạng thái',render:r=><StatusBadge status={r.status}/>}]} rows={history} empty="Chưa có giao dịch"/></div><div className="card" style={{padding:20}}><div style={{marginBottom:16}}><div className="info-label">Điện thoại</div><div className="info-value">{customer.phone}</div></div><div style={{marginBottom:16}}><div className="info-label">Thành viên</div><StatusBadge status={customer.membership}/></div></div></div></div>
}
