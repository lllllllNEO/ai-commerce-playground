import "dotenv/config";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { catalog } from "./catalog.mjs";

const local = process.argv.includes("--local");
async function connect() {
  if (local) {
    const { PGlite } = await import("@electric-sql/pglite");
    return new PGlite(".pglite");
  }
  if (!process.env.DATABASE_URL) throw Error("Set DATABASE_URL or run npm run db:local");
  const { Client } = await import("pg");
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  return client;
}

const db = await connect();
const query = db.query.bind(db);
try {
  await query("BEGIN");
  if (local && !(await query(`SELECT to_regclass('"Product"') AS name`)).rows[0].name) {
    await db.exec(await readFile(new URL("./migrations/0001_store/migration.sql",import.meta.url),"utf8"));
  }
  if (local && (await query(`SELECT 1 FROM information_schema.columns WHERE table_name='Product' AND column_name='priceToman'`)).rows.length) {
    await db.exec(await readFile(new URL("./migrations/0002_usd/migration.sql",import.meta.url),"utf8"));
  }
  const ids = new Set();
  for (const {id,name,brand,products} of catalog) {
    assert.equal(products.length,5);
    await query('INSERT INTO "Category" (id,name) VALUES ($1,$2) ON CONFLICT (id) DO UPDATE SET name=excluded.name',[id,name]);
    for (const {sku,model,specs,priceUsdCents,stock} of products) {
      ids.add(sku);
      await query(`INSERT INTO "Product" (sku,name,brand,"categoryId",specs,"priceUsdCents",stock)
        VALUES ($1,$2,$3,$4,$5,$6,$7)
        ON CONFLICT (sku) DO UPDATE SET name=excluded.name, brand=excluded.brand,
        "categoryId"=excluded."categoryId", specs=excluded.specs, "priceUsdCents"=excluded."priceUsdCents"`,
        [sku,model,brand,id,JSON.stringify(specs),priceUsdCents,stock]);
    }
  }
  assert.equal(ids.size,40);
  const rows = (await query(`SELECT "categoryId",count(*)::int AS total FROM "Product"
    WHERE sku = ANY($1::text[]) GROUP BY 1 ORDER BY 1`,[[...ids]])).rows;
  assert.equal(rows.length,8);
  assert(rows.every(r=>r.total===5));
  if (local) {
    for (const [id,role] of [["admin","ADMIN"],["customer-a","CUSTOMER"],["customer-b","CUSTOMER"]]) {
      await query('INSERT INTO "User" (id,email,role) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',[id,id+"@example.test",role]);
    }
  }
  await query("COMMIT");
  console.table(rows);
} catch(error) {
  await query("ROLLBACK");
  throw error;
} finally {
  if (local) await db.close();
  else await db.end();
}
