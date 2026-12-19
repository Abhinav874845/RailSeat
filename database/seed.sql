-- ============================================================================
-- RailSeat Sample Seed Data (MySQL 8.0+)
-- Simulated Indian Railway stations, trains, routes, coaches, berths & bookings
-- ============================================================================

USE railseat;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE payments;
TRUNCATE TABLE booking_passengers;
TRUNCATE TABLE bookings;
TRUNCATE TABLE seat_locks;
TRUNCATE TABLE berths;
TRUNCATE TABLE coaches;
TRUNCATE TABLE coach_classes;
TRUNCATE TABLE train_routes;
TRUNCATE TABLE trains;
TRUNCATE TABLE stations;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. Demo Users (demo@railseat.in / demo123, admin@railseat.in / admin123)
-- ----------------------------------------------------------------------------
INSERT INTO users (id, full_name, email, password_hash, phone, role) VALUES
(1, 'Aarav Sharma',   'demo@railseat.in',  '$2a$10$uDuCe/Qw4PvFx3yv6GKpEey5HsXnilCKeJl413WJQx49KUnL21CS2', '9876543210', 'USER'),
(2, 'Priya Nair',     'priya@railseat.in', '$2a$10$uDuCe/Qw4PvFx3yv6GKpEey5HsXnilCKeJl413WJQx49KUnL21CS2', '9876501234', 'USER'),
(3, 'RailSeat Admin', 'admin@railseat.in', '$2a$10$biGrLnbugT8/wOa9H3kqWOqL6vShqQynmMy5UkBpMNCkyFea6I7Zm', '9999900000', 'ADMIN');

-- ----------------------------------------------------------------------------
-- 2. Railway Stations (18 Major Indian Stations)
-- ----------------------------------------------------------------------------
INSERT INTO stations (id, code, name, city, state) VALUES
(1,  'NDLS', 'New Delhi Railway Station',        'New Delhi',  'Delhi'),
(2,  'MMCT', 'Mumbai Central',                   'Mumbai',     'Maharashtra'),
(3,  'BVI',  'Borivali',                         'Mumbai',     'Maharashtra'),
(4,  'ST',   'Surat',                            'Surat',      'Gujarat'),
(5,  'BRC',  'Vadodara Junction',                'Vadodara',   'Gujarat'),
(6,  'RTM',  'Ratlam Junction',                  'Ratlam',     'Madhya Pradesh'),
(7,  'KOTA', 'Kota Junction',                    'Kota',       'Rajasthan'),
(8,  'AGC',  'Agra Cantt',                       'Agra',       'Uttar Pradesh'),
(9,  'GWL',  'Gwalior Junction',                 'Gwalior',    'Madhya Pradesh'),
(10, 'VGLJ', 'Virangana Lakshmibai Jhansi',      'Jhansi',     'Uttar Pradesh'),
(11, 'RKMP', 'Rani Kamalapati',                  'Bhopal',     'Madhya Pradesh'),
(12, 'CNB',  'Kanpur Central',                   'Kanpur',     'Uttar Pradesh'),
(13, 'PRYJ', 'Prayagraj Junction',               'Prayagraj',  'Uttar Pradesh'),
(14, 'HWH',  'Howrah Junction',                  'Kolkata',    'West Bengal'),
(15, 'PUNE', 'Pune Junction',                    'Pune',       'Maharashtra'),
(16, 'SBC',  'KSR Bengaluru City Junction',      'Bengaluru',  'Karnataka'),
(17, 'MAS',  'MGR Chennai Central',              'Chennai',    'Tamil Nadu'),
(18, 'ADI',  'Ahmedabad Junction',               'Ahmedabad',  'Gujarat');

-- ----------------------------------------------------------------------------
-- 3. Coach Classes
-- ----------------------------------------------------------------------------
INSERT INTO coach_classes (id, code, name, base_fare_per_km, min_fare, berths_per_bay, description) VALUES
(1, '1A', 'First AC',     3.60, 950.00, 4, 'Private 4-berth & 2-berth lockable cabins with complimentary meals'),
(2, '2A', 'AC 2 Tier',    2.20, 650.00, 6, 'Spacious 2-tier air-conditioned bays with privacy curtains'),
(3, '3A', 'AC 3 Tier',    1.55, 480.00, 8, 'Comfortable 3-tier AC sleeper bays with charging points'),
(4, 'SL', 'Sleeper',      0.65, 180.00, 8, 'Classic non-AC 3-tier sleeper coaches for budget travel'),
(5, 'CC', 'AC Chair Car', 1.45, 380.00, 5, 'Reclining 3+2 air-conditioned seating for daytime intercity routes');

