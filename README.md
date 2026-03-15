# 🏥 Smart Automated Hospital Appointment System

A scalable full-stack healthcare platform that automates hospital appointment booking, doctor availability management, patient check-in, and AI-based doctor recommendations.

![Java](https://img.shields.io/badge/Java-17-orange?logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-green?logo=springboot)
![React](https://img.shields.io/badge/React-18-blue?logo=react)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?logo=mysql)
![Docker](https://img.shields.io/badge/Docker-Ready-blue?logo=docker)

## ✨ Features

### Patient
- 🔐 Secure JWT authentication
- 🔍 Search doctors by specialization, rating, experience
- 📅 Online appointment booking with conflict prevention
- 📱 QR code check-in at hospital
- 📋 Appointment history & management
- 🤖 AI symptom checker & doctor recommendations

### Doctor
- 📊 Daily appointment dashboard
- ⏰ Manage availability & time slots
- ✅ Update appointment status (Start → Complete)
- 📝 Digital prescription notes

### Admin
- 📈 Analytics dashboard (Chart.js)
- 👥 Manage doctors, patients, departments
- 💰 Revenue & appointment reports
- 🏥 Hospital operations overview

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Tailwind CSS 3, Axios, Chart.js |
| **Backend** | Java 17, Spring Boot 3.2, Spring Security, JWT |
| **Database** | MySQL 8.0, Spring Data JPA |
| **Caching** | Redis |
| **DevOps** | Docker, GitHub Actions CI/CD |
| **Integrations** | QR Code (ZXing), Email (SMTP), SMS (Twilio stub), Payment (Stripe stub) |

## 🚀 Quick Start

### Prerequisites
- Java 17+, Maven 3.8+
- Node.js 18+, npm 9+
- MySQL 8.0+

### 1. Database
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend
```bash
cd backend
# Edit src/main/resources/application.yml with your DB credentials
mvn clean install -DskipTests
mvn spring-boot:run
# → http://localhost:8080
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

### Docker (All-in-One)
```bash
docker compose up --build -d
# → http://localhost
```

## 📁 Project Structure

```
├── backend/                    # Spring Boot API
│   └── src/main/java/com/hospital/
│       ├── config/             # Security, CORS, Redis
│       ├── controller/         # REST endpoints
│       ├── dto/                # Request/Response DTOs
│       ├── entity/             # JPA entities
│       ├── exception/          # Global error handling
│       ├── repository/         # Data access layer
│       ├── security/           # JWT authentication
│       └── service/            # Business logic
├── frontend/                   # React SPA
│   └── src/
│       ├── components/         # Reusable UI components
│       ├── context/            # Auth context
│       ├── pages/              # Page components
│       └── services/           # API service layer
├── database/                   # SQL schema & seed data
├── docs/                       # API docs, system design
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hospital.com | Admin@123 |
| Patient | john.doe@email.com | Patient@123 |
| Doctor | sarah.johnson@hospital.com | Doctor@123 |

## 📖 Documentation

- [API Documentation](docs/api-documentation.md)
- [System Design](docs/system-design.md)
- [Deployment Guide](docs/deployment-guide.md)

## 🏗️ Architecture

```
Client (React) → REST API (Spring Boot) → MySQL + Redis
                      ↓
               JWT Authentication
               Role-Based Access
               AI Symptom Engine
               QR Code Generator
```

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
