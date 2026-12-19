# RailSeat Architecture & API Documentation

## System Overview
RailSeat is a simulated Indian Railway booking platform centered on visual, cinema-style coach berth selection.

- **Frontend (`D:\RailSeat\frontend`)**: React 18 + Vite + Tailwind CSS SPA communicating with `/api` via Axios (proxied to `http://localhost:8080` in development).
- **Backend (`D:\RailSeat\backend`)**: Spring Boot 3.4.5 (Java 24) REST API with JWT authentication (`BCrypt`), Spring Data JPA (`ddl-auto: validate`), segment-aware berth availability, 10-minute temporary seat locking, and simulated payment/PNR workflows.
- **Database (`D:\RailSeat\database`)**: MySQL 8 normalized schema (`schema.sql`) and seed data (`seed.sql`).

## Core REST Endpoints

| Area | Method & Path | Auth | Purpose |
|---|---|---|---|
| Health | `GET /api/health` | Public | Backend health check |
| Auth | `POST /api/auth/register` | Public | Create passenger account |
| Auth | `POST /api/auth/login` | Public | Authenticate and receive JWT |
| Auth | `GET /api/auth/me` | Bearer | Current user summary |
| Stations | `GET /api/stations?q=` | Public | List/search stations |
| Trains | `GET /api/trains/search?from=&to=&date=` | Public | Search segment-aware trains & class availability |
| Trains | `GET /api/trains/{trainId}` | Public | Full train route & coach summary |
| Coaches | `GET /api/trains/{trainId}/coaches?classCode=&date=&from=&to=` | Public | Coaches & live berth counts |
| Seat Map | `GET /api/trains/{trainId}/coaches/{coachId}/seats?date=&from=&to=` | Optional | Visual berth layout with statuses (`AVAILABLE`, `BOOKED`, `UNAVAILABLE`) |
| Seat Locks | `POST /api/seat-locks` | Bearer | Hold up to 6 berths for 10 minutes |
| Seat Locks | `DELETE /api/seat-locks/{lockToken}` | Bearer | Release temporary seat hold |
| Bookings | `POST /api/bookings` | Bearer | Create booking + simulated payment + PNR |
| Bookings | `GET /api/bookings/my` | Bearer | View logged-in user's bookings |
| Bookings | `GET /api/bookings/pnr/{pnr}` | Public | Retrieve ticket by PNR |
| Bookings | `POST /api/bookings/{pnr}/cancel` | Bearer | Cancel booking & release berths |
| Admin | `GET /api/admin/stats` | Admin | Operational summary metrics |
| Admin | `GET /api/admin/trains` | Admin | List all trains |
| Admin | `PATCH /api/admin/trains/{trainId}/active?active=` | Admin | Toggle train active status |
| Admin | `GET /api/admin/bookings` | Admin | View all platform bookings |
| Admin | `PATCH /api/admin/berths/{berthId}/status` | Admin | Mark berth `ACTIVE` or `UNAVAILABLE` |

## Swagger UI
When the backend is running, interactive API docs are served at `http://localhost:8080/swagger-ui.html`.
