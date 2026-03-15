-- ============================================================
-- Smart Automated Hospital Appointment System
-- MySQL Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS hospital_db;
USE hospital_db;

-- ============================================================
-- DEPARTMENTS
-- ============================================================
CREATE TABLE departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    head_doctor_id BIGINT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_dept_name (name),
    INDEX idx_dept_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- USERS (patients, admins, receptionists)
-- ============================================================
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender ENUM('MALE', 'FEMALE', 'OTHER') DEFAULT 'OTHER',
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    profile_image VARCHAR(500),
    role ENUM('PATIENT', 'ADMIN', 'RECEPTIONIST') NOT NULL DEFAULT 'PATIENT',
    blood_group VARCHAR(5),
    emergency_contact VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_role (role),
    INDEX idx_user_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- DOCTORS
-- ============================================================
CREATE TABLE doctors (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    specialization VARCHAR(100) NOT NULL,
    qualification VARCHAR(255),
    experience_years INT DEFAULT 0,
    department_id BIGINT,
    bio TEXT,
    profile_image VARCHAR(500),
    consultation_fee DECIMAL(10,2) DEFAULT 0.00,
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    available_for_video BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    INDEX idx_doc_email (email),
    INDEX idx_doc_specialization (specialization),
    INDEX idx_doc_department (department_id),
    INDEX idx_doc_rating (rating),
    INDEX idx_doc_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add FK for department head
ALTER TABLE departments ADD CONSTRAINT fk_head_doctor FOREIGN KEY (head_doctor_id) REFERENCES doctors(id) ON DELETE SET NULL;

-- ============================================================
-- TIME SLOTS
-- ============================================================
CREATE TABLE time_slots (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    doctor_id BIGINT NOT NULL,
    day_of_week ENUM('MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    max_patients INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_slot_doctor (doctor_id),
    INDEX idx_slot_day (day_of_week),
    UNIQUE KEY uk_doctor_slot (doctor_id, day_of_week, start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- APPOINTMENTS
-- ============================================================
CREATE TABLE appointments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    doctor_id BIGINT NOT NULL,
    appointment_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status ENUM('PENDING','CONFIRMED','IN_PROGRESS','COMPLETED','CANCELLED','NO_SHOW') DEFAULT 'PENDING',
    type ENUM('IN_PERSON','VIDEO') DEFAULT 'IN_PERSON',
    reason TEXT,
    notes TEXT,
    queue_number INT,
    check_in_time TIMESTAMP NULL,
    qr_code VARCHAR(500),
    cancellation_reason TEXT,
    rescheduled_from BIGINT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (rescheduled_from) REFERENCES appointments(id) ON DELETE SET NULL,
    INDEX idx_appt_patient (patient_id),
    INDEX idx_appt_doctor (doctor_id),
    INDEX idx_appt_date (appointment_date),
    INDEX idx_appt_status (status),
    INDEX idx_appt_doctor_date (doctor_id, appointment_date),
    UNIQUE KEY uk_no_double_booking (doctor_id, appointment_date, start_time, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PRESCRIPTIONS
-- ============================================================
CREATE TABLE prescriptions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id BIGINT NOT NULL,
    doctor_id BIGINT NOT NULL,
    patient_id BIGINT NOT NULL,
    diagnosis TEXT,
    medication TEXT NOT NULL,
    dosage VARCHAR(255),
    instructions TEXT,
    follow_up_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_rx_appointment (appointment_id),
    INDEX idx_rx_patient (patient_id),
    INDEX idx_rx_doctor (doctor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PAYMENTS
-- ============================================================
CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_id BIGINT NOT NULL,
    patient_id BIGINT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method ENUM('CARD','UPI','NET_BANKING','WALLET','CASH') DEFAULT 'CARD',
    status ENUM('PENDING','COMPLETED','FAILED','REFUNDED') DEFAULT 'PENDING',
    transaction_id VARCHAR(255),
    stripe_payment_intent_id VARCHAR(255),
    payment_date TIMESTAMP NULL,
    refund_amount DECIMAL(10,2) DEFAULT 0.00,
    refund_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_pay_appointment (appointment_id),
    INDEX idx_pay_patient (patient_id),
    INDEX idx_pay_status (status),
    INDEX idx_pay_transaction (transaction_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- REVIEWS
-- ============================================================
CREATE TABLE reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    doctor_id BIGINT NOT NULL,
    patient_id BIGINT NOT NULL,
    appointment_id BIGINT,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    is_anonymous BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    INDEX idx_review_doctor (doctor_id),
    INDEX idx_review_patient (patient_id),
    UNIQUE KEY uk_one_review_per_appt (patient_id, appointment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    doctor_id BIGINT,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('EMAIL','SMS','PUSH','IN_APP') DEFAULT 'IN_APP',
    category ENUM('APPOINTMENT','PAYMENT','SYSTEM','REMINDER','CANCELLATION') DEFAULT 'SYSTEM',
    is_read BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_notif_user (user_id),
    INDEX idx_notif_doctor (doctor_id),
    INDEX idx_notif_read (is_read),
    INDEX idx_notif_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- MEDICAL RECORDS
-- ============================================================
CREATE TABLE medical_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    doctor_id BIGINT NOT NULL,
    appointment_id BIGINT,
    record_type ENUM('LAB_REPORT','IMAGING','PRESCRIPTION','DISCHARGE_SUMMARY','OTHER') DEFAULT 'OTHER',
    title VARCHAR(200) NOT NULL,
    description TEXT,
    file_url VARCHAR(500),
    file_type VARCHAR(50),
    is_confidential BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL,
    INDEX idx_mr_patient (patient_id),
    INDEX idx_mr_doctor (doctor_id),
    INDEX idx_mr_type (record_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- WAITING LIST
-- ============================================================
CREATE TABLE waiting_list (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    doctor_id BIGINT NOT NULL,
    preferred_date DATE NOT NULL,
    preferred_time_start TIME,
    preferred_time_end TIME,
    status ENUM('WAITING','NOTIFIED','BOOKED','EXPIRED') DEFAULT 'WAITING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    INDEX idx_wl_doctor_date (doctor_id, preferred_date),
    INDEX idx_wl_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Departments
INSERT INTO departments (name, description) VALUES
('Cardiology', 'Heart and cardiovascular system'),
('Dermatology', 'Skin, hair, and nails'),
('Neurology', 'Brain and nervous system'),
('Orthopedics', 'Bones, joints, and muscles'),
('Pediatrics', 'Children and adolescent health'),
('General Medicine', 'General health and wellness'),
('Ophthalmology', 'Eye care and vision'),
('ENT', 'Ear, Nose, and Throat'),
('Psychiatry', 'Mental health and behavioral disorders'),
('Gynecology', 'Women\'s reproductive health');

-- Admin user (password: Admin@123)
INSERT INTO users (first_name, last_name, email, password, phone, role, is_active, email_verified)
VALUES ('System', 'Admin', 'admin@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1234567890', 'ADMIN', TRUE, TRUE);

-- Sample Doctors (password: Doctor@123)
INSERT INTO doctors (first_name, last_name, email, password, phone, specialization, qualification, experience_years, department_id, bio, consultation_fee, rating, available_for_video)
VALUES
('Dr. Sarah', 'Johnson', 'sarah.johnson@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1234567891', 'Cardiologist', 'MD, DM Cardiology', 15, 1, 'Senior cardiologist with 15 years of experience in interventional cardiology.', 200.00, 4.8, TRUE),
('Dr. Michael', 'Chen', 'michael.chen@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1234567892', 'Neurologist', 'MD, DM Neurology', 12, 3, 'Expert in neurodegenerative diseases and stroke management.', 180.00, 4.6, TRUE),
('Dr. Emily', 'Williams', 'emily.williams@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1234567893', 'Dermatologist', 'MD Dermatology', 8, 2, 'Specializes in cosmetic dermatology and skin cancer screening.', 150.00, 4.9, FALSE),
('Dr. James', 'Wilson', 'james.wilson@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1234567894', 'Orthopedic Surgeon', 'MS Orthopedics', 20, 4, 'Leading orthopedic surgeon specializing in joint replacements.', 250.00, 4.7, FALSE),
('Dr. Priya', 'Patel', 'priya.patel@hospital.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1234567895', 'Pediatrician', 'MD Pediatrics', 10, 5, 'Compassionate pediatrician with a focus on child development.', 120.00, 4.85, TRUE);

-- Sample Time Slots
INSERT INTO time_slots (doctor_id, day_of_week, start_time, end_time, max_patients)
VALUES
(1, 'MONDAY', '09:00:00', '09:30:00', 1),
(1, 'MONDAY', '09:30:00', '10:00:00', 1),
(1, 'MONDAY', '10:00:00', '10:30:00', 1),
(1, 'MONDAY', '10:30:00', '11:00:00', 1),
(1, 'WEDNESDAY', '09:00:00', '09:30:00', 1),
(1, 'WEDNESDAY', '09:30:00', '10:00:00', 1),
(1, 'FRIDAY', '14:00:00', '14:30:00', 1),
(1, 'FRIDAY', '14:30:00', '15:00:00', 1),
(2, 'TUESDAY', '10:00:00', '10:30:00', 1),
(2, 'TUESDAY', '10:30:00', '11:00:00', 1),
(2, 'THURSDAY', '09:00:00', '09:30:00', 1),
(2, 'THURSDAY', '09:30:00', '10:00:00', 1),
(3, 'MONDAY', '11:00:00', '11:30:00', 1),
(3, 'MONDAY', '11:30:00', '12:00:00', 1),
(3, 'WEDNESDAY', '14:00:00', '14:30:00', 1),
(4, 'TUESDAY', '08:00:00', '08:30:00', 1),
(4, 'TUESDAY', '08:30:00', '09:00:00', 1),
(4, 'FRIDAY', '10:00:00', '10:30:00', 1),
(5, 'MONDAY', '09:00:00', '09:30:00', 1),
(5, 'WEDNESDAY', '09:00:00', '09:30:00', 1),
(5, 'FRIDAY', '09:00:00', '09:30:00', 1);

-- Sample Patients (password: Patient@123)
INSERT INTO users (first_name, last_name, email, password, phone, date_of_birth, gender, role, blood_group, is_active, email_verified)
VALUES
('John', 'Doe', 'john.doe@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1987654321', '1990-05-15', 'MALE', 'PATIENT', 'O+', TRUE, TRUE),
('Jane', 'Smith', 'jane.smith@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1987654322', '1985-08-22', 'FEMALE', 'PATIENT', 'A+', TRUE, TRUE);
