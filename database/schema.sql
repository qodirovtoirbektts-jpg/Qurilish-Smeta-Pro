-- Qurilish Smeta Pro Database Schema (PostgreSQL)

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE IF NOT EXISTS materials (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category_id INTEGER REFERENCES categories(id),
    unit VARCHAR(20) NOT NULL,
    default_price NUMERIC(12, 2) NOT NULL,
    consumption_norm NUMERIC(10, 4) NOT NULL,
    waste_percentage NUMERIC(5, 2) DEFAULT 10.00,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    total_area NUMERIC(10, 2),
    grand_total NUMERIC(14, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rooms (
    id SERIAL PRIMARY KEY,
    project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    length NUMERIC(6, 2) NOT NULL,
    width NUMERIC(6, 2) NOT NULL,
    height NUMERIC(6, 2) NOT NULL,
    doors_count INTEGER DEFAULT 1,
    windows_count INTEGER DEFAULT 1
);

-- Seed initial categories and materials
INSERT INTO categories (name, description) VALUES
('devor', 'Devor va g'isht terish ishlari'),
('pol', 'Pol va qoplama ishlari'),
('shift', 'Shift va gipsokarton ishlari'),
('pardoz', 'Suvoq va bo'yoq ishlari'),
('umumiy', 'Umumiy qurilish materiallari')
ON CONFLICT (name) DO NOTHING;

INSERT INTO materials (id, name, category_id, unit, default_price, consumption_norm, waste_percentage, description) VALUES
('mat_brick_pishiq', 'Pishiq g''isht (1-nav)', 1, 'dona', 2200.00, 51.00, 7.00, 'Standart qizil pishiq g''isht'),
('mat_gazoblok', 'Gazoblok / Penoblok', 1, 'dona', 16000.00, 8.30, 5.00, 'Yengil devor bloki'),
('mat_cement', 'Sement M-400 (50 kg)', 5, 'qop', 85000.00, 0.15, 5.00, 'Portlandsement'),
('mat_qum', 'Qurilish qumi', 5, 'm3', 120000.00, 0.25, 10.00, 'Daryo qumi'),
('mat_plaster_gips', 'Gipsli suvoq (30kg)', 4, 'qop', 72000.00, 0.35, 5.00, 'Gips qorishmasi'),
('mat_laminat', 'Laminat (33-klass)', 2, 'm2', 95000.00, 1.00, 7.00, 'Pol qoplamasi')
ON CONFLICT (id) DO NOTHING;
