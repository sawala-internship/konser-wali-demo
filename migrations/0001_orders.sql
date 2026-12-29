-- Safe to run again: local databases that applied this schema under its earlier
-- file name run it once more. Existing tables, orders and stock stay untouched.

-- Tickets left per category. The CHECK keeps stock from going negative.
CREATE TABLE IF NOT EXISTS ticket_stock (
  concert   TEXT    NOT NULL,
  category  TEXT    NOT NULL,
  remaining INTEGER NOT NULL CHECK (remaining >= 0),
  PRIMARY KEY (concert, category)
);

CREATE TABLE IF NOT EXISTS orders (
  id         TEXT    PRIMARY KEY,
  total      INTEGER NOT NULL CHECK (total > 0),
  status     TEXT    NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'paid', 'expired')),
  hold_until INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS orders_by_status ON orders (status, hold_until);

CREATE TABLE IF NOT EXISTS order_items (
  order_id TEXT    NOT NULL REFERENCES orders (id),
  concert  TEXT    NOT NULL,
  category TEXT    NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 4),
  PRIMARY KEY (order_id, category),
  FOREIGN KEY (concert, category) REFERENCES ticket_stock (concert, category)
);

-- Demo stock, matching the statuses in src/features/concerts/data/concerts.ts.
INSERT INTO ticket_stock (concert, category, remaining) VALUES
  ('jakarta',  'festival',       500),
  ('jakarta',  'tribun-vip',      20),
  ('jakarta',  'tribun-reguler',   0),
  ('bandung',  'festival',        20),
  ('bandung',  'tribun-vip',       0),
  ('surabaya', 'festival',         0)
ON CONFLICT (concert, category) DO NOTHING;
