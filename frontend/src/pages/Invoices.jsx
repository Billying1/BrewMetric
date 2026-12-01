import { useEffect, useState } from 'react'
import { useParams,Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader,SearchBar,StatusBadge,DataTable,Pagination,BackLink } from '../components/UI'
import { formatVND } from '../utils/format'
import { invoiceTotal } from '../data/mockData'
import { api } from '../services/api'

export function Invoices(){
 const {invoices,branches,customers}=useApp(),[search,setSearch]=useState(''),[status,setStatus]=useState('All'),[method,setMethod]=useState('All'),[page,setPage]=useState(1)
 const filtered=invoices.filter(i=>(status==='All'||i.status===status)&&(method==='All'||i.paymentMethod===method)&&`${i.id} ${customers.find(c=>c.id===i.customerId)?.name||''} ${branches.find(b=>b.id===i.branchId)?.name||''}`.toLowerCase().includes(search.toLowerCase()))
 const cols=[{key:'id',label:'Mã hóa đơn',render:r=><Link className="row-link" to={`/invoices/${r.id}`}>{r.id}</Link>},{key:'date',label:'Ngày',render:r=>r.date?.split('-').reverse().join('/')},{key:'branch',label:'Chi nhánh',render:r=><Link className="row-link" to={`/branches/${r.branchId}`}>{branches.find(b=>b.id===r.branchId)?.name}</Link>},{key:'customer',label:'Khách hàng',render:r=>customers.find(c=>c.id===r.customerId)?.name},{key:'total',label:'Tổng tiền',render:r=>formatVND(invoiceTotal(r))},{key:'paymentMethod',label:'Thanh toán'},{key:'status',label:'Trạng thái',render:r=><StatusBadge status={r.status}/>},{key:'actions',label:'',render:r=><Link className="table-action" to={`/invoices/${r.id}`}><Eye size={15}/></Link>}]
 return <div className="page"><PageHeader title="Hóa đơn" subtitle="Quản lý hóa đơn và giao dịch"/><div className="card"><div style={{padding:14}}><div className="toolbar"><SearchBar value={search} onChange={setSearch} placeholder="Tìm hóa đơn, khách hàng, chi nhánh..."/><select className="filter-select" value={status} onChange={e=>setStatus(e.target.value)}><option value="All">Tất cả trạng thái</option><option value="Đã thanh toán">Đã thanh toán</option><option value="Chờ thanh toán">Chờ thanh toán</option><option value="Đã hủy">Đã hủy</option></select><select className="filter-select" value={method} onChange={e=>setMethod(e.target.value)}><option value="All">Tất cả thanh toán</option><option>Tiền mặt</option><option>Thẻ</option><option>Ví điện tử</option></select></div></div><DataTable columns={cols} rows={filtered.slice((page-1)*7,page*7)} empty="Không tìm thấy hóa đơn"/><Pagination page={page} pages={Math.ceil(filtered.length/7)} onPage={setPage}/></div></div>
}
export function InvoiceDetail(){
 const {id}=useParams(),{branches,customers,cancelInvoice}=useApp()
 const [invoice,setInvoice]=useState(null),[loading,setLoading]=useState(true),[loadError,setLoadError]=useState('')
 const [cancelError,setCancelError]=useState('')
 useEffect(()=>{
  let active=true
  api.invoice(id).then(data=>{if(active)setInvoice(data)}).catch(error=>{if(active)setLoadError(error.message)}).finally(()=>{if(active)setLoading(false)})
  return ()=>{active=false}
 },[id])
 if(loading)return <div className="page"><BackLink to="/invoices"/>Đang tải hóa đơn...</div>
 if(loadError)return <div className="page"><BackLink to="/invoices"/><div className="mode-banner mode-error">{loadError}</div></div>
 if(!invoice)return <div className="page"><BackLink to="/invoices"/>Không tìm thấy hóa đơn</div>
 const branch=branches.find(b=>b.id===invoice.branchId),customer=customers.find(c=>c.id===invoice.customerId)
 const cancel=async()=>{setCancelError('');try{await cancelInvoice(invoice.id);setInvoice(await api.invoice(invoice.id))}catch(e){setCancelError(e.message)}}
 return <div className="page"><PageHeader title={`Hóa đơn ${invoice.id}`} subtitle={invoice.date?.split('-').reverse().join('/')} actions={<><button className="btn btn-danger" disabled={invoice.status==='Đã hủy'} onClick={cancel}>Hủy hóa đơn</button><BackLink to="/invoices"/></>}/>{cancelError&&<div className="mode-banner mode-error">{cancelError}</div>}<div className="detail-grid"><div className="card"><div style={{padding:18}}><div className="card-title">Chi tiết sản phẩm</div></div><DataTable columns={[{key:'productName',label:'Sản phẩm'},{key:'quantity',label:'Số lượng'},{key:'unitPrice',label:'Đơn giá',render:r=>formatVND(r.unitPrice)},{key:'total',label:'Thành tiền',render:r=>formatVND(r.total)}]} rows={invoice.items}/><div style={{padding:18,display:'flex',justifyContent:'flex-end',gap:25}}><strong>Tổng cộng</strong><strong style={{color:'#b56b35',fontSize:18}}>{formatVND(invoiceTotal(invoice))}</strong></div></div><div className="card" style={{padding:20}}><div style={{marginBottom:16}}><div className="info-label">Chi nhánh</div><Link className="row-link" to={`/branches/${branch?.id}`}>{branch?.name}</Link></div><div style={{marginBottom:16}}><div className="info-label">Khách hàng</div><div className="info-value">{customer?.name}</div></div><div style={{marginBottom:16}}><div className="info-label">Thanh toán</div><div className="info-value">{invoice.paymentMethod}</div></div><div><div className="info-label">Trạng thái</div><StatusBadge status={invoice.status}/></div></div></div></div>
}
