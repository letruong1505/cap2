// Bảng cho phụ huynh nhiều con: hồ sơ từng con, đơn gán cho con nào, và các lần gỡ máy.
// Tạo khi dùng lần đầu nên không cần chạy db:init; schema.sql có cùng định nghĩa.
const DDL = [
  'CREATE TABLE IF NOT EXISTS parent_children (cid TEXT PRIMARY KEY, phone TEXT NOT NULL, name TEXT NOT NULL, ccode TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS idx_parent_children_phone ON parent_children (phone)',
  'CREATE TABLE IF NOT EXISTS child_orders (code TEXT PRIMARY KEY, cid TEXT NOT NULL, assigned_at TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS idx_child_orders_cid ON child_orders (cid)',
  'CREATE TABLE IF NOT EXISTS parent_phone_links (phone TEXT NOT NULL, other TEXT NOT NULL, linked_at TEXT NOT NULL, PRIMARY KEY (phone, other))',
  'CREATE TABLE IF NOT EXISTS slot_releases (code TEXT NOT NULL, platform TEXT NOT NULL, machine TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (code, platform, machine))',
];
const ready = new WeakMap();
export function ensureKids(db) {
  if (!ready.has(db)) ready.set(db, (async () => { for (const q of DDL) await db.prepare(q).run(); })().catch((e) => { ready.delete(db); throw e; }));
  return ready.get(db);
}

// Máy đã bị phụ huynh gỡ khỏi đơn và hiện không giữ chỗ nào của đơn đó: coi như đơn bị thu hồi trên máy này.
export async function releasedFrom(db, code, machine) {
  await ensureKids(db);
  const r = await db.prepare('SELECT 1 AS x FROM slot_releases WHERE code = ?1 AND machine = ?2').bind(code, machine).first();
  if (!r) return false;
  const holds = await db.prepare('SELECT 1 AS x FROM order_devices WHERE code = ?1 AND machine = ?2').bind(code, machine).first();
  return !holds;
}

// Các số điện thoại phụ huynh dùng chung: số chính trước, rồi các số đã gắn (đơn mua bằng số khác, phụ huynh đã chứng minh bằng mã đơn + số đó).
export async function phonesOf(db, phone) {
  await ensureKids(db);
  const rows = (await db.prepare('SELECT other FROM parent_phone_links WHERE phone = ?1 ORDER BY linked_at').bind(phone).all()).results;
  return [phone, ...rows.map((r) => r.other).filter((x) => x !== phone)];
}

// Con được gán cho đơn (nếu có).
export async function childOf(db, code) {
  await ensureKids(db);
  const r = await db.prepare('SELECT cid FROM child_orders WHERE code = ?1').bind(code).first();
  return r ? r.cid : null;
}
