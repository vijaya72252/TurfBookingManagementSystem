> Originally built by [Vijayendra Kumar Dasari](https://github.com/mikey3110). Copied here with the author's permission.

# Turf Booking Management System

A full-stack web application for booking cricket turfs. Players find a turf and book a time slot, turf owners manage their grounds and schedules, and an admin keeps the platform in check.

**Stack:** React 18 · Vite · Tailwind CSS · Spring Boot 3 · Spring Security · JWT · Spring Data JPA / Hibernate · MySQL · Swagger (OpenAPI)

---

## Features

**Three roles, each with its own dashboard**

| Role | What they can do |
|---|---|
| **Customer** | Browse turfs and filter by location, price, pitch type or facility, view available slots, book and cancel, write reviews (1–5 stars), save favourites |
| **Turf owner** | Add and edit turfs, create time slots, block a date or mark a holiday, approve or reject bookings, see booking stats |
| **Admin** | Approve new turf owners, activate or deactivate users, remove turfs, view all bookings and platform stats |

**Under the hood**

- **Stateless JWT authentication.** A custom `JwtAuthenticationFilter` validates the token on every request, and role-based rules in `SecurityConfig` guard the `/admin`, `/owner` and customer routes.
- **Owner approval workflow.** Owners register with `PENDING` status and cannot log in until an admin approves them.
- **Safe slot booking.** Booking runs in a `@Transactional` service method that checks the slot belongs to the turf and is still free. Cancelling releases the slot again.
- **Clean layering.** Controller → Service (interface + impl) → Repository, with DTOs and a mapper so entities never leave the API directly.
- **Consistent errors.** A global `@RestControllerAdvice` turns exceptions into clear JSON responses.
- **Frontend.** React Router with protected and role-based routes, an Axios client that attaches the JWT, form validation with React Hook Form, and charts with Chart.js.

> Payments are **simulated**: a booking records a payment with a generated transaction ID. No real payment gateway is connected.

## Project structure

```
├── backend/                 Spring Boot REST API (Java 21)
│   └── src/main/java/com/turf/management/
│       ├── controller/      Auth, Customer, Owner, Admin endpoints
│       ├── service/         Business logic (interfaces + impl/)
│       ├── repository/      Spring Data JPA repositories
│       ├── entity/          User, Turf, Slot, Booking, Payment, Review, Favorite
│       ├── dto/  mapper/    Request/response objects and mapping
│       ├── security/        JWT provider, filter, entry point, config
│       └── exception/       Global exception handling
└── frontend/                React + Vite + Tailwind
    └── src/
        ├── pages/           Home, listing, details, customer/owner/admin dashboards
        ├── components/      Navbar, ProtectedRoute, RoleRoute, ErrorBoundary
        ├── context/         AuthContext (login state + token)
        └── services/api.js  Axios instance
```

## Run it locally

**Prerequisites:** Java 21, Node.js 18+, MySQL 8

### 1. Backend

Set the database credentials and a JWT signing key as environment variables. The key must be at least 32 characters.

```bash
# macOS / Linux
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
export JWT_SECRET=$(openssl rand -hex 32)
```

```powershell
# Windows PowerShell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
$env:JWT_SECRET  = -join ((1..64) | % { '{0:x}' -f (Get-Random -Max 16) })
```

```bash
cd backend
./mvnw spring-boot:run
```

The API starts on `http://localhost:8080/api`. The `turf_db` database is created automatically.
Swagger UI is at **http://localhost:8080/api/swagger-ui.html**.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` calls to the backend.

### Demo accounts

On startup, the backend seeds three local demo accounts:

| Role | Email | Password |
|---|---|---|
| Admin | admin@cricturf.com | Admin@123 |
| Owner | owner@cricturf.com | Owner@123 |
| Customer | player@cricturf.com | Player@123 |

## API overview

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register/customer` · `POST /auth/register/owner` · `POST /auth/login` · `GET /auth/profile` · `PUT /auth/change-password` |
| Customer | `GET /turfs` · `GET /turfs/search` · `GET /turfs/{id}/slots` · `POST /bookings` · `GET /bookings/my` · `PUT /bookings/{id}/cancel` · reviews · favourites |
| Owner | CRUD on `/owner/turfs` and `/owner/slots` · `POST /owner/slots/block` · `POST /owner/slots/holiday` · approve/reject bookings · `GET /owner/dashboard` |
| Admin | `/admin/users` · `/admin/owners/{id}/approve` · `/admin/turfs` · `/admin/bookings` · `/admin/dashboard` |

Full request and response schemas are in Swagger UI.

## Author

**Vijayendra Kumar Dasari** · [GitHub](https://github.com/mikey3110) · [LinkedIn](https://www.linkedin.com/in/vijayendra-kumar-dasari-530b71415/) · [Portfolio](https://mikey3110.github.io)
