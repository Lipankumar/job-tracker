CREATE TABLE IF NOT EXISTS jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company VARCHAR(120) NOT NULL,
  role VARCHAR(120) NOT NULL,
  location VARCHAR(120),
  link VARCHAR(500),
  status ENUM('Saved','Applied','Interview','Offer','Rejected') NOT NULL DEFAULT 'Saved',
  applied_on DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
