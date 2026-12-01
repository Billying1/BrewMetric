import { useState } from 'react'
import { Link,useParams } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader,SearchBar,StatusBadge,DataTable,Modal,ConfirmDialog,Pagination,BackLink,DetailState } from '../components/UI'
import { formatVND } from '../utils/format'
import { api } from '../services/api'
import { useEntityDetail } from '../hooks/useEntityDetail'

export function Products(){
 const {products,saveProduct,deleteProduct}=useApp(),[search,setSearch]=useState(''),[category,setCategory]=useState('All'),[page,setPage]=useState(1),[modal,setModal]=useState(false),[edit,setEdit]=useState(null),[confirm,setConfirm]=useState(null)
 const filtered=products.filter(p=>(category==='All'||p.category===category)&&`${p.name} ${p.id}`.toLowerCase().includes(search.toLowerCase()))
 const open=e=>{setEdit(e||{id:'',name:'',category:'Coffee',price:'',status:'Active'});setModal(true)}
 const save=e=>{e.preventDefault();if(!edit.name||Number(edit.price)<=0)return;saveProduct({...edit,id:edit.id||`PR-${String(products.length+1).padStart(3,'0')}`,price:Number(edit.price)});setModal(false)}
 const cols=[{key:'id',label:'Mã',render:r=><Link className="row-link" to={`/products/${r.id}`}>{r.id}</Link>},{key:'name',label:'Tên sản phẩm',render:r=><Link className="row-link" to={`/products/${r.id}`}>{r.name}</Link>},{key:'category',label:'Danh mục'},{key:'price',label:'Đơn giá',render:r=>formatVND(r.price)},{key:'status',label:'Trạng thái',render:r=><StatusBadge status={r.status}/>},{key:'actions',label:'',render:r=><div className="table-actions"><button className="table-action" onClick={()=>open(r)}><Pencil size={15}/></button><button className="table-action" onClick={()=>setConfirm(r)}><Trash2 size={15}/></button></div>}]
 return <div className="page"><PageHeader title="Sản phẩm" subtitle="Danh mục đồ uống và bánh ngọt" actions={<button className="btn btn-primary" onClick={()=>open()}><Plus size={16}/>Thêm sản phẩm</button>}/><div className="card"><div style={{padding:14}}><div className="toolbar"><SearchBar value={search} onChange={setSearch} placeholder="Tìm sản phẩm..."/><select className="filter-select" value={category} onChange={e=>setCategory(e.target.value)}><option value="All">Tất cả danh mục</option><option>Cà phê</option><option>Trà</option><option>Khác</option><option>Bánh ngọt</option></select></div></div><DataTable columns={cols} rows={filtered.slice((page-1)*7,page*7)} empty="Không có sản phẩm"/><Pagination page={page} pages={Math.ceil(filtered.length/7)} onPage={setPage}/></div>
 <Modal open={modal} title={edit?.id?'Chỉnh sửa sản phẩm':'Thêm sản phẩm'} onClose={()=>setModal(false)} footer={<><button className="btn" onClick={()=>setModal(false)}>Hủy</button><button className="btn btn-primary" onClick={save}>Lưu</button></>}><form className="modal-body" onSubmit={save}><div className="form-grid"><div className="form-group full"><label className="form-label">Tên sản phẩm *</label><input className="form-input" value={edit?.name||''} onChange={e=>setEdit({...edit,name:e.target.value})}/></div><div className="form-group"><label className="form-label">Danh mục</label><select className="form-select" value={edit?.category||'Cà phê'} onChange={e=>setEdit({...edit,category:e.target.value})}><option>Cà phê</option><option>Trà</option><option>Khác</option><option>Bánh ngọt</option></select></div><div className="form-group"><label className="form-label">Giá *</label><input className="form-input" type="number" value={edit?.price||''} onChange={e=>setEdit({...edit,price:e.target.value})}/></div><div className="form-group"><label className="form-label">Trạng thái</label><select className="form-select" value={edit?.status||'Active'} onChange={e=>setEdit({...edit,status:e.target.value})}><option value="Active">Hoạt động</option><option value="Inactive">Ngừng hoạt động</option></select></div></div></form></Modal>
 <ConfirmDialog open={!!confirm} message={`Bạn có chắc muốn xóa ${confirm?.name}?`} onCancel={()=>setConfirm(null)} onConfirm={()=>{deleteProduct(confirm.id);setConfirm(null)}}/></div>
}

export function ProductDetail(){
 const {id}=useParams(),detail=useEntityDetail(api.product,id)
 if(detail.status!=='success')return <DetailState status={detail.status} error={detail.error} to="/products"/>
 const product=detail.data
 return <div className="page"><PageHeader title={product.name} subtitle={`Mã sản phẩm ${product.id}`} actions={<BackLink to="/products"/>}/><div className="card detail-info"><div><div className="info-label">Danh mục</div><div className="info-value">{product.category}</div></div><div><div className="info-label">Giá bán</div><div className="info-value">{formatVND(product.price)}</div></div><div><div className="info-label">Trạng thái</div><StatusBadge status={product.status}/></div></div></div>
}
