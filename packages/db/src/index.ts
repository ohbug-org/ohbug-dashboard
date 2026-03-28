import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

import * as relations from "./relations";
import * as schema from "./schema";

export * from "./schema";
export * from "./relations";
export {
  sql,
  eq,
  ne,
  gt,
  gte,
  lt,
  lte,
  and,
  or,
  inArray,
  desc,
  asc,
  count,
  between,
  isNull,
  isNotNull,
  like,
  ilike,
} from "drizzle-orm";

let _db: ReturnType<typeof createDb> | undefined;

function createDb() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
  });

  return drizzle(pool, {
    schema: { ...schema, ...relations },
  });
}

export function getDb() {
  if (!_db) {
    _db = createDb();
  }
  return _db;
}

export type Db = ReturnType<typeof getDb>;
