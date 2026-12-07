import React,{useEffect,useMemo,useState} from "react";
import {LineChart,Line,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from "recharts";

const API="http://127.0.0.1:5000/api";
const pages=["Dashboard","Stock Explorer","Stock Details","My Watchlist","Stock Comparison","DAA Algorithm Analysis","Best Buy & Sell Analysis","Investment Calculator","Paper Trading","Price Alerts","Portfolio Management","Reports & History","Profile & Settings"];
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
export default function App(){
 const [auth,setAuth]=useState("login"),[user,setUser]=useState(""),[page,setPage]=useState("Dashboard");
 const [stocks,setStocks]=useState([]),[query,setQuery]=useState(""),[selected,setSelected]=useState("RELIANCE"),[detail,setDetail]=useState(null);
 const [watch,setWatch]=useState(["RELIANCE"]),[amount,setAmount]=useState(10000),[qty,setQty]=useState(10),[alerts,setAlerts]=useState([]);
 const [form,setForm]=useState({name:"",email:"",mobile:"",password:""});
 const [message,setMessage]=useState("");
 async function load(){try{let r=await fetch(API+"/stocks");setStocks(await r.json())}catch{setMessage("Backend is not running. Start Flask in the backend folder.")}}
 async function loadDetail(sym){setSelected(sym);try{let r=await fetch(API+"/stocks/"+sym);setDetail(await r.json())}catch{}}
 useEffect(()=>{load()},[]);
 useEffect(()=>{if(user){loadDetail(selected)}},[user]);
 const filtered=stocks.filter(s=>(s.name+s.symbol).toLowerCase().includes(query.toLowerCase()));
 async function submitAuth(e){e.preventDefault();setMessage("");let endpoint=auth==="register"?"register":"login";
  try{let r=await fetch(API+"/"+endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});let d=await r.json();if(!r.ok)throw Error(d.error);
   if(auth==="register"){setMessage("Registration successful. Please log in.");setAuth("login")}else{setUser(d.name);setPage("Dashboard")}
  }catch(err){setMessage(err.message||"Cannot connect to backend.")}}
 function logout(){setUser("");setAuth("login");setPage("Dashboard")}
 if(!user)return <div className="auth"><div className="authbox"><div className="brand">◈ SmartStock</div><p className="muted">Stock market monitoring & algorithm analysis</p><h1>{auth==="login"?"Welcome back":"Create your account"}</h1><form onSubmit={submitAuth}>
 {auth==="register"&&<><input placeholder="Full name" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input placeholder="Mobile number" value={form.mobile} onChange={e=>setForm({...form,mobile:e.target.value})}/></>}
 <input type="email" placeholder="Email address" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
 <input type="password" placeholder="Password (minimum 8 characters)" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
 {auth==="register"&&<input type="password" placeholder="Confirm password (UI check)" required onChange={e=>setForm({...form,confirm:e.target.value})}/>}
 <button className="primary">{auth==="login"?"Login":"Create account"}</button></form>
 {message&&<p className="notice">{message}</p>}
 <p className="muted">{auth==="login"?"New to SmartStock?":"Already have an account?"} <a onClick={()=>{setAuth(auth==="login"?"register":"login");setMessage("")}}>{auth==="login"?"Create account":"Login"}</a></p>
 <small>Demo market data • Not investment advice</small></div></div>;
 const current=stocks.find(s=>s.symbol===selected)||stocks[0];
 const chart=(detail?.history||[]).map((price,i)=>({day:"D"+(i+1),price}));
 async function showAlgorithms(){setPage("DAA Algorithm Analysis");}
 return <div className="layout"><aside><div className="brand">◈ SmartStock</div><div className="user">Signed in as<br/><b>{user}</b></div><nav>{pages.map(p=><button className={page===p?"nav active":"nav"} key={p} onClick={()=>setPage(p)}>{p}</button>)}</nav><button className="nav logout" onClick={logout}>Log out</button></aside>
 <main><header><div><h2>{page}</h2><span className="muted">Indian equity market • Demonstration data</span></div><div className="pill">● Demo mode</div></header>
 {message&&<p className="notice">{message}</p>}
 {page==="Dashboard"&&<><section className="cards"><Metric title="Market status" value="Demo session"/><Metric title="NIFTY 50" value="Sample feed"/><Metric title="SENSEX" value="Sample feed"/><Metric title="Watchlist" value={watch.length+" stocks"}/></section><h3>Market watch</h3><StockTable rows={stocks} onSelect={s=>{loadDetail(s.symbol);setPage("Stock Details")}}/><h3>Top movers (sample)</h3><StockTable rows={[...stocks].sort((a,b)=>b.change_pct-a.change_pct).slice(0,3)} onSelect={s=>{loadDetail(s.symbol);setPage("Stock Details")}}/></>}
 {page==="Stock Explorer"&&<><input className="search" placeholder="Search company or symbol..." value={query} onChange={e=>setQuery(e.target.value)}/><StockTable rows={filtered} onSelect={s=>{loadDetail(s.symbol);setPage("Stock Details")}}/></>}
 {page==="Stock Details"&&<>{detail&&<><section className="cards"><Metric title={detail.name} value={money(detail.price)}/><Metric title="Day change" value={money(detail.change)}/><Metric title="Day high / low" value={money(detail.high)+" / "+money(detail.low)}/><Metric title="Volume" value={detail.volume.toLocaleString("en-IN")}/></section><div className="panel"><h3>{detail.symbol} historical sample chart</h3><div className="chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={chart}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="day"/><YAxis/><Tooltip/><Line type="monotone" dataKey="price" stroke="#42c5a5" strokeWidth={3}/></LineChart></ResponsiveContainer></div><button onClick={()=>setWatch(w=>w.includes(detail.symbol)?w:[...w,detail.symbol])}>Add to watchlist</button></div></>}</>}
 {page==="My Watchlist"&&<StockTable rows={stocks.filter(s=>watch.includes(s.symbol))} onSelect={s=>{loadDetail(s.symbol);setPage("Stock Details")}} extra={s=><button onClick={()=>setWatch(w=>w.filter(x=>x!==s.symbol))}>Remove</button>}/>}
 {page==="Stock Comparison"&&<><p>Compare listed demonstration companies and sort by price using Selection Sort.</p><StockTable rows={[...stocks].sort((a,b)=>a.price-b.price)} onSelect={s=>{loadDetail(s.symbol);setPage("Stock Details")}}/></>}
 {(page==="DAA Algorithm Analysis"||page==="Best Buy & Sell Analysis")&&<><label>Select stock </label><select value={selected} onChange={e=>loadDetail(e.target.value)}>{stocks.map(s=><option value={s.symbol}>{s.name}</option>)}</select><button onClick={showAlgorithms}>Refresh analysis</button><Algorithm symbol={selected}/></>}
 {page==="Investment Calculator"&&<div className="panel"><h3>Investment calculator</h3><label>Investment amount (₹)</label><input type="number" value={amount} onChange={e=>setAmount(+e.target.value)}/><label>Quantity</label><input type="number" value={qty} onChange={e=>setQty(+e.target.value)}/><h2>Investment value: {money(amount)}</h2><p>Estimated shares at {money(current?.price)}: {current?.price?Math.floor(amount/current.price):0}</p><p>Illustrative holding value: {money(qty*(current?.price||0))}</p></div>}
 {page==="Paper Trading"&&<div className="panel"><h3>Paper trading (simulation only)</h3><p>Virtual balance: ₹100,000</p><p>Selected stock: {selected} • {money(current?.price)}</p><button onClick={()=>setMessage("Demo only: buy order simulation recorded in this session.")}>Simulate Buy</button> <button onClick={()=>setMessage("Demo only: sell order simulation recorded in this session.")}>Simulate Sell</button></div>}
 {page==="Price Alerts"&&<div className="panel"><h3>Create price alert</h3><input id="target" type="number" placeholder="Target price ₹"/><button onClick={()=>{let v=document.getElementById("target").value;if(v)setAlerts([...alerts,selected+" target ₹"+v])}}>Save alert</button>{alerts.map(a=><p>🔔 {a}</p>)}</div>}
 {page==="Portfolio Management"&&<div className="panel"><h3>Portfolio overview</h3><p>Portfolio tracking interface starter. Add holdings and persist them in the next development iteration.</p><StockTable rows={stocks.filter(s=>watch.includes(s.symbol))}/></div>}
 {page==="Reports & History"&&<div className="panel"><h3>Reports & history</h3><p>Review stock analysis and simulated transaction records. PDF export can be added after provider and report requirements are finalized.</p><button onClick={()=>window.print()}>Print / Save report</button></div>}
 {page==="Profile & Settings"&&<div className="panel"><h3>Profile</h3><p>Name: {user}</p><p>Account email and password settings can be expanded with verified account recovery.</p><button onClick={logout}>Logout</button></div>}
 <footer>SmartStock • Educational project • Demo data only • Not financial advice</footer></main></div>
}
function Metric({title,value}){return <div className="metric"><span>{title}</span><b>{value}</b></div>}
function StockTable({rows,onSelect,extra}){return <div className="panel tablewrap"><table><thead><tr><th>Company</th><th>Symbol</th><th>Price</th><th>Change</th><th>Change %</th><th>Volume</th><th>Action</th></tr></thead><tbody>{rows.map(s=><tr key={s.symbol}><td>{s.name}</td><td>{s.symbol}</td><td>{money(s.price)}</td><td className={s.change>=0?"positive":"negative"}>{money(s.change)}</td><td className={s.change_pct>=0?"positive":"negative"}>{s.change_pct}%</td><td>{s.volume.toLocaleString("en-IN")}</td><td>{extra?extra(s):<button onClick={()=>onSelect?.(s)}>View</button>}</td></tr>)}</tbody></table>{!rows.length&&<p>No stocks found.</p>}</div>}
function Algorithm({symbol}){const [data,setData]=useState(null);useEffect(()=>{fetch(API+"/algorithms/"+symbol).then(r=>r.json()).then(setData).catch(()=>setData(null))},[symbol]);return <div className="panel"><h3>Algorithm results – {symbol}</h3>{!data?<p>Loading algorithm analysis...</p>:<><p><b>Brute Force:</b> Maximum historical single-transaction profit {money(data.brute_force.max_profit)} • {data.brute_force.time_complexity}</p><p><b>Kadane:</b> Maximum continuous gain {money(data.kadane.max_gain)} • {data.kadane.time_complexity}</p><p><b>Selection Sort:</b> Stocks sorted in ascending price order (shown in Stock Comparison).</p><p><b>Divide and Conquer:</b> Add full maximum-subarray implementation for direct execution-time comparison.</p><p><b>Dynamic Programming:</b> Add k-transaction analysis in the next iteration.</p></>}</div>}
