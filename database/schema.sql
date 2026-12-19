-- ============================================================================
-- RailSeat Database Schema (MySQL 8.0+)
-- Normalized relational schema for simulated Indian Railway ticket booking
-- ============================================================================

CREATE DATABASE IF NOT EXISTS railseat
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE railseat;

-- ----------------------------------------------------------------------------
-- 1. Users (Passengers & Admins)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone         VARCHAR(20)  NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'USER',
  created_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT chk_users_role CHECK (role IN ('USER', 'ADMIN'))
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Railway Stations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stations (
  id    BIGINT AUTO_INCREMENT PRIMARY KEY,
  code  VARCHAR(10)  NOT NULL,
  name  VARCHAR(120) NOT NULL,
  city  VARCHAR(80)  NOT NULL,
  state VARCHAR(80)  NOT NULL,
  CONSTRAINT uq_stations_code UNIQUE (code)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Trains
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS trains (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  train_number VARCHAR(10)  NOT NULL,
  name         VARCHAR(120) NOT NULL,
  train_type   VARCHAR(30)  NOT NULL,
  running_days VARCHAR(40)  NOT NULL DEFAULT 'MON,TUE,WED,THU,FRI,SAT,SUN',
  active       BOOLEAN      NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_trains_number UNIQUE (train_number),
  CONSTRAINT chk_trains_type CHECK (train_type IN ('RAJDHANI', 'SHATABDI', 'DURONTO', 'SUPERFAST', 'EXPRESS'))
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Train Routes (Ordered Stops for Segment-Aware Search & Availability)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS train_routes (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  train_id       BIGINT NOT NULL,
  station_id     BIGINT NOT NULL,
  stop_order     INT    NOT NULL,
  arrival_time   TIME   NULL,
  departure_time TIME   NULL,
  day_offset     INT    NOT NULL DEFAULT 0,
  distance_km    INT    NOT NULL DEFAULT 0,
  CONSTRAINT fk_routes_train   FOREIGN KEY (train_id)   REFERENCES trains(id)   ON DELETE CASCADE,
  CONSTRAINT fk_routes_station FOREIGN KEY (station_id) REFERENCES stations(id) ON DELETE RESTRICT,
  CONSTRAINT uq_routes_train_order   UNIQUE (train_id, stop_order),
  CONSTRAINT uq_routes_train_station UNIQUE (train_id, station_id),
  CONSTRAINT chk_routes_order CHECK (stop_order >= 1),
  CONSTRAINT chk_routes_dist  CHECK (distance_km >= 0)
) ENGINE=InnoDB;

CREATE INDEX idx_train_routes_station_train
  ON train_routes (station_id, train_id, stop_order);

-- ----------------------------------------------------------------------------
-- 5. Coach Classes (1A, 2A, 3A, SL, CC)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS coach_classes (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  code            VARCHAR(10)   NOT NULL,
  name            VARCHAR(60)   NOT NULL,
  base_fare_per_km DECIMAL(8,2) NOT NULL,
  min_fare        DECIMAL(10,2) NOT NULL,
  berths_per_bay  INT           NOT NULL,
  description     VARCHAR(255)  NULL,
  CONSTRAINT uq_coach_classes_code UNIQUE (code)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. Coaches Attached to Trains
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS coaches (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  train_id       BIGINT      NOT NULL,
  coach_class_id BIGINT      NOT NULL,
  coach_code     VARCHAR(10) NOT NULL,
  coach_order    INT         NOT NULL,
  total_berths   INT         NOT NULL,
  CONSTRAINT fk_coaches_train FOREIGN KEY (train_id)       REFERENCES trains(id)        ON DELETE CASCADE,
  CONSTRAINT fk_coaches_class FOREIGN KEY (coach_class_id) REFERENCES coach_classes(id) ON DELETE RESTRICT,
  CONSTRAINT uq_coaches_train_code UNIQUE (train_id, coach_code)
) ENGINE=InnoDB;

CREATE INDEX idx_coaches_train_class
  ON coaches (train_id, coach_class_id, coach_order);

-- ----------------------------------------------------------------------------
-- 7. Individual Berths / Seats in Each Coach
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS berths (
  id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
  coach_id           BIGINT      NOT NULL,
  berth_number       INT         NOT NULL,
  berth_label        VARCHAR(10) NOT NULL,
  berth_type         VARCHAR(15) NOT NULL,
  bay_number         INT         NOT NULL,
  position_in_bay    INT         NOT NULL,
  is_window          BOOLEAN     NOT NULL DEFAULT FALSE,
  operational_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  CONSTRAINT fk_berths_coach FOREIGN KEY (coach_id) REFERENCES coaches(id) ON DELETE CASCADE,
  CONSTRAINT uq_berths_coach_num UNIQUE (coach_id, berth_number),
  CONSTRAINT chk_berths_type CHECK (berth_type IN ('LB', 'MB', 'UB', 'SL', 'SU', 'WS', 'MS', 'AS')),
  CONSTRAINT chk_berths_op_status CHECK (operational_status IN ('ACTIVE', 'UNAVAILABLE'))
) ENGINE=InnoDB;

CREATE INDEX idx_berths_coach_bay
  ON berths (coach_id, bay_number, position_in_bay);

-- ----------------------------------------------------------------------------
-- 8. Temporary Seat Locks (Cinema-Style Seat Hold During Checkout)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS seat_locks (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  train_id        BIGINT      NOT NULL,
  coach_id        BIGINT      NOT NULL,
  berth_id        BIGINT      NOT NULL,
  user_id         BIGINT      NOT NULL,
  journey_date    DATE        NOT NULL,
  from_stop_order INT         NOT NULL,
  to_stop_order   INT         NOT NULL,
  lock_token      VARCHAR(64) NOT NULL,
  expires_at      DATETIME(6) NOT NULL,
  created_at      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT fk_locks_train FOREIGN KEY (train_id) REFERENCES trains(id)  ON DELETE CASCADE,
  CONSTRAINT fk_locks_coach FOREIGN KEY (coach_id) REFERENCES coaches(id) ON DELETE CASCADE,
  CONSTRAINT fk_locks_berth FOREIGN KEY (berth_id) REFERENCES berths(id)  ON DELETE CASCADE,
  CONSTRAINT fk_locks_user  FOREIGN KEY (user_id)  REFERENCES users(id)   ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_seat_locks_lookup
  ON seat_locks (coach_id, journey_date, expires_at);

CREATE INDEX idx_seat_locks_token
  ON seat_locks (lock_token);

-- ----------------------------------------------------------------------------
-- 9. Bookings
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  pnr             VARCHAR(12)    NOT NULL,
  user_id         BIGINT         NOT NULL,
  train_id        BIGINT         NOT NULL,
  coach_id        BIGINT         NOT NULL,
  from_station_id BIGINT         NOT NULL,
  to_station_id   BIGINT         NOT NULL,
  from_stop_order INT            NOT NULL,
  to_stop_order   INT            NOT NULL,
  journey_date    DATE           NOT NULL,
  booking_status  VARCHAR(20)    NOT NULL DEFAULT 'CONFIRMED',
  total_fare      DECIMAL(10,2)  NOT NULL,
  contact_email   VARCHAR(150)   NOT NULL,
  contact_phone   VARCHAR(20)    NOT NULL,
  created_at      DATETIME(6)    NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  cancelled_at    DATETIME(6)    NULL,
  CONSTRAINT uq_bookings_pnr UNIQUE (pnr),
  CONSTRAINT fk_bookings_user         FOREIGN KEY (user_id)         REFERENCES users(id)    ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_train        FOREIGN KEY (train_id)        REFERENCES trains(id)   ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_coach        FOREIGN KEY (coach_id)        REFERENCES coaches(id)  ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_from_station FOREIGN KEY (from_station_id) REFERENCES stations(id) ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_to_station   FOREIGN KEY (to_station_id)   REFERENCES stations(id) ON DELETE RESTRICT,
  CONSTRAINT chk_bookings_status CHECK (booking_status IN ('CONFIRMED', 'CANCELLED', 'PENDING_PAYMENT'))
) ENGINE=InnoDB;

CREATE INDEX idx_bookings_user
  ON bookings (user_id, created_at);

CREATE INDEX idx_bookings_coach_date
  ON bookings (coach_id, journey_date, booking_status);

-- ----------------------------------------------------------------------------
-- 10. Booking Passengers (One Row Per Selected Berth)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS booking_passengers (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_id       BIGINT        NOT NULL,
  berth_id         BIGINT        NOT NULL,
  passenger_name   VARCHAR(100)  NOT NULL,
  age              INT           NOT NULL,
  gender           VARCHAR(15)   NOT NULL,
  fare             DECIMAL(10,2) NOT NULL,
  passenger_status VARCHAR(20)   NOT NULL DEFAULT 'CONFIRMED',
  CONSTRAINT fk_passengers_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  CONSTRAINT fk_passengers_berth   FOREIGN KEY (berth_id)   REFERENCES berths(id)   ON DELETE RESTRICT,
  CONSTRAINT chk_passengers_gender CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
  CONSTRAINT chk_passengers_status CHECK (passenger_status IN ('CONFIRMED', 'CANCELLED')),
  CONSTRAINT chk_passengers_age    CHECK (age >= 1 AND age <= 120)
) ENGINE=InnoDB;

CREATE INDEX idx_booking_passengers_berth
  ON booking_passengers (berth_id, booking_id);

-- ----------------------------------------------------------------------------
-- 11. Simulated Payments
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_id      BIGINT        NOT NULL,
  transaction_ref VARCHAR(64)   NOT NULL,
  payment_method  VARCHAR(30)   NOT NULL,
  amount          DECIMAL(10,2) NOT NULL,
  payment_status  VARCHAR(20)   NOT NULL,
  paid_at         DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  CONSTRAINT uq_payments_tx_ref UNIQUE (transaction_ref),
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  CONSTRAINT chk_payments_method CHECK (payment_method IN ('UPI', 'CARD', 'NETBANKING', 'WALLET')),
  CONSTRAINT chk_payments_status CHECK (payment_status IN ('SUCCESS', 'FAILED', 'REFUNDED'))
) ENGINE=InnoDB;
