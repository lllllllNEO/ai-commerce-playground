import {notFound} from "next/navigation";
import {products} from "../db";
import {history} from "../actions";
import Section from "../section";
export const dynamic="force-dynamic";
export default async function Page({params}:{params:Promise<{section:string}>}){
 const {section}=await params;
 if(!["cart","checkout","orders","tickets","about","contact"].includes(section))notFound();
 return <Section kind={section} products={["cart","checkout"].includes(section)?await products():[]} records={["tickets","orders"].includes(section)?await history(section):[]}/>;
}
