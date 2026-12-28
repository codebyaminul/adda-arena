-- All 16 tables of Adda Arena.
-- "npm run seed" runs this file. It deletes the old tables first, then makes new ones.
-- The order matters: a table must exist before another table can point to it.

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS users, zones, seats, slots, games, coupons, bookings, booking_seats,
  transactions, reviews, wishlist, squads, squad_members, messages, tournaments, tournament_teams;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------- PEOPLE ----------

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(60)  NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  phone         VARCHAR(20)  NOT NULL,
  password_hash VARCHAR(100) NOT NULL,              -- never the real password
  role          ENUM('player', 'manager', 'admin') NOT NULL DEFAULT 'player',
  points        INT NOT NULL DEFAULT 0
);

-- ---------- THE CAFÉ ----------

CREATE TABLE zones (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(40) NOT NULL,
  price_day     INT NOT NULL,                       -- taka for one slot before 6 PM
  price_night   INT NOT NULL,                       -- taka for one slot from 6 PM
  weekend_extra INT NOT NULL DEFAULT 0              -- added on Friday and Saturday
);

CREATE TABLE seats (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  zone_id INT NOT NULL,
  label   VARCHAR(20) NOT NULL UNIQUE,              -- for example PC-07
  FOREIGN KEY (zone_id) REFERENCES zones(id)
);

CREATE TABLE slots (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  start_time TIME NOT NULL,
  end_time   TIME NOT NULL
);

CREATE TABLE games (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  zone_id     INT NOT NULL,
  name        VARCHAR(80)  NOT NULL,
  genre       VARCHAR(40)  NOT NULL,
  team_size   INT NOT NULL,                         -- players in one squad or match
  photo       VARCHAR(200) NOT NULL,
  description VARCHAR(500) NOT NULL,
  is_active   TINYINT(1) NOT NULL DEFAULT 1,        -- 0 means "deleted", history stays
  FOREIGN KEY (zone_id) REFERENCES zones(id)
);

CREATE TABLE coupons (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(20) NOT NULL UNIQUE,
  percent_off INT NOT NULL,
  expires_on  DATE NOT NULL,
  is_active   TINYINT(1) NOT NULL DEFAULT 1
);

-- ---------- BOOKING AND MONEY ----------

CREATE TABLE bookings (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  code          VARCHAR(12) NOT NULL UNIQUE,        -- shown as the QR code
  user_id       INT NULL,                           -- empty for walk-in customers
  slot_id       INT NOT NULL,
  coupon_id     INT NULL,
  play_date     DATE NOT NULL,
  type          ENUM('online', 'walk_in', 'block') NOT NULL DEFAULT 'online',
  status        ENUM('pending', 'confirmed', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  customer_name VARCHAR(60) NULL,                   -- walk-in name, or why a seat is blocked
  total         INT NOT NULL,                       -- final price after discount
  points_used   INT NOT NULL DEFAULT 0,
  hold_until    DATETIME NULL,                      -- unpaid bookings end at this time
  checked_in_at DATETIME NULL,
  FOREIGN KEY (user_id)   REFERENCES users(id),
  FOREIGN KEY (slot_id)   REFERENCES slots(id),
  FOREIGN KEY (coupon_id) REFERENCES coupons(id)
);

CREATE TABLE booking_seats (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  seat_id    INT NOT NULL,
  play_date  DATE NOT NULL,
  slot_id    INT NOT NULL,
  price      INT NOT NULL,                          -- price on the day it was booked
  is_active  TINYINT(1) NULL DEFAULT 1,             -- 1 = seat is taken, NULL = cancelled
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  FOREIGN KEY (seat_id)    REFERENCES seats(id),
  FOREIGN KEY (slot_id)    REFERENCES slots(id),
  -- FR-11: this one line stops double-booking.
  -- NULL values never clash, so a cancelled row does not block the seat.
  UNIQUE KEY one_active_booking (seat_id, play_date, slot_id, is_active)
);

CREATE TABLE transactions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  booking_id  INT NOT NULL,
  type        ENUM('payment', 'refund') NOT NULL,
  amount      INT NOT NULL,
  method      ENUM('online', 'cash') NOT NULL,
  gateway_ref VARCHAR(60) NULL UNIQUE,              -- our id for this payment at the gateway
  status      ENUM('pending', 'success', 'failed') NOT NULL DEFAULT 'pending',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id)
);

CREATE TABLE reviews (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL UNIQUE,                   -- one review per booking
  game_id    INT NOT NULL,
  stars      INT NOT NULL CHECK (stars BETWEEN 1 AND 5),
  comment    VARCHAR(500) NOT NULL,
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  FOREIGN KEY (game_id)    REFERENCES games(id)
);

CREATE TABLE wishlist (
  user_id INT NOT NULL,
  game_id INT NOT NULL,
  PRIMARY KEY (user_id, game_id),                   -- a game can be saved only once
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (game_id) REFERENCES games(id)
);

-- ---------- PLAYING TOGETHER ----------

CREATE TABLE squads (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  game_id   INT NOT NULL,
  slot_id   INT NOT NULL,
  play_date DATE NOT NULL,
  status    ENUM('open', 'full', 'closed') NOT NULL DEFAULT 'open',
  FOREIGN KEY (game_id) REFERENCES games(id),
  FOREIGN KEY (slot_id) REFERENCES slots(id)
);

CREATE TABLE squad_members (
  squad_id  INT NOT NULL,
  user_id   INT NOT NULL,
  joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (squad_id, user_id),
  FOREIGN KEY (squad_id) REFERENCES squads(id),
  FOREIGN KEY (user_id)  REFERENCES users(id)
);

CREATE TABLE messages (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  squad_id INT NOT NULL,
  user_id  INT NOT NULL,
  text     VARCHAR(300) NOT NULL,
  sent_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (squad_id) REFERENCES squads(id),
  FOREIGN KEY (user_id)  REFERENCES users(id)
);

CREATE TABLE tournaments (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  game_id   INT NOT NULL,
  title     VARCHAR(80) NOT NULL,
  starts_at DATETIME NOT NULL,
  max_teams INT NOT NULL,
  entry_fee INT NOT NULL DEFAULT 0,                 -- paid at the café desk
  prize     VARCHAR(100) NOT NULL,
  status    ENUM('open', 'finished', 'cancelled') NOT NULL DEFAULT 'open',
  FOREIGN KEY (game_id) REFERENCES games(id)
);

CREATE TABLE tournament_teams (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  tournament_id INT NOT NULL,
  captain_id    INT NOT NULL,
  team_name     VARCHAR(40) NOT NULL,
  status        ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  fee_paid      TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY one_team_per_captain (tournament_id, captain_id),
  UNIQUE KEY one_team_name (tournament_id, team_name),
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id),
  FOREIGN KEY (captain_id)    REFERENCES users(id)
);
