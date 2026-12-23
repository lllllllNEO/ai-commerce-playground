"use client";
import {useState,useRef,useEffect} from "react";
import {Zap,Search,Moon,Sun,ShoppingBag,ArrowRight,Plus,X,Minus,ArrowUpDown,Check,Columns2} from "lucide-react";
import Art from "./art";
type Product={sku:string;name:string;brand:string;categoryId:string;category:string;stock:number;priceUsdCents:number;specs:Record<string,string|boolean|number>};
const usd=(n:number)=>(n/100).toLocaleString("en-US",{style:"currency",currency:"USD"});
const label=(s:string)=>s.replace(/([a-z])([A-Z])/g,"$1 $2").replace(/^./,c=>c.toUpperCase());
export default function Store({products}:{products:Product[]}){
 const [dark,theme]=useState(false),[cat,category]=useState("All"),[q,search]=useState(""),[sort,order]=useState("Featured"),[page,go]=useState(0);
 const [cart,setCart]=useState<Record<string,number>>({}),[compare,setCompare]=useState<string[]>([]);
 const [panel,setPanel]=useState<Product|"Bag"|"Compare"|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{theme(localStorage.theme==="dark");try{setCart(JSON.parse(localStorage.voltCart||"{}"))}catch{}},[]);
 const open=(p:typeof panel)=>{setPanel(p);dialog.current?.showModal()};
 const update=(p:Product,n:number)=>{
 const next={...cart,[p.sku]:Math.max(0,Math.min(p.stock,(cart[p.sku]||0)+n))};
 setCart(next);localStorage.voltCart=JSON.stringify(next)};
 const bag=products.filter(p=>cart[p.sku]>0);
 const chosen=products.filter(p=>compare.includes(p.sku));
 const list=products.filter(p=>(cat==="All"||cat===p.category)&&[p.name,p.brand,p.category,p.sku].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
 if(sort!=="Featured") list.sort((a,b)=>(a.priceUsdCents-b.priceUsdCents)*(sort==="Price: low to high"?1:-1));
 const hero=products.find(p=>p.sku==="rtx4090");
 const pages=Math.ceil(list.length/8);
 function add(p:Product){return <button className="add" aria-label={"Add "+p.name+" to bag"} disabled={!p.stock||cart[p.sku]>=p.stock} onClick={()=>update(p,1)}>{cart[p.sku]?<span key={cart[p.sku]}>{cart[p.sku]} +</span>:<Plus/>}</button>}
 function specs(p:Product){return Object.entries(p.specs).map(([k,v])=><div className="row spec" key={k}><span>{label(k)}</span><b>{typeof v==="boolean"?v?"Yes":"No":v}</b></div>)}
 return <div className={dark?"site dark":"site"}>
 <header><nav><a href="/" className="logo"><Zap fill="currentColor"/>Volt</a>
 <label className="search"><Search/><input type="search" placeholder="Search components..." value={q} onChange={e=>{search(e.target.value);go(0)}}/></label>
 <button onClick={()=>open("Compare")} aria-label="Compare"><Columns2/><span>Compare</span>{compare.length||""}</button>
 <button aria-label="Toggle theme" onClick={()=>{theme(!dark);localStorage.theme=dark?"light":"dark"}}>{dark?<Sun/>:<Moon/>}</button>
 <button className="bag" aria-label="Shopping bag" onClick={()=>open("Bag")}><ShoppingBag/>{bag.reduce((s,p)=>s+cart[p.sku],0)}</button></nav></header>
 <main>
 {hero&&!q&&cat==="All"&&!page&&<section className="hero">
 <div><small><i/> FEATURED GPU</small><h1>GeForce RTX 4090</h1><p>24 GB GDDR6X &nbsp; / &nbsp; 16,384 CUDA cores</p>
 <button onClick={()=>open(hero)}>View product <ArrowRight/></button></div>
 <Art kind="gpu" model={hero.name}/></section>}
 <section id="catalog"><div className="row"><h2>Components <em>{list.length}</em></h2>
 <label className="sort"><ArrowUpDown/><select aria-label="Sort products" onChange={e=>{order(e.target.value);go(0)}}>{["Featured","Price: low to high","Price: high to low"].map(x=><option key={x}>{x}</option>)}</select></label></div>
 <div className="filters">{["All",...new Set(products.map(p=>p.category))].map(c=><button key={c} aria-pressed={cat===c} onClick={()=>{category(c);go(0)}}>{c}</button>)}</div>
 <div className="gridcards" key={cat+page+sort}>{list.slice(page*8,page*8+8).map((p,i)=><article key={p.sku} style={{animationDelay:i*45+"ms"}}>
 <button className="product" onClick={()=>open(p)}><div className="picture"><Art kind={p.categoryId} model={p.name}/></div>
 <small>{p.brand}</small><h3>{p.name}</h3></button>
 <button title="Compare" aria-label={"Compare "+p.name} aria-pressed={compare.includes(p.sku)} className="pick" onClick={()=>compare.includes(p.sku)?setCompare(compare.filter(x=>x!==p.sku)):compare.length<3?setCompare([...compare,p.sku]):open("Compare")}>{compare.includes(p.sku)?<Check/>:<Columns2/>}</button>
 <div className="row"><strong>{usd(p.priceUsdCents)}</strong>{add(p)}</div></article>)}</div>
 {!list.length&&<div>No components found. <button onClick={()=>{category("All");search("");go(0)}}>Clear filters</button></div>}
 {pages>1&&<div className="pages">{Array.from({length:pages},(_,i)=><button key={i} aria-pressed={page===i} onClick={()=>{go(i);document.getElementById("catalog")?.scrollIntoView()}}>{i+1}</button>)}</div>}
 </section><footer>Volt &nbsp; / &nbsp; Demo store · Sample prices in USD</footer></main>
 <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
 <div className="inside"><button aria-label="Close" className="close" onClick={()=>dialog.current?.close()}><X/></button>
 {panel==="Bag"?<><h2>Shopping bag</h2>{!bag.length&&<p>Your bag is empty.</p>}{bag.map(p=><div className="row line" key={p.sku}><div>{p.name}<p>{usd(p.priceUsdCents*cart[p.sku])}</p></div><button aria-label="Decrease" onClick={()=>update(p,-1)}><Minus/></button>{cart[p.sku]}{add(p)}</div>)}<div className="row"><b>Subtotal</b><strong>{usd(bag.reduce((s,p)=>s+cart[p.sku]*p.priceUsdCents,0))}</strong></div></>:panel==="Compare"?<><h2>Compare</h2><p>Select up to three components using the split icon on each card.</p><div className="comparison">{chosen.map(p=><div key={p.sku}><button onClick={()=>setCompare(compare.filter(x=>x!==p.sku))}>Remove <X/></button><h3>{p.name}</h3><strong>{usd(p.priceUsdCents)}</strong>{specs(p)}</div>)}</div></>:panel&&<><Art kind={panel.categoryId} model={panel.name}/><small>{panel.brand} · {panel.sku}</small><h2>{panel.name}</h2>{specs(panel)}<div className="row line"><strong>{usd(panel.priceUsdCents)}</strong><button className="bag" disabled={!panel.stock||cart[panel.sku]>=panel.stock} onClick={()=>{update(panel,1);setPanel("Bag")}}>Add to bag <Plus/></button></div></>}
 </div></dialog></div>
}
