import { useEffect,useState } from 'react'
import { Link,useParams } from 'react-router-dom'
import { Trophy,ShoppingBag,UserCheck,CalendarRange,PieChart as PieIcon,Users } from 'lucide-react'
import { Bar,BarChart,CartesianGrid,ResponsiveContainer,Tooltip,XAxis,YAxis } from 'recharts'
import { PageHeader,BackLink,DataTable } from '../components/UI'
import { formatVND } from '../utils/format'
import { api } from '../services/api'

const reports=[
 {type:'branch-revenue',title:'Xếp hạng doanh thu chi nhánh',desc:'Xếp hạng doanh thu và hiệu quả từng chi nhánh',icon:Trophy},
 {type:'product-sales',title:'Phân tích bán hàng sản phẩm',desc:'Phân tích lượng bán và doanh thu sản phẩm',icon:ShoppingBag},
 {type:'employee-performance',title:'Hiệu suất nhân viên',desc:'Hiệu suất bán hàng theo nhân viên',icon:UserCheck},
 {type:'revenue-period',title:'Doanh thu theo thời kỳ',desc:'Doanh thu theo ngày và khoảng thời gian',icon:CalendarRange},
 {type:'category-analysis',title:'Doanh thu theo tháng',desc:'Số hóa đơn và doanh thu của từng tháng',icon:PieIcon},
 {type:'customer-analysis',title:'Doanh thu lũy kế 2025',desc:'Doanh thu lũy kế và trung bình trượt 3 tháng',icon:Users},
]
export function Reports(){
 return <div className="page"><PageHeader title="Báo cáo" subtitle="Phân tích dữ liệu kinh doanh"/><div className="report-grid">{reports.map(R=>{const Icon=R.icon;return <Link key={R.type} to={`/reports/${R.type}`} className="card report-card"><div className="report-icon"><Icon size={21}/></div><h3>{R.title}</h3><p>{R.desc}</p></Link>})}</div></div>
}
export function ReportDetail(){
 const {type}=useParams()
 const [rows,setRows]=useState([])
 const [loading,setLoading]=useState(true)
 const [error,setError]=useState('')
 useEffect(()=>{
  let active=true
   api.reports(type).then(data=>{if(active){setRows(Array.isArray(data)?data:[]);setLoading(false)}}).catch(e=>{if(active){setError(e.message);setLoading(false)}})
  return ()=>{active=false}
 },[type])
 const report=reports.find(r=>r.type===type)||reports[0]
  let chartData
  let columns
 if(type==='branch-revenue'){
  chartData=rows.map(r=>({name:`${r.month} - ${r.name}`,value:r.value}))
  columns=[{key:'month',label:'Tháng'},{key:'name',label:'Chi nhánh'},{key:'value',label:'Doanh thu',render:r=>formatVND(r.value)},{key:'rank',label:'Hạng'}]
 }else if(type==='product-sales'){
  chartData=rows.map(r=>({name:`${r.branch}: ${r.name}`,value:r.quantity}))
  columns=[{key:'branch',label:'Chi nhánh'},{key:'rank',label:'Hạng'},{key:'name',label:'Sản phẩm'},{key:'quantity',label:'Số lượng'},{key:'value',label:'Doanh thu',render:r=>formatVND(r.value)}]
 }else if(type==='employee-performance'){
  chartData=rows.map(r=>({name:r.name,value:r.value}))
  columns=[{key:'name',label:'Nhân viên'},{key:'branch',label:'Chi nhánh'},{key:'invoiceCount',label:'Số hóa đơn'},{key:'value',label:'Doanh thu',render:r=>formatVND(r.value)},{key:'rank',label:'Hạng'},{key:'quartile',label:'Nhóm'}]
 }else if(type==='revenue-period'){
  chartData=rows.map(r=>({name:r.month,value:r.value}))
  columns=[{key:'month',label:'Tháng'},{key:'value',label:'Doanh thu',render:r=>formatVND(r.value)},{key:'previousValue',label:'Kỳ trước',render:r=>r.previousValue==null?'—':formatVND(r.previousValue)},{key:'growth',label:'Tăng trưởng',render:r=>r.growth==null?'—':`${r.growth}%`}]
 }else if(type==='category-analysis'){
  chartData=rows.map(r=>({name:r.month,value:r.value}))
  columns=[{key:'month',label:'Tháng'},{key:'invoiceCount',label:'Số hóa đơn'},{key:'value',label:'Doanh thu',render:r=>formatVND(r.value)}]
 }else{
  chartData=rows.map(r=>({name:r.month,value:r.value}))
  columns=[{key:'month',label:'Tháng'},{key:'value',label:'Doanh thu',render:r=>formatVND(r.value)},{key:'cumulative',label:'Doanh thu lũy kế',render:r=>formatVND(r.cumulative)},{key:'movingAverage',label:'Trung bình trượt 3 tháng',render:r=>formatVND(r.movingAverage)}]
 }
 return <div className="page"><PageHeader title={report.title} subtitle={report.desc} actions={<BackLink to="/reports" label="Quay lại báo cáo"/>}/>{loading?<div className="card empty">Đang tải dữ liệu báo cáo...</div>:error?<div className="card empty">Không thể tải báo cáo: {error}</div>:<div className="chart-grid"><div className="card chart-card"><div className="card-title" style={{marginBottom:12}}>Biểu đồ phân tích</div>{chartData.length?<ResponsiveContainer width="100%" height="280"><BarChart data={chartData}><CartesianGrid stroke="#eee7df" vertical={false}/><XAxis dataKey="name" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip formatter={v=>typeof v==='number'&&v>100000?formatVND(v):v}/><Bar dataKey="value" fill="#b56b35" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>:<div className="empty">Không có dữ liệu báo cáo</div>}</div><div className="card" style={{padding:18}}><div className="card-title" style={{marginBottom:12}}>Dữ liệu chi tiết</div><DataTable columns={columns} rows={rows} empty="Không có dữ liệu báo cáo"/></div></div>}</div>
}
