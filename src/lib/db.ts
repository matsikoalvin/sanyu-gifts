import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { BASKET_BASES, ITEMS } from "@/lib/catalog";

type GlobalWithDb = typeof globalThis & {
  __sanyuGiftsDb?: Database.Database;
};

function createDb(): Database.Database {
  const file =
    process.env.DATABASE_PATH ??
    path.join(process.cwd(), "data", "sanyu-gifts.db");

  fs.mkdirSync(path.dirname(file), { recursive: true });

  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");

  migrate(db);
  seedCatalog(db);

  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price INTEGER NOT NULL,
      category TEXT NOT NULL,
      points INTEGER NOT NULL,
      emoji TEXT NOT NULL,
      image TEXT NOT NULL DEFAULT '',
      tone TEXT NOT NULL,
      badge TEXT,
      origin TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS baskets (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price INTEGER NOT NULL,
      capacity INTEGER NOT NULL,
      emoji TEXT NOT NULL,
      image TEXT NOT NULL DEFAULT '',
      tone TEXT NOT NULL,
      best_for TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS quotes (
      tracking_id TEXT PRIMARY KEY,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL,
      distance_meters INTEGER NOT NULL,
      duration_seconds INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      address TEXT NOT NULL,
      area_id TEXT NOT NULL,
      area_name TEXT NOT NULL,
      landmark TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      provider_mode TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL,
      provider_status TEXT,
      provider_mode TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      delivery_fee INTEGER NOT NULL,
      wrap_fee INTEGER NOT NULL,
      total INTEGER NOT NULL,
      basket_base_id TEXT NOT NULL,
      basket_name TEXT NOT NULL,
      basket_capacity INTEGER NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      gift_wrap INTEGER NOT NULL DEFAULT 0,
      sender_name TEXT NOT NULL,
      sender_phone TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      recipient_phone TEXT NOT NULL,
      recipient_email TEXT,
      area_name TEXT NOT NULL,
      landmark TEXT NOT NULL,
      address TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      tracking_id TEXT,
      tracking_url TEXT,
      driver_json TEXT,
      delivery_status TEXT,
      delivery_code_status TEXT,
      last_lat REAL,
      last_lng REAL,
      dispatch_error TEXT,
      created_at TEXT NOT NULL,
      dispatched_at TEXT,
      updated_at TEXT NOT NULL,
      last_synced_at TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      item_id TEXT NOT NULL,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      qty INTEGER NOT NULL,
      points INTEGER NOT NULL,
      emoji TEXT NOT NULL,
      image TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS order_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      label TEXT NOT NULL,
      source TEXT NOT NULL,
      event_timestamp TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(order_id, status)
    );

    CREATE TABLE IF NOT EXISTS provider_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_id TEXT NOT NULL,
      status TEXT NOT NULL,
      event_timestamp TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(tracking_id, status, event_timestamp)
    );

    CREATE INDEX IF NOT EXISTS idx_orders_reference ON orders(reference);
    CREATE INDEX IF NOT EXISTS idx_orders_tracking ON orders(tracking_id);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_order_events_order ON order_events(order_id);
    CREATE INDEX IF NOT EXISTS idx_quotes_expiry ON quotes(expires_at);
  `);

  // Databases created before the photo catalog keep their old shape.
  ensureColumn(db, "items", "image", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "baskets", "image", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "order_items", "image", "TEXT NOT NULL DEFAULT ''");
}

function ensureColumn(
  db: Database.Database,
  table: "items" | "baskets" | "order_items",
  column: string,
  definition: string,
) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all() as {
    name: string;
  }[];
  if (!columns.some((entry) => entry.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function seedCatalog(db: Database.Database) {
  const upsertItem = db.prepare(`
    INSERT INTO items (id, name, description, price, category, points, emoji, image, tone, badge, origin, active)
    VALUES (@id, @name, @description, @price, @category, @points, @emoji, @image, @tone, @badge, @origin, 1)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      price = excluded.price,
      category = excluded.category,
      points = excluded.points,
      emoji = excluded.emoji,
      image = excluded.image,
      tone = excluded.tone,
      badge = excluded.badge,
      origin = excluded.origin,
      active = 1
  `);

  const upsertBasket = db.prepare(`
    INSERT INTO baskets (id, name, description, price, capacity, emoji, image, tone, best_for, active)
    VALUES (@id, @name, @description, @price, @capacity, @emoji, @image, @tone, @bestFor, 1)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      description = excluded.description,
      price = excluded.price,
      capacity = excluded.capacity,
      emoji = excluded.emoji,
      image = excluded.image,
      tone = excluded.tone,
      best_for = excluded.best_for,
      active = 1
  `);

  db.transaction(() => {
    for (const item of ITEMS) {
      upsertItem.run({ ...item, badge: item.badge ?? null });
    }
    for (const basket of BASKET_BASES) {
      upsertBasket.run(basket);
    }
  })();
}

export function getDb(): Database.Database {
  const globalForDb = globalThis as GlobalWithDb;
  if (!globalForDb.__sanyuGiftsDb) {
    globalForDb.__sanyuGiftsDb = createDb();
  }
  return globalForDb.__sanyuGiftsDb;
}

export type ItemRow = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  points: number;
  emoji: string;
  image: string;
  tone: string;
  badge: string | null;
  origin: string;
  active: number;
};

export type BasketRow = {
  id: string;
  name: string;
  description: string;
  price: number;
  capacity: number;
  emoji: string;
  image: string;
  tone: string;
  best_for: string;
  active: number;
};

export type QuoteRow = {
  tracking_id: string;
  amount: number;
  currency: string;
  distance_meters: number;
  duration_seconds: number;
  expires_at: string;
  address: string;
  area_id: string;
  area_name: string;
  landmark: string;
  lat: number;
  lng: number;
  provider_mode: string;
  created_at: string;
};

export type OrderRow = {
  id: string;
  reference: string;
  status: string;
  provider_status: string | null;
  provider_mode: string;
  payment_method: string;
  payment_status: string;
  subtotal: number;
  delivery_fee: number;
  wrap_fee: number;
  total: number;
  basket_base_id: string;
  basket_name: string;
  basket_capacity: number;
  note: string;
  gift_wrap: number;
  sender_name: string;
  sender_phone: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_email: string | null;
  area_name: string;
  landmark: string;
  address: string;
  lat: number;
  lng: number;
  tracking_id: string | null;
  tracking_url: string | null;
  driver_json: string | null;
  delivery_status: string | null;
  delivery_code_status: string | null;
  last_lat: number | null;
  last_lng: number | null;
  dispatch_error: string | null;
  created_at: string;
  dispatched_at: string | null;
  updated_at: string;
  last_synced_at: string | null;
};

export type OrderItemRow = {
  id: number;
  order_id: string;
  item_id: string;
  name: string;
  price: number;
  qty: number;
  points: number;
  emoji: string;
  image: string;
};

export type OrderEventRow = {
  id: number;
  order_id: string;
  status: string;
  label: string;
  source: string;
  event_timestamp: string;
  created_at: string;
};
