-- =============================================
-- Faculty Management System - MySQL Schema
-- =============================================

CREATE DATABASE IF NOT EXISTS faculty_management;
USE faculty_management;

-- Drop tables in reverse dependency order
DROP TABLE IF EXISTS Faculty_Subject;
DROP TABLE IF EXISTS Faculty;
DROP TABLE IF EXISTS Subject;
DROP TABLE IF EXISTS Department;

-- =============================================
-- Table: Department
-- =============================================
CREATE TABLE Department (
    department_id INT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(150) NOT NULL,
    hod_name VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Table: Faculty
-- =============================================
CREATE TABLE Faculty (
    faculty_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(200) NOT NULL UNIQUE,
    phone VARCHAR(20),
    designation VARCHAR(100),
    experience_years INT DEFAULT 0,
    department_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES Department(department_id) ON DELETE SET NULL
);

-- =============================================
-- Table: Subject
-- =============================================
CREATE TABLE Subject (
    subject_id INT AUTO_INCREMENT PRIMARY KEY,
    subject_name VARCHAR(150) NOT NULL,
    credits INT NOT NULL DEFAULT 3,
    department_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES Department(department_id) ON DELETE SET NULL
);

-- =============================================
-- Table: Faculty_Subject (Many-to-Many Mapping)
-- =============================================
CREATE TABLE Faculty_Subject (
    faculty_id INT NOT NULL,
    subject_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (faculty_id, subject_id),
    FOREIGN KEY (faculty_id) REFERENCES Faculty(faculty_id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES Subject(subject_id) ON DELETE CASCADE
);

-- =============================================
-- Seed Data: Departments
-- =============================================
INSERT INTO Department (department_name, hod_name) VALUES
('Computer Science & Engineering', 'Dr. Anita Sharma'),
('Electronics & Communication', 'Dr. Rajesh Kumar'),
('Mechanical Engineering', 'Dr. Priya Nair'),
('Civil Engineering', 'Dr. Suresh Rao'),
('Mathematics', 'Dr. Meena Iyer');

-- =============================================
-- Seed Data: Subjects
-- =============================================
INSERT INTO Subject (subject_name, credits, department_id) VALUES
('Data Structures', 4, 1),
('Database Management Systems', 3, 1),
('Operating Systems', 3, 1),
('Computer Networks', 3, 1),
('Digital Electronics', 4, 2),
('Signal Processing', 3, 2),
('Thermodynamics', 4, 3),
('Fluid Mechanics', 3, 3),
('Structural Analysis', 4, 4),
('Linear Algebra', 3, 5);

-- =============================================
-- Seed Data: Faculty
-- =============================================
INSERT INTO Faculty (name, email, phone, designation, experience_years, department_id) VALUES
('Dr. Kavitha Menon', 'kavitha.menon@college.edu', '9876543210', 'Professor', 15, 1),
('Mr. Arun Patel', 'arun.patel@college.edu', '9876543211', 'Assistant Professor', 5, 1),
('Ms. Deepa Raj', 'deepa.raj@college.edu', '9876543212', 'Associate Professor', 10, 2),
('Dr. Vivek Singh', 'vivek.singh@college.edu', '9876543213', 'Professor', 20, 3),
('Ms. Lakshmi T', 'lakshmi.t@college.edu', '9876543214', 'Assistant Professor', 3, 4);

-- =============================================
-- Seed Data: Faculty-Subject Mapping
-- =============================================
INSERT INTO Faculty_Subject (faculty_id, subject_id) VALUES
(1, 1),
(1, 2),
(2, 3),
(2, 4),
(3, 5),
(3, 6),
(4, 7),
(4, 8),
(5, 9);
