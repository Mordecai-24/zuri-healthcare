
-- =====================================================
-- ZURI HEALTHCARE
-- Hospital Management System Database
-- =====================================================

CREATE DATABASE IF NOT EXISTS zuri_healthcare
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE zuri_healthcare;


-- =====================================================
-- USERS
-- =====================================================

CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    full_name VARCHAR(150) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    phone VARCHAR(20) DEFAULT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    role ENUM('admin', 'doctor', 'patient') NOT NULL,

    account_status ENUM('active', 'inactive')
        NOT NULL DEFAULT 'active',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    INDEX idx_users_role (role),

    INDEX idx_users_status (account_status)

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- PATIENT PROFILES
-- =====================================================

CREATE TABLE patient_profiles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL UNIQUE,

    date_of_birth DATE DEFAULT NULL,

    gender ENUM(
        'male',
        'female',
        'other',
        'prefer_not_to_say'
    ) DEFAULT NULL,

    address VARCHAR(255) DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_patient_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- DOCTOR PROFILES
-- =====================================================

CREATE TABLE doctor_profiles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL UNIQUE,

    specialty VARCHAR(120) NOT NULL,

    qualification VARCHAR(150) DEFAULT NULL,

    license_number VARCHAR(100) DEFAULT NULL UNIQUE,

    years_experience TINYINT UNSIGNED DEFAULT 0,

    consultation_fee DECIMAL(10, 2) DEFAULT 0.00,

    bio TEXT DEFAULT NULL,

    is_accepting_patients BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_doctor_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- APPOINTMENTS
-- =====================================================

CREATE TABLE appointments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    patient_id INT UNSIGNED NOT NULL,

    doctor_id INT UNSIGNED NOT NULL,

    appointment_date DATE NOT NULL,

    appointment_time TIME NOT NULL,

    -- Optional: patients may book without providing a reason.
    reason TEXT NULL,

    status ENUM(
        'pending',
        'approved',
        'declined',
        'cancelled',
        'completed'
    ) NOT NULL DEFAULT 'pending',

    doctor_response TEXT DEFAULT NULL,

    reviewed_at DATETIME DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_appointment_patient
        FOREIGN KEY (patient_id)
        REFERENCES patient_profiles(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_appointment_doctor
        FOREIGN KEY (doctor_id)
        REFERENCES doctor_profiles(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    INDEX idx_appointment_patient (patient_id),

    INDEX idx_appointment_doctor (doctor_id),

    INDEX idx_appointment_date (appointment_date),

    INDEX idx_appointment_status (status),

    INDEX idx_doctor_schedule (
        doctor_id,
        appointment_date,
        appointment_time
    )

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;


-- =====================================================
-- END OF DATABASE STRUCTURE
-- =====================================================
