# API Documentation — Smart Hospital Appointment System

## Base URL
```
http://localhost:8080/api
```

## Authentication
All protected endpoints require: `Authorization: Bearer <JWT_TOKEN>`

---

## Auth Endpoints

### POST `/auth/register` — Register Patient
```json
{
  "firstName": "John", "lastName": "Doe", "email": "john@email.com",
  "password": "password123", "phone": "+1234567890", "gender": "MALE"
}
```

### POST `/auth/register/doctor` — Register Doctor (Admin)
```json
{
  "firstName": "Dr. Sarah", "lastName": "Johnson", "email": "sarah@hospital.com",
  "password": "password123", "specialization": "Cardiologist",
  "qualification": "MD, DM Cardiology", "experienceYears": 15,
  "departmentId": 1, "consultationFee": 200.00
}
```

### POST `/auth/login` — Login
```json
{ "email": "john@email.com", "password": "password123", "role": "PATIENT" }
```
**Response:** `{ token, id, email, firstName, lastName, role }`

---

## Doctor Endpoints (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/doctors` | List all active doctors |
| GET | `/doctors/{id}` | Get doctor by ID |
| GET | `/doctors/search?specialization=&minExperience=&minRating=` | Search doctors |
| GET | `/doctors/specializations` | List all specializations |
| GET | `/doctors/{id}/timeslots` | Get doctor time slots |
| GET | `/doctors/department/{deptId}` | Get doctors by department |

---

## Appointment Endpoints (Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/appointments/book` | Book appointment |
| PUT | `/appointments/reschedule` | Reschedule appointment |
| DELETE | `/appointments/cancel` | Cancel appointment |
| GET | `/appointments/history` | Patient appointment history |
| GET | `/appointments/{id}` | Get appointment detail |
| PUT | `/appointments/status` | Update status (Doctor) |

### Book Appointment Request
```json
{
  "doctorId": 1, "appointmentDate": "2024-03-20",
  "startTime": "09:00", "endTime": "09:30",
  "type": "IN_PERSON", "reason": "Regular checkup"
}
```

---

## Admin Endpoints (Admin Role)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/dashboard` | Dashboard statistics |
| GET | `/admin/reports` | Report data |

---

## AI Endpoints (Public)

### POST `/ai/symptom-checker`
```json
{ "symptoms": ["chest pain", "headache"], "age": 35, "gender": "MALE" }
```

### POST `/ai/doctor-recommendation`
```json
{ "symptoms": ["headache"], "maxFee": 200, "minRating": 4.0 }
```

---

## Queue Endpoints (Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/queue/doctor/{doctorId}` | Get doctor's patient queue |

---

## Response Format
All responses follow:
```json
{ "success": true, "message": "...", "data": { ... } }
```

## Error Codes
| Code | Description |
|------|-------------|
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (invalid/missing token) |
| 403 | Forbidden (insufficient role) |
| 404 | Resource Not Found |
| 409 | Conflict (double booking) |
| 500 | Internal Server Error |
