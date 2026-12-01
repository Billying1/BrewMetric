import { useState } from 'react'
import { useParams,Link } from 'react-router-dom'
import { Plus,Pencil,Eye } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader,SearchBar,DataTable,Modal,ConfirmDialog,DetailState,BackLink } from '../components/UI'
import { api } from '../services/api'
import { useEntityDetail } from '../hooks/useEntityDetail'

export function Employees(){
 const {employees,branches,saveEmployee,deleteEmployee,dbStatus}=useApp(),[search,setSearch]=useState(''),[modal,setModal]=useState(false),[edit,setEdit]=useState(null),[confirm,setConfirm]=useState(null)
 const filtered=employees.filter(e=>`${e.name} ${e.position}`.toLowerCase().includes(search.toLowerCase()))
 const open=e=>{setEdit(e||{id:'',name:'',branchId:branches[0]?.id,position:''});setModal(true)}
 const save=e=>{e.preventDefault();if(!edit.name||!edit.position)return;saveEmployee({...edit,id:edit.id||`EM-${String(employees.length+1).padStart(3,'0')}`});setModal(false)}
 const cols=[{key:'id',label:'Mã'},{key:'name',label:'Họ tên',render:r=><Link className="row-link" to={`/employees/${r.id}`}>{r.name}</Link>},{key:'branch',label:'Chi nhánh',render:r=>branches.find(b=>b.id===r.branchId)?.name},{key:'position',label:'Chức vụ'},{key:'actions',label:'',render:r=><div className="table-actions"><Link className="table-action" to={`/employees/${r.id}`}><Eye size={15}/></Link>{dbStatus==='live'&&<button className="table-action" title="Chưa hỗ trợ ghi Oracle" disabled><Pencil size={15}/></button>}</div>}]
 return <div className="page"><PageHeader title="Nhân viên" subtitle="Quản lý nhân sự cửa hàng" actions={dbStatus==='live'?<button className="btn" disabled title="Chưa hỗ trợ ghi Oracle"><Plus size={16}/>Thêm nhân viên</button>:<button className="btn btn-primary" onClick={()=>open()}><Plus size={16}/>Thêm nhân viên</button>}/><div className="card"><div style={{padding:14}}><SearchBar value={search} onChange={setSearch} placeholder="Tìm nhân viên..."/></div><DataTable columns={cols} rows={filtered}/></div>
 <Modal open={modal} title={edit?.id?'Chỉnh sửa nhân viên':'Thêm nhân viên'} onClose={()=>setModal(false)} footer={<><button className="btn" onClick={()=>setModal(false)}>Hủy</button><button className="btn btn-primary" onClick={save}>Lưu</button></>}><form className="modal-body" onSubmit={save}><div className="form-grid"><div className="form-group full"><label className="form-label">Họ tên *</label><input className="form-input" value={edit?.name||''} onChange={e=>setEdit({...edit,name:e.target.value})}/></div><div className="form-group"><label className="form-label">Chi nhánh</label><select className="form-select" value={edit?.branchId||''} onChange={e=>setEdit({...edit,branchId:e.target.value})}>{branches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select></div><div className="form-group"><label className="form-label">Chức vụ *</label><input className="form-input" value={edit?.position||''} onChange={e=>setEdit({...edit,position:e.target.value})}/></div></div></form></Modal><ConfirmDialog open={!!confirm} message={`Xóa nhân viên ${confirm?.name}?`} onCancel={()=>setConfirm(null)} onConfirm={()=>{deleteEmployee(confirm.id);setConfirm(null)}}/></div>
}
export function EmployeeDetail(){
 const {id}=useParams(),detail=useEntityDetail(api.employee,id)
 if(detail.status!=='success')return <DetailState status={detail.status} error={detail.error} to="/employees"/>
 const employee=detail.data
 return <div className="page"><PageHeader title={employee.name} subtitle={`Mã nhân viên ${employee.id}`} actions={<BackLink to="/employees"/>}/><div className="card detail-info"><div><div className="info-label">Chi nhánh</div><Link className="row-link" to={`/branches/${employee.branchId}`}>{employee.branchName}</Link></div><div><div className="info-label">Chức vụ</div><div className="info-value">{employee.position}</div></div></div></div>
}
