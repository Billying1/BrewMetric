import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Coffee } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Login() {
  const [username,setUsername] = useState('')
  const [password,setPassword] = useState('')
  const [show,setShow] = useState(false)
  const [error,setError] = useState('')
  const { login } = useApp()
  const navigate = useNavigate()
  const submit = async e => {
    e.preventDefault()
    if (!username || !password) { setError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.'); return }
    try {
      await login(username, password)
      navigate('/dashboard')
    } catch (loginError) {
      setError(loginError.message)
    }
  }
  return <div className="login-page">
    <div className="login-art"><div className="login-art-inner"><div className="brand-mark"><Coffee size={23}/></div><h2>Mỗi ly cà phê<br/>đều kể câu chuyện kinh doanh.</h2><p>Nền tảng quản trị doanh thu dành cho chuỗi cà phê hiện đại.</p></div></div>
    <div className="login-form-side"><form className="login-box" onSubmit={submit}>
      <div className="login-logo"><div className="brand-mark" style={{background:'#38231b',color:'#fff'}}>B</div><div><div style={{fontWeight:800,fontSize:20}}>BrewMetrics</div><div style={{fontSize:9,color:'#81766e',letterSpacing:1}}>QUẢN LÝ CHUỖI CÀ PHÊ</div></div></div>
      <h1>Chào mừng trở lại</h1><div className="login-sub">Đăng nhập để quản lý chuỗi cửa hàng của bạn</div>
      <div className="form-group"><label className="form-label">Tên đăng nhập</label><input className="form-input" value={username} onChange={e=>setUsername(e.target.value)} placeholder="Nhập tên đăng nhập"/></div>
      <div className="form-group"><label className="form-label">Mật khẩu</label><div className="password-wrap"><input className="form-input" type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Nhập mật khẩu"/><button type="button" className="password-toggle" onClick={()=>setShow(v=>!v)}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div></div>
      {error && <div className="form-error" style={{marginBottom:10}}>{error}</div>}
      <button className="btn btn-primary login-submit" type="submit">Đăng nhập</button>
    </form></div>
  </div>
}
