import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";


const cache = globalThis as typeof globalThis & {voltDB?: Pool | PGlite};
export function database() {
  const db = cache.voltDB ??= process.env.DATABASE_URL
    ? new Pool({connectionString:process.env.DATABASE_URL})
    : new PGlite(".pglite");
return db;
}
export async function products(){
 const db=database();
  const sql = `SELECT p.*, c.name AS category FROM "Product" p JOIN "Category" c
    ON p."categoryId"=c.id WHERE active ORDER BY
    array_position(ARRAY['rtx4070','r7-7700','b650-tom','KF560C30BBEAK2-32','990p-2','north','gx-850','nh-d15'],sku),sku`;
  const result = db instanceof Pool ? await db.query(sql) : await db.query(sql);
return JSON.parse(JSON.stringify(result.rows));
}