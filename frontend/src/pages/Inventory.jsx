import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { PageHeader,SearchBar,DataTable } from '../components/UI'

export function Inventory(){
 const {ingredients,loading,error,demoMode}=useApp(),[search,setSearch]=useState('')
 const filtered=ingredients.filter(r=>`${r.name}`.toLowerCase().includes(search.toLowerCase()))
 return <div className="page"><PageHeader title="Tồn kho" subtitle="Tồn kho nguyên liệu chung của chuỗi"/><div className="card">
 {loading?<div className="empty">Đang tải dữ liệu...</div>:error&&!demoMode?<div className="empty">{error}</div>:<>
 <div style={{padding:14}}><SearchBar value={search} onChange={setSearch} placeholder="Tìm nguyên liệu..."/></div>
 <DataTable columns={[{key:'name',label:'Nguyên liệu',render:r=><strong>{r.name}</strong>},{key:'quantity',label:'Số lượng',render:r=>`${r.quantity} ${r.unit||''}`}]} rows={filtered} empty="Không có dữ liệu tồn kho"/>
 </>}
 </div></div>
}
