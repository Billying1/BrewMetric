import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Plus, Eye, Pencil } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader, SearchBar, StatusBadge, DataTable, Modal, ConfirmDialog, Pagination, BackLink, DetailState } from '../components/UI'
import { formatVND } from '../utils/format'
import { api } from '../services/api'
import { useEntityDetail } from '../hooks/useEntityDetail'

export function Branches() {
  const { branches,saveBranch,deleteBranch,dbStatus }=useApp(), [search,setSearch]=useState(''), [page,setPage]=useState(1), [modal,setModal]=useState(false), [edit,setEdit]=useState(null), [confirm,setConfirm]=useState(null)
  const filtered=branches.filter(b=>`${b.name} ${b.address}`.toLowerCase().includes(search.toLowerCase()))
  const open=e=>{setEdit(e||{id:'',name:'',address:'',region:'',status:'Active'});setModal(true)}
  const save=e=>{e.preventDefault(); if(!edit.name||!edit.address)return; saveBranch({...edit,id:edit.id||`BR-${String(branches.length+1).padStart(3,'0')}`});setModal(false)}
  const cols=[
    {key:'id',label:'Mã',render:r=><Link className="row-link" to={`/branches/${r.id}`}>{r.id}</Link>},
    {key:'name',label:'Tên chi nhánh',render:r=><Link className="row-link" to={`/branches/${r.id}`}>{r.name}</Link>},
    {key:'address',label:'Địa chỉ'}, {key:'region',label:'Khu vực'}, {key:'status',label:'Trạng thái',render:r=><StatusBadge status={r.status}/>},
    {key:'actions',label:'',render:r=><div className="table-actions"><Link className="table-action" to={`/branches/${r.id}`}><Eye size={15}/></Link>{dbStatus==='live'&&<button className="table-action" title="Chưa hỗ trợ ghi Oracle" disabled><Pencil size={15}/></button>}</div>}
  ]
  return <div className="page"><PageHeader title="Chi nhánh" subtitle="Quản lý danh sách cửa hàng" actions={dbStatus==='live'?<button className="btn" disabled title="Chưa hỗ trợ ghi Oracle"><Plus size={16}/> Thêm chi nhánh</button>:<button className="btn btn-primary" onClick={()=>open()}><Plus size={16}/> Thêm chi nhánh</button>}/>
    <div className="card"><div style={{padding:'14px'}}><div className="toolbar"><SearchBar value={search} onChange={setSearch} placeholder="Tìm theo tên hoặc địa chỉ..."/></div></div><DataTable columns={cols} rows={filtered.slice((page-1)*5,page*5)} empty="Không tìm thấy chi nhánh"/><Pagination page={page} pages={Math.ceil(filtered.length/5)} onPage={setPage}/></div>
    <Modal open={modal} title={edit?.id?'Chỉnh sửa chi nhánh':'Thêm chi nhánh'} onClose={()=>setModal(false)} footer={<><button className="btn" onClick={()=>setModal(false)}>Hủy</button><button className="btn btn-primary" onClick={save}>Lưu</button></>}><form className="modal-body" onSubmit={save}><div className="form-grid">
      <div className="form-group"><label className="form-label">Tên chi nhánh *</label><input className="form-input" value={edit?.name||''} onChange={e=>setEdit({...edit,name:e.target.value})}/></div>
      <div className="form-group full"><label className="form-label">Địa chỉ *</label><input className="form-input" value={edit?.address||''} onChange={e=>setEdit({...edit,address:e.target.value})}/></div>
      <div className="form-group"><label className="form-label">Khu vực</label><input className="form-input" value={edit?.region||''} onChange={e=>setEdit({...edit,region:e.target.value})}/></div>
      <div className="form-group"><label className="form-label">Trạng thái</label><select className="form-select" value={edit?.status||'Active'} onChange={e=>setEdit({...edit,status:e.target.value})}><option value="Active">Hoạt động</option><option value="Inactive">Ngừng hoạt động</option></select></div>
    </div></form></Modal>
    <ConfirmDialog open={!!confirm} message={`Bạn có chắc muốn xóa ${confirm?.name}?`} onCancel={()=>setConfirm(null)} onConfirm={()=>{deleteBranch(confirm.id);setConfirm(null)}}/>
  </div>
}

export function BranchDetail(){
 const {id}=useParams(), [tab,setTab]=useState('Overview')
 const detail=useEntityDetail(api.branch,id)
 if(detail.status!=='success')return <DetailState status={detail.status} error={detail.error} to="/branches"/>
 const branch=detail.data, related=branch.invoices
 return <div className="page"><PageHeader title={branch.name} subtitle={`Mã chi nhánh ${branch.id}`} actions={<BackLink to="/branches" label="Quay lại"/>}/><div className="card"><div className="tabs"><button className={`tab ${tab==='Overview'?'active':''}`} onClick={()=>setTab('Overview')}>Tổng quan</button><button className={`tab ${tab==='Invoices'?'active':''}`} onClick={()=>setTab('Invoices')}>Hóa đơn</button><button className={`tab ${tab==='Employees'?'active':''}`} onClick={()=>setTab('Employees')}>Nhân viên</button></div>
 {tab==='Overview'&&<div className="detail-info"><div><div className="info-label">Địa chỉ</div><div className="info-value">{branch.address}</div></div><div><div className="info-label">Khu vực</div><div className="info-value">{branch.region}</div></div><div><div className="info-label">Trạng thái</div><StatusBadge status={branch.status}/></div><div><div className="info-label">Doanh thu</div><div className="info-value">{formatVND(related.reduce((sum,invoice)=>sum+(invoice.total||0),0))}</div></div></div>}
 {tab==='Invoices'&&<DataTable columns={[{key:'id',label:'Mã',render:r=><Link className="row-link" to={`/invoices/${r.id}`}>{r.id}</Link>},{key:'date',label:'Ngày'},{key:'total',label:'Tổng tiền',render:r=>formatVND(r.total)},{key:'status',label:'Trạng thái',render:r=><StatusBadge status={r.status}/>}]} rows={related} empty="Chi nhánh chưa có hóa đơn"/>}
 {tab==='Employees'&&<DataTable columns={[{key:'id',label:'Mã'},{key:'name',label:'Họ tên',render:r=><Link className="row-link" to={`/employees/${r.id}`}>{r.name}</Link>},{key:'position',label:'Vị trí'}]} rows={branch.employees} empty="Chi nhánh chưa có nhân viên"/>}
 </div></div>
}
