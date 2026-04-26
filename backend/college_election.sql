-- ============================================================
--   COLLEGE ELECTION SYSTEM — COMPLETE DATABASE (Run this)
-- ============================================================

CREATE DATABASE IF NOT EXISTS college_election;
USE college_election;

-- ── TABLE 1: USERS ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    full_name  VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       ENUM('admin','student') NOT NULL DEFAULT 'student',
    student_id VARCHAR(50),
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── TABLE 2: POSITIONS ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS positions (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(100) NOT NULL,
    description TEXT,
    is_active   BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── TABLE 3: CANDIDATES ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS candidates (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    position_id   INT NOT NULL,
    manifesto     TEXT,
    status        ENUM('pending','approved','rejected') DEFAULT 'pending',
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)     REFERENCES users(id)     ON DELETE CASCADE,
    FOREIGN KEY (position_id) REFERENCES positions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_candidate (user_id, position_id)
);

-- ── TABLE 4: VOTES ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS votes (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    voter_id     INT NOT NULL,
    candidate_id INT NOT NULL,
    position_id  INT NOT NULL,
    voted_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (voter_id)     REFERENCES users(id)      ON DELETE CASCADE,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE,
    FOREIGN KEY (position_id)  REFERENCES positions(id)  ON DELETE CASCADE,
    UNIQUE KEY one_vote_per_position (voter_id, position_id)
);

-- ── TABLE 5: ELECTION SETTINGS ──────────────────────────────
CREATE TABLE IF NOT EXISTS election_settings (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    election_name  VARCHAR(200) DEFAULT 'College Student Council Election 2025',
    voting_start   DATETIME,
    voting_end     DATETIME,
    is_voting_open BOOLEAN DEFAULT TRUE,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ── SEED: POSITIONS ─────────────────────────────────────────
INSERT IGNORE INTO positions (id, title, description) VALUES
(1, 'President',              'Leads the student council and represents all students'),
(2, 'Vice President',         'Assists the President and manages internal affairs'),
(3, 'Secretary',              'Maintains records and handles communications'),
(4, 'Treasurer',              'Manages the student council budget and funds'),
(5, 'Sports Head',            'Organises and oversees all sports activities'),
(6, 'Cultural Activity Head', 'Plans and manages cultural events and festivals');

-- ── SEED: ELECTION SETTINGS ─────────────────────────────────
INSERT IGNORE INTO election_settings (id, election_name, voting_start, voting_end, is_voting_open)
VALUES (1, 'College Student Council Election 2025', NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), TRUE);

-- ── SEED: DEFAULT ADMIN  (password = admin123) ──────────────
INSERT IGNORE INTO users (id, full_name, email, password, role, department) VALUES
(1, 'Dr. Admin', 'admin@college.edu',
 '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'admin', 'Administration');