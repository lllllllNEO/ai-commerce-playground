import Store from "./store";
import {products} from "./db";
export const dynamic="force-dynamic";
export default async function Home(){return <Store products={await products()}/>;}