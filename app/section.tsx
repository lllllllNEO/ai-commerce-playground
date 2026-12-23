"use client";
import {useState,useEffect} from "react";
import {Zap,Moon,Sun,ShoppingBag,ArrowRight,Minus,Plus,Trash2} from "lucide-react";
import {submit} from "./actions";
import Art from "./art";
import type {Product} from "./store";

const titles:Record<string,string>={cart:"Shopping cart",checkout:"Checkout",orders:"Order history",tickets:"Support tickets",about:"About us",contact:"Contact us"};
export function Links(){
 return <div className="links">{["orders","tickets","about","contact"].map(k=><a key={k} href={"/"+k}>{titles[k]}</a>)}</div>
}
const money=(n:number)=>(n/100).toLocaleString("en-US",{style:"currency",currency:"USD"});
type RecordItem={id:string;status:string;createdAt:string;subject:string;body:string;replies:string[];items:{quantity:number;price:number;name:string}[]};
export default function Section({kind,products,records}:{kind:string;products:Product[];records:RecordItem[]}){
 const [cart,setCart]=useState<Record<string,number>>({});
 const [dark,theme]=useState(false),[busy,setBusy]=useState(false),[error,fail]=useState(""),[ready,loaded]=useState(false);
 useEffect(()=>{
 theme(localStorage.theme==="dark");
 try{const saved=JSON.parse(localStorage.voltCart||"{}");if(saved&&typeof saved==="object")setCart(saved)}catch{}
 loaded(true);
 },[]);
 const bag=products.filter(p=>Number.isSafeInteger(cart[p.sku])&&cart[p.sku]>0);
 function update(sku:string,n:number){
 const next={...cart,[sku]:n};setCart(next);localStorage.voltCart=JSON.stringify(next);
 }
 const review=kind==="checkout";
 async function save(form?:FormData){
 if(busy)return;
 setBusy(true);fail("");
 try{
 const ok=await submit(form?{type:"ticket",subject:String(form.get("subject")),body:String(form.get("body"))}:
 {type:"order",items:bag.map(p=>({sku:p.sku,quantity:cart[p.sku],price:p.priceUsdCents}))});
 if(!ok)throw Error();
 if(!form)localStorage.removeItem("voltCart");
 location.assign(form?"/tickets":"/orders");
 }catch{fail(form?"Check your subject and message and try again.":"Could not place order. Review quantities and prices in your cart.");setBusy(false)}
 }
 return <div className={dark?"site dark":"site"}>
 <header><nav><a className="logo" href="/"><Zap fill="currentColor"/>Volt</a><Links/>
 <button aria-label="Toggle theme" onClick={()=>{theme(!dark);localStorage.theme=dark?"light":"dark"}}>{dark?<Sun/>:<Moon/>}</button>
 <a className="bag" href="/cart" aria-label="Cart"><ShoppingBag/></a></nav></header>
 <main className="section">
 <a href={review?"/cart":"/"}>← {review?"Edit cart":"Components"}</a>
 <h1>{titles[kind]}</h1>
 {kind==="about"&&<div className="sheet"><small>Volt / PC components</small><h2>Explore your next build.</h2><p>Volt is a demo PC hardware store. Compare specifications, try a build and walk through checkout with sample USD prices. Nothing ships and no payment is collected.</p><a href="/">Browse components →</a></div>}
 {kind==="contact"&&<div className="sheet"><h2>Get in touch</h2><p>Open your email app to draft a message. This is a demo address and cannot receive mail.</p><a href="mailto:support@volt.example">support@volt.example ↗</a><p>To save and track a request in this demo, open a support ticket.</p><a href="/tickets">Support tickets →</a></div>}
 {(review||kind==="cart")&&ready&&<div className="sheet">{!bag.length?<><p>Your cart is empty.</p><a href="/">Browse components →</a></>:<>
 {bag.map(p=><div className="line row" key={p.sku}><Art kind={p.categoryId} model={p.name}/><div>{p.name}<p>{money(p.priceUsdCents)} × {cart[p.sku]}</p></div>
 {!review&&<><button aria-label="Decrease" onClick={()=>update(p.sku,cart[p.sku]-1)} disabled={cart[p.sku]<=1}><Minus/></button>
 <button aria-label="Increase" onClick={()=>update(p.sku,cart[p.sku]+1)} disabled={cart[p.sku]>=p.stock}><Plus/></button>
 <button aria-label="Remove" onClick={()=>update(p.sku,0)}><Trash2/></button></>}
 <b>{money(p.priceUsdCents*cart[p.sku])}</b></div>)}
 <div className="row line"><b>Total · USD</b><strong>{money(bag.reduce((s,p)=>s+p.priceUsdCents*cart[p.sku],0))}</strong></div>
 {review?<><p>Demo order only. No payment or delivery.</p><button className="bag" disabled={busy} onClick={()=>save()}>{busy?"Placing order…":"Place demo order"} <ArrowRight/></button></>:<a className="bag" href="/checkout">Checkout <ArrowRight/></a>}</>}</div>}
 {kind==="tickets"&&<form className="sheet" onSubmit={e=>{e.preventDefault();save(new FormData(e.currentTarget))}}>
 <label>Subject<input name="subject" required maxLength={100} placeholder="What do you need help with?"/></label>
 <label>Message<textarea name="body" required maxLength={2000} rows={4} placeholder="Describe the issue. Please leave out personal information."/></label>
 <button disabled={busy} className="bag">{busy?"Saving…":"Create ticket"} <Plus/></button></form>}
 {error&&<p role="alert">{error}</p>}
 {["tickets","orders"].includes(kind)&&<><p>Showing {kind} for this browser session.</p>
 {!records.length&&<p>No {kind} yet.</p>}
 {records.map(r=><div className="sheet" key={r.id}><div className="row"><small>#{r.id.slice(0,8)} · {r.createdAt.slice(0,10)}</small><b>{r.status}</b></div>
 {r.items?<>{r.items.map(i=><div key={i.name} className="line row"><span>{i.quantity} × {i.name}</span>{money(i.price*i.quantity)}</div>)}<strong>Total {money(r.items.reduce((s,i)=>s+i.price*i.quantity,0))}</strong></>:<><h2>{r.subject}</h2><p>{r.body}</p>{r.replies?.map((v,i)=><p key={i}>Support · {v}</p>)}</>}</div>)}</>}
 </main></div>
}