-- ----------------------------------------------------------------------------
-- 4. Trains (10 Simulated Express / Rajdhani / Shatabdi / Duronto Trains)
-- ----------------------------------------------------------------------------
INSERT INTO trains (id, train_number, name, train_type, running_days, active) VALUES
(1,  '12952', 'Mumbai Rajdhani Express',       'RAJDHANI',  'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE),
(2,  '12951', 'New Delhi Rajdhani Express',    'RAJDHANI',  'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE),
(3,  '12954', 'August Kranti Rajdhani',        'RAJDHANI',  'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE),
(4,  '12002', 'Bhopal Shatabdi Express',       'SHATABDI',  'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE),
(5,  '12302', 'Howrah Rajdhani Express',       'RAJDHANI',  'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE),
(6,  '12124', 'Deccan Queen Express',          'SUPERFAST', 'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE),
(7,  '12904', 'Golden Temple Mail',            'SUPERFAST', 'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE),
(8,  '12627', 'Karnataka Express',             'SUPERFAST', 'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE),
(9,  '12958', 'Swarna Jayanti Rajdhani',       'RAJDHANI',  'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE),
(10, '12269', 'Chennai Central Duronto',       'DURONTO',   'MON,TUE,WED,THU,FRI,SAT,SUN', TRUE);

-- ----------------------------------------------------------------------------
-- 5. Train Routes (Ordered Segments)
-- ----------------------------------------------------------------------------
INSERT INTO train_routes (train_id, station_id, stop_order, arrival_time, departure_time, day_offset, distance_km) VALUES
-- 12952 Mumbai Rajdhani (NDLS -> MMCT)
(1, 1, 1, NULL,       '16:55:00', 0, 0),
(1, 7, 2, '21:30:00', '21:40:00', 0, 465),
(1, 6, 3, '00:42:00', '00:45:00', 1, 731),
(1, 5, 4, '03:50:00', '04:00:00', 1, 994),
(1, 4, 5, '05:30:00', '05:35:00', 1, 1123),
(1, 3, 6, '07:55:00', '07:58:00', 1, 1356),
(1, 2, 7, '08:35:00', NULL,       1, 1386),

-- 12951 New Delhi Rajdhani (MMCT -> NDLS)
(2, 2, 1, NULL,       '17:00:00', 0, 0),
(2, 4, 2, '19:40:00', '19:45:00', 0, 263),
(2, 5, 3, '21:05:00', '21:15:00', 0, 392),
(2, 6, 4, '00:25:00', '00:28:00', 1, 655),
(2, 7, 5, '03:15:00', '03:25:00', 1, 921),
(2, 1, 6, '08:32:00', NULL,       1, 1386),

-- 12954 August Kranti Rajdhani (NDLS -> MMCT)
(3, 1, 1, NULL,       '17:15:00', 0, 0),
(3, 7, 2, '22:10:00', '22:20:00', 0, 465),
(3, 5, 3, '04:30:00', '04:40:00', 1, 994),
(3, 4, 4, '06:15:00', '06:20:00', 1, 1123),
(3, 2, 5, '10:05:00', NULL,       1, 1386),

-- 12002 Bhopal Shatabdi (NDLS -> RKMP)
(4, 1,  1, NULL,       '06:00:00', 0, 0),
(4, 8,  2, '07:50:00', '07:55:00', 0, 195),
(4, 9,  3, '09:15:00', '09:20:00', 0, 313),
(4, 10, 4, '10:35:00', '10:43:00', 0, 410),
(4, 11, 5, '14:25:00', NULL,       0, 701),

-- 12302 Howrah Rajdhani (NDLS -> HWH)
(5, 1,  1, NULL,       '16:50:00', 0, 0),
(5, 12, 2, '21:30:00', '21:35:00', 0, 440),
(5, 13, 3, '23:35:00', '23:40:00', 0, 635),
(5, 14, 4, '09:55:00', NULL,       1, 1450),

-- 12124 Deccan Queen (PUNE -> MMCT)
(6, 15, 1, NULL,       '07:15:00', 0, 0),
(6, 2,  2, '10:25:00', NULL,       0, 192),

-- 12904 Golden Temple Mail (NDLS -> MMCT)
(7, 1, 1, NULL,       '04:00:00', 0, 0),
(7, 7, 2, '10:10:00', '10:20:00', 0, 465),
(7, 5, 3, '18:10:00', '18:20:00', 0, 994),
(7, 4, 4, '20:05:00', '20:10:00', 0, 1123),
(7, 2, 5, '23:35:00', NULL,       0, 1386),

-- 12627 Karnataka Express (SBC -> NDLS)
(8, 16, 1, NULL,       '19:20:00', 0, 0),
(8, 15, 2, '11:40:00', '11:50:00', 1, 890),
(8, 11, 3, '01:20:00', '01:30:00', 2, 1690),
(8, 8,  4, '06:15:00', '06:20:00', 2, 2205),
(8, 1,  5, '09:00:00', NULL,       2, 2400),

-- 12958 Swarna Jayanti Rajdhani (ADI -> NDLS)
(9, 18, 1, NULL,       '17:45:00', 0, 0),
(9, 7,  2, '01:15:00', '01:25:00', 1, 520),
(9, 1,  3, '07:30:00', NULL,       1, 935),

-- 12269 Chennai Central Duronto (MAS -> NDLS)
(10, 17, 1, NULL,       '06:40:00', 0, 0),
(10, 11, 2, '02:10:00', '02:20:00', 1, 1480),
(10, 1,  3, '10:40:00', NULL,       1, 2180);

-- ----------------------------------------------------------------------------
-- 6. Coaches Attached to Trains
-- ----------------------------------------------------------------------------
INSERT INTO coaches (id, train_id, coach_class_id, coach_code, coach_order, total_berths) VALUES
-- Train 1: 12952 Mumbai Rajdhani
(1,  1, 1, 'H1', 1, 24),
(2,  1, 2, 'A1', 2, 48),
(3,  1, 2, 'A2', 3, 48),
(4,  1, 3, 'B1', 4, 72),
(5,  1, 3, 'B2', 5, 72),
-- Train 2: 12951 New Delhi Rajdhani
(6,  2, 1, 'H1', 1, 24),
(7,  2, 2, 'A1', 2, 48),
(8,  2, 3, 'B1', 3, 72),
(9,  2, 3, 'B2', 4, 72),
-- Train 3: 12954 August Kranti Rajdhani
(10, 3, 2, 'A1', 1, 48),
(11, 3, 3, 'B1', 2, 72),
(12, 3, 3, 'B2', 3, 72),
-- Train 4: 12002 Bhopal Shatabdi
(13, 4, 5, 'C1', 1, 60),
(14, 4, 5, 'C2', 2, 60),
-- Train 5: 12302 Howrah Rajdhani
(15, 5, 1, 'H1', 1, 24),
(16, 5, 2, 'A1', 2, 48),
(17, 5, 3, 'B1', 3, 72),
-- Train 6: 12124 Deccan Queen
(18, 6, 5, 'C1', 1, 60),
(19, 6, 5, 'C2', 2, 60),
(20, 6, 4, 'S1', 3, 72),
-- Train 7: 12904 Golden Temple Mail
(21, 7, 2, 'A1', 1, 48),
(22, 7, 3, 'B1', 2, 72),
(23, 7, 4, 'S1', 3, 72),
(24, 7, 4, 'S2', 4, 72),
-- Train 8: 12627 Karnataka Express
(25, 8, 2, 'A1', 1, 48),
(26, 8, 3, 'B1', 2, 72),
(27, 8, 4, 'S1', 3, 72),
(28, 8, 4, 'S2', 4, 72),
-- Train 9: 12958 Swarna Jayanti Rajdhani
(29, 9, 1, 'H1', 1, 24),
(30, 9, 2, 'A1', 2, 48),
(31, 9, 3, 'B1', 3, 72),
-- Train 10: 12269 Chennai Central Duronto
(32, 10, 2, 'A1', 1, 48),
(33, 10, 3, 'B1', 2, 72),
(34, 10, 4, 'S1', 3, 72);

-- ----------------------------------------------------------------------------
-- 7. Realistic Indian Railway Berth Layouts Generated via Recursive CTE
-- ----------------------------------------------------------------------------
INSERT INTO berths (coach_id, berth_number, berth_label, berth_type, bay_number, position_in_bay, is_window, operational_status)
WITH RECURSIVE seq(n) AS (
  SELECT 1
  UNION ALL
  SELECT n + 1 FROM seq WHERE n < 72
)
SELECT
  c.id AS coach_id,
  s.n  AS berth_number,
  CAST(s.n AS CHAR(10)) AS berth_label,
  CASE cc.code
    WHEN '1A' THEN
      CASE ((s.n - 1) % 4) + 1
        WHEN 1 THEN 'LB'
        WHEN 2 THEN 'UB'
        WHEN 3 THEN 'LB'
        ELSE 'UB'
      END
    WHEN '2A' THEN
      CASE ((s.n - 1) % 6) + 1
        WHEN 1 THEN 'LB'
        WHEN 2 THEN 'UB'
        WHEN 3 THEN 'LB'
        WHEN 4 THEN 'UB'
        WHEN 5 THEN 'SL'
        ELSE 'SU'
      END
    WHEN 'CC' THEN
      CASE ((s.n - 1) % 5) + 1
        WHEN 1 THEN 'WS'
        WHEN 2 THEN 'MS'
        WHEN 3 THEN 'AS'
        WHEN 4 THEN 'AS'
        ELSE 'WS'
      END
    ELSE -- 3A & SL (8 berths per bay)
      CASE ((s.n - 1) % 8) + 1
        WHEN 1 THEN 'LB'
        WHEN 2 THEN 'MB'
        WHEN 3 THEN 'UB'
        WHEN 4 THEN 'LB'
        WHEN 5 THEN 'MB'
        WHEN 6 THEN 'UB'
        WHEN 7 THEN 'SL'
        ELSE 'SU'
      END
  END AS berth_type,
  ((s.n - 1) DIV cc.berths_per_bay) + 1 AS bay_number,
  ((s.n - 1) % cc.berths_per_bay) + 1   AS position_in_bay,
  CASE cc.code
    WHEN '1A' THEN ((s.n - 1) % 4) + 1 IN (1, 3)
    WHEN '2A' THEN ((s.n - 1) % 6) + 1 IN (1, 3, 5, 6)
    WHEN 'CC' THEN ((s.n - 1) % 5) + 1 IN (1, 5)
    ELSE ((s.n - 1) % 8) + 1 IN (1, 4, 7, 8)
  END AS is_window,
  CASE
    WHEN cc.code = '1A' AND s.n = 24 THEN 'UNAVAILABLE'
    WHEN cc.code = '2A' AND s.n IN (47, 48) THEN 'UNAVAILABLE'
    WHEN cc.code = 'CC' AND s.n IN (59, 60) THEN 'UNAVAILABLE'
    WHEN cc.code IN ('3A', 'SL') AND s.n IN (65, 72) THEN 'UNAVAILABLE'
    ELSE 'ACTIVE'
  END AS operational_status
FROM coaches c
JOIN coach_classes cc ON c.coach_class_id = cc.id
JOIN seq s ON s.n <= c.total_berths;

-- ----------------------------------------------------------------------------
-- 8. Sample Bookings, Passengers & Simulated Payments (Dynamic Near-Term Dates)
-- ----------------------------------------------------------------------------
-- Booking 1: Demo user on 12952 (NDLS -> MMCT, Coach B1, Tomorrow)
INSERT INTO bookings (id, pnr, user_id, train_id, coach_id, from_station_id, to_station_id, from_stop_order, to_stop_order, journey_date, booking_status, total_fare, contact_email, contact_phone)
VALUES (1, 'RS10002401', 1, 1, 4, 1, 2, 1, 7, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'CONFIRMED', 6444.90, 'demo@railseat.in', '9876543210');

INSERT INTO booking_passengers (booking_id, berth_id, passenger_name, age, gender, fare, passenger_status)
SELECT 1, b.id, 'Aarav Sharma', 24, 'MALE', 2148.30, 'CONFIRMED' FROM berths b WHERE b.coach_id = 4 AND b.berth_number = 1;
INSERT INTO booking_passengers (booking_id, berth_id, passenger_name, age, gender, fare, passenger_status)
SELECT 1, b.id, 'Meera Sharma', 22, 'FEMALE', 2148.30, 'CONFIRMED' FROM berths b WHERE b.coach_id = 4 AND b.berth_number = 2;
INSERT INTO booking_passengers (booking_id, berth_id, passenger_name, age, gender, fare, passenger_status)
SELECT 1, b.id, 'Rohan Verma', 25, 'MALE', 2148.30, 'CONFIRMED' FROM berths b WHERE b.coach_id = 4 AND b.berth_number = 4;

INSERT INTO payments (booking_id, transaction_ref, payment_method, amount, payment_status)
VALUES (1, 'SIM-UPI-20260001', 'UPI', 6444.90, 'SUCCESS');

-- Booking 2: Priya on 12952 (NDLS -> BRC partial segment, Coach B1, Tomorrow)
INSERT INTO bookings (id, pnr, user_id, train_id, coach_id, from_station_id, to_station_id, from_stop_order, to_stop_order, journey_date, booking_status, total_fare, contact_email, contact_phone)
VALUES (2, 'RS10002402', 2, 1, 4, 1, 5, 1, 4, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'CONFIRMED', 3081.40, 'priya@railseat.in', '9876501234');

INSERT INTO booking_passengers (booking_id, berth_id, passenger_name, age, gender, fare, passenger_status)
SELECT 2, b.id, 'Priya Nair', 27, 'FEMALE', 1540.70, 'CONFIRMED' FROM berths b WHERE b.coach_id = 4 AND b.berth_number = 9;
INSERT INTO booking_passengers (booking_id, berth_id, passenger_name, age, gender, fare, passenger_status)
SELECT 2, b.id, 'Karthik Nair', 30, 'MALE', 1540.70, 'CONFIRMED' FROM berths b WHERE b.coach_id = 4 AND b.berth_number = 10;

INSERT INTO payments (booking_id, transaction_ref, payment_method, amount, payment_status)
VALUES (2, 'SIM-CARD-20260002', 'CARD', 3081.40, 'SUCCESS');

-- Booking 3: Priya on 12002 Bhopal Shatabdi (NDLS -> RKMP, Coach C1, Tomorrow)
INSERT INTO bookings (id, pnr, user_id, train_id, coach_id, from_station_id, to_station_id, from_stop_order, to_stop_order, journey_date, booking_status, total_fare, contact_email, contact_phone)
VALUES (3, 'RS10002403', 2, 4, 13, 1, 11, 1, 5, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'CONFIRMED', 2032.90, 'priya@railseat.in', '9876501234');

INSERT INTO booking_passengers (booking_id, berth_id, passenger_name, age, gender, fare, passenger_status)
SELECT 3, b.id, 'Priya Nair', 27, 'FEMALE', 1016.45, 'CONFIRMED' FROM berths b WHERE b.coach_id = 13 AND b.berth_number = 1;
INSERT INTO booking_passengers (booking_id, berth_id, passenger_name, age, gender, fare, passenger_status)
SELECT 3, b.id, 'Ananya Iyer', 26, 'FEMALE', 1016.45, 'CONFIRMED' FROM berths b WHERE b.coach_id = 13 AND b.berth_number = 2;

INSERT INTO payments (booking_id, transaction_ref, payment_method, amount, payment_status)
VALUES (3, 'SIM-UPI-20260003', 'UPI', 2032.90, 'SUCCESS');

-- Booking 4: Demo user cancelled booking example
INSERT INTO bookings (id, pnr, user_id, train_id, coach_id, from_station_id, to_station_id, from_stop_order, to_stop_order, journey_date, booking_status, total_fare, contact_email, contact_phone, cancelled_at)
VALUES (4, 'RS10002399', 1, 7, 23, 1, 2, 1, 5, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'CANCELLED', 900.90, 'demo@railseat.in', '9876543210', NOW(6));

INSERT INTO booking_passengers (booking_id, berth_id, passenger_name, age, gender, fare, passenger_status)
SELECT 4, b.id, 'Aarav Sharma', 24, 'MALE', 900.90, 'CANCELLED' FROM berths b WHERE b.coach_id = 23 AND b.berth_number = 17;

INSERT INTO payments (booking_id, transaction_ref, payment_method, amount, payment_status)
VALUES (4, 'SIM-NB-20260004', 'NETBANKING', 900.90, 'REFUNDED');
