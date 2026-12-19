# RailSeat Database Design (MySQL 8.0)

## Files
- `schema.sql`: Creates the `railseat` database, 11 normalized tables, foreign keys, check constraints, and query indexes.
- `seed.sql`: Populates demo users, 18 major Indian railway stations, 5 coach classes (`1A`, `2A`, `3A`, `SL`, `CC`), 10 trains with ordered multi-stop routes, 34 coaches, ~1,968 realistic Indian railway berths, and sample bookings/payments.

## Demo Accounts (Seeded)
- **Passenger:** `demo@railseat.in` / `demo123`
- **Passenger 2:** `priya@railseat.in` / `demo123`
- **Admin:** `admin@railseat.in` / `admin123`

## Setup Commands
```powershell
mysql -u root -p < D:\RailSeat\database\schema.sql
mysql -u root -p < D:\RailSeat\database\seed.sql
```

## Key Design Highlights
1. **Segment-Aware Availability:** `train_routes` assigns each stop an ordered `stop_order`. Two bookings on the same berth and `journey_date` conflict only when `[existing.from_stop_order, existing.to_stop_order)` overlaps `[query.from_stop_order, query.to_stop_order)`.
2. **Realistic Berth Geometry:** Every berth stores `bay_number`, `position_in_bay`, `berth_type` (`LB`, `MB`, `UB`, `SL`, `SU`, `WS`, `MS`, `AS`), `is_window`, and `operational_status` (`ACTIVE` or `UNAVAILABLE`) so the frontend renders authentic Indian railway coach bays.
3. **Cinema-Style Temporary Seat Locks:** `seat_locks` prevents double-booking during passenger entry and simulated payment checkout with a 10-minute expiration window.
