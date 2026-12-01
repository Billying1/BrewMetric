import { useParams,Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { PageHeader,DataTable,BackLink,DetailState } from '../components/UI'
import { api } from '../services/api'
import { useEntityDetail } from '../hooks/useEntityDetail'

export function Recipes(){
 const {recipes}=useApp()
 const cols=[{key:'id',label:'Mã'},{key:'productName',label:'Sản phẩm',render:r=><strong>{r.productName}</strong>},{key:'yield',label:'Định mức'},{key:'items',label:'Nguyên liệu',render:r=>`${r.items.length} nguyên liệu`},{key:'actions',label:'',render:r=><Link className="table-action" to={`/recipes/${r.id}`}><Eye size={15}/></Link>}]
 return <div className="page"><PageHeader title="Công thức" subtitle="Định lượng nguyên liệu cho từng sản phẩm"/><div className="card"><DataTable columns={cols} rows={recipes} empty="Chưa có công thức"/></div></div>
}
export function RecipeDetail(){
 const {id}=useParams(),detail=useEntityDetail(api.recipe,id)
 if(detail.status!=='success')return <DetailState status={detail.status} error={detail.error} to="/recipes"/>
 const recipe=detail.data
 return <div className="page"><PageHeader title={recipe.productName} subtitle={`Công thức ${recipe.id}`} actions={<BackLink to="/recipes"/>}/><div className="detail-grid"><div className="card"><div style={{padding:18}}><div className="card-title">Thành phần công thức</div></div><DataTable columns={[{key:'ingredientName',label:'Nguyên liệu'},{key:'quantity',label:'Định lượng',render:r=>`${r.quantity} ${r.unit}`}]} rows={recipe.items}/></div><div className="card" style={{padding:20}}><div className="info-label">Sản phẩm</div><div className="info-value" style={{marginBottom:18}}>{recipe.productName}</div><div className="info-label">Năng suất</div><div className="info-value">{recipe.yield}</div></div></div></div>
}
