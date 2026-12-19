# RailSeat

**Your Journey, Your Seat.**

RailSeat is a full-stack Indian railway ticket booking web application featuring visual, cinema-style Indian railway coach berth selection, segment-aware seat availability, temporary seat locking, simulated payments, PNR generation, and role-based user/admin dashboards.

> **Disclaimer:** This is a college/portfolio project using simulated railway operations, schedules, and payments. It has no integration with IRCTC or real payment gateways.

---

## Project Structure

```text
D:\RailSeat
├── frontend/        # React.js + Vite + Tailwind CSS client application
├── backend/         # Java 24 + Spring Boot REST API + Spring Security + JPA
├── database/        # MySQL 8 schema, seed data, and ER documentation
├── documentation/   # Architecture and REST API reference
└── README.md        # Project overview, setup, and run instructions
```

---

## Quick Start

### 1. Initialize MySQL 8 Database
```powershell
mysql -u root -p < D:\RailSeat\database\schema.sql
mysql -u root -p < D:\RailSeat\database\seed.sql
```

### 2. Run Backend (`D:\RailSeat\backend`)
Set your MySQL password (if `root` has a password) and start Spring Boot:
```powershell
cd D:\RailSeat\backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```
API runs on `http://localhost:8080` (Swagger UI: `http://localhost:8080/swagger-ui.html`).

### 3. Run Frontend (`D:\RailSeat\frontend`)
```powershell
cd D:\RailSeat\frontend
npm install
npm run dev
```
UI runs on `http://localhost:5173` (proxying `/api` to `http://localhost:8080`).

### Demo Credentials (Seeded)
- **Passenger:** `demo@railseat.in` / `demo123`
- **Admin:** `admin@railseat.in` / `admin123`

---

## Status

- [x] Phase 1: Workspace inspection, folder structure, frontend & backend initialization
- [x] Phase 2: MySQL schema & seed data
- [x] Phase 3: Backend core models, security & APIs
- [x] Phase 4: Visual coach layout & frontend modules
- [x] Phase 5: Build verification & documentation (awaiting local MySQL credentials to load DB & run live E2E)
