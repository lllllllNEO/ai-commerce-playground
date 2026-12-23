"use server";
import {cookies} from "next/headers";
import {randomUUID,createHash} from "node:crypto";
import {Pool} from "pg";
import {database} from "./db";

type Query=(sql:string,args:unknown[])=>Promise<{rows:any[]}>;
async function transaction(work:(query:Query)=>Promise<void>){
 const db=database();
 if(!(db instanceof Pool)) return db.transaction(tx=>work(tx.query.bind(tx)));
 const client=await db.connect();
 try{
  await client.query("BEGIN");
  await work(client.query.bind(client));
  await client.query("COMMIT");
 }catch(e){await client.query("ROLLBACK");throw e}
 finally{client.release()}
}
async function owner(create=false){
 const jar=await cookies();
 let key=jar.get("volt-session")?.value;
 if(!key){
  if(!create)return null;
  key=randomUUID();
  jar.set("volt-session",key,{httpOnly:true,sameSite:"lax",path:"/",secure:!!process.env.VERCEL,maxAge:2592000});
 }
 return createHash("sha256").update(key).digest("hex");
}
export async function history(kind:string){
 const user=await owner();
 if(!user)return [];
 const sql=kind==="orders"?
 `SELECT o.id,o.status,o."createdAt",json_agg(json_build_object('name',i."productName",'quantity',i.quantity,'price',i."unitPriceUsdCents")) AS items
 FROM "Order" o JOIN "OrderItem" i ON o.id=i."orderId" WHERE o."userId"=$1 GROUP BY o.id ORDER BY o."createdAt" DESC`:
 `SELECT t.id,t.subject,t.body,t.status,t."createdAt",
 (SELECT json_agg(r.body ORDER BY r."createdAt") FROM "Reply" r WHERE r."ticketId"=t.id) AS replies
 FROM "Ticket" t WHERE t."userId"=$1 ORDER BY t."createdAt" DESC`;
 const db=database();
 const result=db instanceof Pool?await db.query(sql,[user]):await db.query(sql,[user]);
 return JSON.parse(JSON.stringify(result.rows));
}
type RequestData={type:"ticket";subject:string;body:string}|{type:"order";items:{sku:string;quantity:number;price:number}[]};
export async function submit(data:RequestData){
 const user=await owner(true);
 const id=randomUUID();
 try{
 await transaction(async query=>{
  await query('INSERT INTO "User" (id,email) VALUES ($1,$2) ON CONFLICT (id) DO NOTHING',[user,user+"@example.test"]);
  if(data.type==="ticket"){
   const subject=data.subject.trim(),body=data.body.trim();
   if(!subject||!body||subject.length>100||body.length>2000)throw Error();
   await query('INSERT INTO "Ticket" (id,"userId",subject,body) VALUES ($1,$2,$3,$4)',[id,user,subject,body]);
  }else{
   if(data.type!=="order"||!Array.isArray(data.items)||!data.items.length||data.items.length>40)throw Error();
   await query('INSERT INTO "Order" (id,"userId") VALUES ($1,$2)',[id,user]);
   for(const {sku,quantity,price} of data.items){
    if(!Number.isSafeInteger(quantity)||quantity<1)throw Error();
    const [p]=(await query('SELECT name,stock,"priceUsdCents" FROM "Product" WHERE active AND sku=$1',[sku])).rows;
    if(!p||quantity>p.stock||price!==p.priceUsdCents)throw Error();
    await query('INSERT INTO "OrderItem" ("orderId",sku,quantity,"unitPriceUsdCents","productName") VALUES ($1,$2,$3,$4,$5)',[id,sku,quantity,p.priceUsdCents,p.name]);
   }
  }
 });
 return true;
 }catch{return false}
}
