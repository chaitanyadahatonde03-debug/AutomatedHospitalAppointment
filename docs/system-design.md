# System Design — Smart Hospital Appointment System

## Architecture Overview

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Backend    │────▶│   Database   │
│  React + TW  │     │ Spring Boot  │     │    MySQL     │
│  Port: 5173  │     │  Port: 8080  │     │  Port: 3306  │
└──────────────┘     └──────┬───────┘     └──────────────┘
                           │
                     ┌─────┴─────┐
                     │   Redis   │
                     │ Port:6379 │
                     └───────────┘
```

## Layered Architecture

```
Controller Layer    → REST API endpoints, request validation
       ↓
Service Layer       → Business logic, transaction management
       ↓
Repository Layer    → Data access, JPA queries
       ↓
Entity Layer        → JPA entities, database mapping
       ↕
Security Layer      → JWT auth, role-based access control
```

## Key Design Decisions

### 1. Double Booking Prevention
- Database-level: UNIQUE constraint on (doctor_id, date, start_time, status)
- Application-level: Overlap query checks before booking

### 2. Queue Management
- Queue numbers auto-assigned per doctor per day
- Estimated wait time = position × 20 minutes

### 3. AI Symptom Checker
- Rule-based: symptom keyword → specialization mapping
- Weighted doctor scoring: rating (40%) + experience (30%) + match (20%) + video (10%)

### 4. Authentication
- JWT stateless tokens with 24h expiration
- Role-based: PATIENT, DOCTOR, ADMIN, RECEPTIONIST
- BCrypt password hashing

### 5. QR Code Check-in
- Generated at booking using ZXing library
- Contains: appointment ID, date, doctor name, patient name
- Encoded as Base64 PNG

## Database ER Diagram

```
Users (1)──────(M) Appointments (M)──────(1) Doctors
  │                     │                      │
  │                     │                      │
  (M)               (1)│(1)               (M)│
Notifications     Prescriptions          TimeSlots
  │               Payments               Reviews
  │               MedicalRecords
  (M)
Payments
```

## Security Model

| Role | Access |
|------|--------|
| PATIENT | Book/cancel own appointments, view own history |
| DOCTOR | View/manage own appointments, add prescriptions |
| ADMIN | Full access to all resources and analytics |
| RECEPTIONIST | Walk-in booking, queue management |

## Scalability Considerations

1. **Redis caching** for frequently accessed doctor data
2. **Database indexing** on all foreign keys and search fields
3. **Async notifications** via @Async for email/SMS
4. **Stateless JWT** allows horizontal backend scaling
5. **Docker Compose** for easy container orchestration
