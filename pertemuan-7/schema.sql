-- Jalankan sebagai root di MySQL Workbench
CREATE DATABASE IF NOT EXISTS kuliah_web CHARACTER SET utf8mb4;

CREATE USER IF NOT EXISTS 'webuser'@'localhost' IDENTIFIED BY 'rahasia123';
GRANT ALL PRIVILEGES ON kuliah_web.* TO 'webuser'@'localhost';
FLUSH PRIVILEGES;

USE kuliah_web;

CREATE TABLE IF NOT EXISTS mahasiswa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nim VARCHAR(15) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  prodi VARCHAR(50) NOT NULL DEFAULT 'Sains Data'
);

INSERT IGNORE INTO mahasiswa (nim, nama, prodi) VALUES
  ('2301001', 'Sari Wulandari', 'Sains Data'),
  ('2301002', 'Budi Santoso', 'Sains Data'),
  ('2302001', 'Dewi Lestari', 'Informatika');
