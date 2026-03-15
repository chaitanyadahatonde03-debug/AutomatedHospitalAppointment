# Deployment Guide

## Local Development Setup

### Prerequisites
- Java 17+, Maven 3.8+
- Node.js 18+, npm 9+
- MySQL 8.0+
- Redis (optional for dev)

### 1. Database Setup
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend
```bash
cd backend
# Update src/main/resources/application.yml with your DB credentials
mvn clean install -DskipTests
mvn spring-boot:run
# Runs on http://localhost:8080
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## Docker Deployment

```bash
# Build and start all services
docker compose up --build -d

# Access:
# Frontend: http://localhost
# Backend API: http://localhost:8080
# MySQL: localhost:3306
```

---

## Cloud Deployment

### Backend → Render / Railway
1. Push code to GitHub
2. Create new Web Service on Render/Railway
3. Set root directory: `backend`
4. Build command: `mvn clean package -DskipTests`
5. Start command: `java -jar target/*.jar`
6. Add environment variables: `SPRING_DATASOURCE_URL`, `JWT_SECRET`, etc.

### Frontend → Vercel / Netlify
1. Import GitHub repo
2. Set root directory: `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add API proxy rule: `/api/*` → `https://your-backend-url.com/api/*`

### Database → PlanetScale / AWS RDS
1. Create MySQL 8.0 instance
2. Run `database/schema.sql`
3. Update backend `SPRING_DATASOURCE_URL`

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `SPRING_DATASOURCE_URL` | MySQL JDBC URL |
| `SPRING_DATASOURCE_USERNAME` | DB username |
| `SPRING_DATASOURCE_PASSWORD` | DB password |
| `JWT_SECRET` | JWT signing secret (min 256 bits) |
| `MAIL_USERNAME` | SMTP email address |
| `MAIL_PASSWORD` | SMTP app password |
| `TWILIO_ACCOUNT_SID` | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | Twilio auth token |
| `STRIPE_SECRET_KEY` | Stripe secret key |
