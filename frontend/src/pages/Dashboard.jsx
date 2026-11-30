import { useEffect, useState } from 'react'
import { DollarSign, ReceiptText, Coffee, Users } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatVND } from '../utils/format'
import { PageHeader, StatCard } from '../components/UI'
import { api } from '../services/api'

export default function Dashboard() {
  const [range,setRange] = useState('30')
  const [from,setFrom] = useState('2025-12-01')
  const [to,setTo] = useState('2025-12-31')
  const [live,setLive] = useState(null)
  const [error,setError] = useState('')
  const [loading,setLoading] = useState(false)
  useEffect(() => {
    if (import.meta.env.VITE_DEMO_MODE === 'true') return
    let active=true
    const loadingTimer = setTimeout(() => {
      setLoading(true)
      setError('')
    }, 0)
    api.dashboard(from || to ? { from, to } : {}).then(data => { if(active) setLive(data) }).catch(e => { if(active) setError(e.message) }).finally(() => { if(active) setLoading(false) })
    return () => { active=false; clearTimeout(loadingTimer) }
  }, [from,to])
  const revenue = live?.revenue ?? 0
  const sold = live?.productsSold ?? 0
  const lineData = live?.byDay?.map(d=>({date:d.date.slice(5).replace('-','/'),value:d.value})) || []
  const pieData = live?.byBranch?.map(b=>({name:b.name.replace('BrewMetrics ',''),value:b.value})) || []
  const colors=['#b56b35','#d29a72','#6f4d3d']
  const changeText = value => value == null ? 'Chưa có dữ liệu kỳ trước' : `${value >= 0 ? '+' : ''}${value.toFixed(1)}% so với kỳ trước`
  const setPreset = value => {
    setRange(value)
    const end = new Date('2025-12-31T00:00:00')
    const start = new Date(end)
    start.setDate(end.getDate() - (Number(value) - 1))
    setFrom(start.toISOString().slice(0, 10))
    setTo(end.toISOString().slice(0, 10))
  }
  const formatDate = value => value ? value.split('-').reverse().join('/') : ''
  return <div className="page">
    <PageHeader title="Tổng quan" subtitle="Tổng quan hoạt động kinh doanh" actions={<><input className="filter-select" type="date" value={from} onChange={e=>{setFrom(e.target.value);setRange('')}} aria-label="Từ ngày"/><input className="filter-select" type="date" value={to} onChange={e=>{setTo(e.target.value);setRange('')}} aria-label="Đến ngày"/><select className="filter-select" value={range} onChange={e=>setPreset(e.target.value)}><option value="">Tùy chọn</option><option value="7">7 ngày gần nhất</option><option value="30">30 ngày gần nhất</option></select></>}/>
    {loading && <div className="mode-banner">Đang tải dữ liệu dashboard...</div>}
    {error && <div className="mode-banner mode-error">Không thể tải dashboard: {error}</div>}
    <div className="stats-grid">
      <StatCard label="Tổng doanh thu" value={formatVND(revenue)} change={changeText(live?.growth?.revenue)} icon={DollarSign}/>
      <StatCard label="Tổng hóa đơn" value={live?.invoiceCount ?? 0} change={changeText(live?.growth?.invoiceCount)} icon={ReceiptText}/>
      <StatCard label="Sản phẩm đã bán" value={sold} icon={Coffee}/>
      <StatCard label="Khách hàng hoạt động" value={live?.customerCount ?? 0} change={changeText(live?.growth?.customerCount)} icon={Users}/>
    </div>
    <div className="chart-grid">
      <div className="card chart-card"><div className="card-head"><div className="card-title">Doanh thu theo ngày</div><div style={{fontSize:12,color:'#81766e'}}>{formatDate(from)} – {formatDate(to)}</div></div>{lineData.length ? <ResponsiveContainer width="100%" height="270"><AreaChart data={lineData}><defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#b56b35" stopOpacity={.22}/><stop offset="95%" stopColor="#b56b35" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#eee7df" vertical={false}/><XAxis dataKey="date" tick={{fontSize:11}}/><YAxis tickFormatter={v=>`${v/1000}k`} tick={{fontSize:11}}/><Tooltip formatter={v=>formatVND(v)}/><Area type="monotone" dataKey="value" stroke="#b56b35" strokeWidth={2.5} fill="url(#rev)"/></AreaChart></ResponsiveContainer> : <div className="empty">Không có dữ liệu doanh thu trong kỳ</div>}</div>
      <div className="card chart-card"><div className="card-head"><div className="card-title">Doanh thu theo chi nhánh</div></div>{pieData.length ? <><ResponsiveContainer width="100%" height="220"><PieChart><Pie data={pieData} dataKey="value" innerRadius={58} outerRadius={86} paddingAngle={3}>{pieData.map((_,i)=><Cell key={i} fill={colors[i]}/>)}</Pie><Tooltip formatter={v=>formatVND(v)}/></PieChart></ResponsiveContainer><div style={{display:'grid',gap:7}}>{pieData.map((d,i)=><div key={d.name} style={{display:'flex',justifyContent:'space-between',fontSize:12}}><span><i style={{display:'inline-block',width:8,height:8,borderRadius:2,background:colors[i],marginRight:7}}/> {d.name}</span><strong>{formatVND(d.value)}</strong></div>)}</div></> : <div className="empty">Không có dữ liệu chi nhánh trong kỳ</div>}</div>
    </div>
  </div>
}
