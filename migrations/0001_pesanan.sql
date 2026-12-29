-- Sisa tiket per kategori. CHECK menjaga stok tidak pernah minus.
CREATE TABLE ticket_stock (
  concert   TEXT    NOT NULL,
  category  TEXT    NOT NULL,
  remaining INTEGER NOT NULL CHECK (remaining >= 0),
  PRIMARY KEY (concert, category)
);

CREATE TABLE orders (
  id         TEXT    PRIMARY KEY,
  total      INTEGER NOT NULL CHECK (total > 0),
  status     TEXT    NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'paid', 'expired')),
  hold_until INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX orders_by_status ON orders (status, hold_until);

CREATE TABLE order_items (
  order_id TEXT    NOT NULL REFERENCES orders (id),
  concert  TEXT    NOT NULL,
  category TEXT    NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 4),
  PRIMARY KEY (order_id, category),
  FOREIGN KEY (concert, category) REFERENCES ticket_stock (concert, category)
);

-- Stok contoh, mengikuti status di src/features/concerts/data/concerts.ts.
INSERT INTO ticket_stock (concert, category, remaining) VALUES
  ('jakarta',  'festival',       500),
  ('jakarta',  'tribun-vip',      20),
  ('jakarta',  'tribun-reguler',   0),
  ('bandung',  'festival',        20),
  ('bandung',  'tribun-vip',       0),
  ('surabaya', 'festival',         0);
