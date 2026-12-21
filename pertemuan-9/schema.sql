-- Jalankan di MySQL Workbench pada database kuliah_web
CREATE DATABASE IF NOT EXISTS kuliah_web CHARACTER SET utf8mb4;

CREATE USER IF NOT EXISTS 'webuser'@'localhost' IDENTIFIED BY 'rahasia123';
GRANT ALL PRIVILEGES ON kuliah_web.* TO 'webuser'@'localhost';
FLUSH PRIVILEGES;

USE kuliah_web;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  dibuat DATETIME DEFAULT CURRENT_TIMESTAMP
);
