-- ============================================
-- Parapharmacy E-commerce & Stock Management
-- Complete Database Schema
-- ============================================

DROP DATABASE IF EXISTS parapharmacy_db;
CREATE DATABASE parapharmacy_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parapharmacy_db;

-- ============================================
-- USERS TABLE - clients, admins, managers
-- ============================================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  postal_code VARCHAR(20),
  role ENUM('client','admin','manager') DEFAULT 'client',
  avatar VARCHAR(255) DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  verification_token VARCHAR(255),
  reset_token VARCHAR(255),
  reset_expires DATETIME,
  preferred_language ENUM('fr','en','ar') DEFAULT 'fr',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- CATEGORIES
-- ============================================
CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(150) UNIQUE NOT NULL,
  description TEXT,
  image VARCHAR(255),
  parent_id INT DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ============================================
-- SUPPLIERS
-- ============================================
CREATE TABLE suppliers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  contact_person VARCHAR(150),
  email VARCHAR(150),
  phone VARCHAR(20),
  address TEXT,
  city VARCHAR(100),
  country VARCHAR(100) DEFAULT 'Tunisia',
  tax_id VARCHAR(50),
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- PRODUCTS
-- ============================================
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  short_description VARCHAR(500),
  sku VARCHAR(100) UNIQUE NOT NULL,
  barcode VARCHAR(100) UNIQUE,
  category_id INT,
  supplier_id INT,
  price DECIMAL(10,2) NOT NULL,
  cost_price DECIMAL(10,2) DEFAULT 0,
  discount_price DECIMAL(10,2) DEFAULT NULL,
  stock_quantity INT DEFAULT 0,
  min_stock_alert INT DEFAULT 10,
  max_stock INT DEFAULT 1000,
  unit VARCHAR(50) DEFAULT 'piece',
  weight DECIMAL(10,2),
  brand VARCHAR(150),
  image VARCHAR(255),
  gallery TEXT,
  ingredients TEXT,
  usage_instructions TEXT,
  warnings TEXT,
  expiry_date DATE,
  is_featured BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  is_prescription_required BOOLEAN DEFAULT FALSE,
  views INT DEFAULT 0,
  sales_count INT DEFAULT 0,
  average_rating DECIMAL(3,2) DEFAULT 0,
  review_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL,
  INDEX idx_category (category_id),
  INDEX idx_active (is_active),
  INDEX idx_featured (is_featured)
);

-- ============================================
-- ORDERS
-- ============================================
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  shipping_cost DECIMAL(10,2) DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  status ENUM('pending','confirmed','preparing','shipped','delivered','cancelled','refunded') DEFAULT 'pending',
  payment_status ENUM('unpaid','paid','refunded','failed') DEFAULT 'unpaid',
  payment_method ENUM('cash_on_delivery','card','bank_transfer','wallet') DEFAULT 'cash_on_delivery',
  shipping_address TEXT NOT NULL,
  shipping_city VARCHAR(100),
  shipping_postal_code VARCHAR(20),
  shipping_phone VARCHAR(20),
  notes TEXT,
  prepared_by INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (prepared_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
);

-- ============================================
-- ORDER ITEMS
-- ============================================
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  product_sku VARCHAR(100),
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- ============================================
-- INVOICES
-- ============================================
CREATE TABLE invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  order_id INT NOT NULL,
  user_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('draft','issued','paid','cancelled') DEFAULT 'issued',
  issued_date DATE NOT NULL,
  due_date DATE,
  pdf_path VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- STOCK MOVEMENTS
-- ============================================
CREATE TABLE stock_movements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  movement_type ENUM('in','out','adjustment','return','damaged') NOT NULL,
  quantity INT NOT NULL,
  previous_stock INT NOT NULL,
  new_stock INT NOT NULL,
  reason VARCHAR(255),
  reference_type ENUM('order','purchase','manual','return','damage') DEFAULT 'manual',
  reference_id INT,
  user_id INT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_product (product_id),
  INDEX idx_created (created_at)
);

-- ============================================
-- PAYMENTS
-- ============================================
CREATE TABLE payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  user_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('cash_on_delivery','card','bank_transfer','wallet') NOT NULL,
  transaction_id VARCHAR(255),
  status ENUM('pending','completed','failed','refunded') DEFAULT 'pending',
  payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- REVIEWS
-- ============================================
CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title VARCHAR(255),
  comment TEXT,
  is_verified_purchase BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_product_review (product_id, user_id)
);

-- ============================================
-- WISHLIST
-- ============================================
CREATE TABLE wishlist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_product (user_id, product_id)
);

-- ============================================
-- CART
-- ============================================
CREATE TABLE cart (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_cart_item (user_id, product_id)
);

-- ============================================
-- PROMOTIONS / COUPONS
-- ============================================
CREATE TABLE promotions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  description VARCHAR(255),
  discount_type ENUM('percentage','fixed') DEFAULT 'percentage',
  discount_value DECIMAL(10,2) NOT NULL,
  min_purchase DECIMAL(10,2) DEFAULT 0,
  max_discount DECIMAL(10,2),
  usage_limit INT DEFAULT NULL,
  usage_count INT DEFAULT 0,
  starts_at DATE,
  expires_at DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- NOTIFICATIONS
-- ============================================
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('info','success','warning','error','order','stock') DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  link VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_read (user_id, is_read)
);

-- ============================================
-- EXPENSES (for accounting)
-- ============================================
CREATE TABLE expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  amount DECIMAL(10,2) NOT NULL,
  expense_date DATE NOT NULL,
  payment_method VARCHAR(50),
  receipt_path VARCHAR(255),
  recorded_by INT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================
-- SEED DATA
-- ============================================

-- Default users (password: Password123! for all - bcrypt hashed)
-- The hash below is for "Password123!"
INSERT INTO users (first_name, last_name, email, password, role, email_verified) VALUES
('Admin', 'User', 'admin@parapharmacy.com', '$2b$10$rZ7YXKvQZqKEYqV4xH5p1.YnL5xQ8K8mB.JZQqZ6KLqXqNJZQqZ6K', 'admin', TRUE),
('Stock', 'Manager', 'manager@parapharmacy.com', '$2b$10$rZ7YXKvQZqKEYqV4xH5p1.YnL5xQ8K8mB.JZQqZ6KLqXqNJZQqZ6K', 'manager', TRUE),
('John', 'Doe', 'client@parapharmacy.com', '$2b$10$rZ7YXKvQZqKEYqV4xH5p1.YnL5xQ8K8mB.JZQqZ6KLqXqNJZQqZ6K', 'client', TRUE);

-- Categories
INSERT INTO categories (name, slug, description, display_order) VALUES
('Vitamins & Supplements', 'vitamins-supplements', 'Daily vitamins and dietary supplements for health and wellness', 1),
('Skincare', 'skincare', 'Face and body skincare products from top brands', 2),
('Hair Care', 'hair-care', 'Shampoos, conditioners and hair treatments', 3),
('Baby Care', 'baby-care', 'Products specifically designed for babies and infants', 4),
('Personal Hygiene', 'personal-hygiene', 'Daily hygiene and care essentials', 5),
('Medical Devices', 'medical-devices', 'Thermometers, blood pressure monitors and more', 6),
('First Aid', 'first-aid', 'Bandages, antiseptics and emergency supplies', 7),
('Oral Care', 'oral-care', 'Toothpaste, mouthwash and dental hygiene', 8);

-- Suppliers
INSERT INTO suppliers (name, contact_person, email, phone, city, country) VALUES
('PharmaPlus Distributors', 'Ahmed Ben Ali', 'contact@pharmaplus.tn', '+216 71 234 567', 'Tunis', 'Tunisia'),
('MediCare Supply Co', 'Sarah Trabelsi', 'sales@medicare.tn', '+216 71 345 678', 'Sfax', 'Tunisia'),
('HealthFirst Wholesale', 'Karim Mejri', 'info@healthfirst.tn', '+216 71 456 789', 'Sousse', 'Tunisia'),
('GlobalPharma Imports', 'Leila Bouzid', 'orders@globalpharma.tn', '+216 71 567 890', 'Tunis', 'Tunisia');

-- Products
INSERT INTO products (name, slug, description, short_description, sku, barcode, category_id, supplier_id, price, cost_price, stock_quantity, min_stock_alert, brand, image, is_featured) VALUES
('Vitamin C 1000mg', 'vitamin-c-1000mg', 'High potency Vitamin C for immune system support. Each tablet contains 1000mg of pure ascorbic acid with rosehip extract.', 'Immune support 60 tablets', 'VIT-C-001', '6191234567890', 1, 1, 25.90, 12.00, 150, 20, 'HealthPlus', 'vitamin-c.jpg', TRUE),
('Multivitamin Daily', 'multivitamin-daily', 'Complete daily multivitamin with essential vitamins and minerals for adults.', '30 tablets daily formula', 'VIT-MUL-002', '6191234567891', 1, 1, 32.50, 15.00, 80, 15, 'HealthPlus', 'multivitamin.jpg', TRUE),
('Hydrating Face Cream', 'hydrating-face-cream', 'Deep moisturizing face cream with hyaluronic acid and vitamin E for all skin types.', '50ml hyaluronic acid', 'SKN-CRM-001', '6191234567892', 2, 2, 45.00, 22.00, 60, 10, 'DermaCare', 'face-cream.jpg', TRUE),
('Sunscreen SPF 50+', 'sunscreen-spf-50', 'Broad spectrum sunscreen protection against UVA/UVB rays. Water resistant.', '100ml SPF 50+', 'SKN-SUN-002', '6191234567893', 2, 2, 38.90, 18.50, 120, 20, 'SunShield', 'sunscreen.jpg', FALSE),
('Anti-Dandruff Shampoo', 'anti-dandruff-shampoo', 'Effective anti-dandruff shampoo with zinc pyrithione and tea tree oil.', '400ml therapeutic shampoo', 'HAR-SHA-001', '6191234567894', 3, 3, 22.50, 10.50, 90, 15, 'HairPro', 'shampoo.jpg', FALSE),
('Baby Diaper Rash Cream', 'baby-diaper-rash-cream', 'Gentle zinc oxide cream that protects babys skin from diaper rash.', '75g zinc oxide formula', 'BAB-CRM-001', '6191234567895', 4, 4, 18.90, 9.00, 100, 20, 'BabyGentle', 'baby-cream.jpg', TRUE),
('Digital Thermometer', 'digital-thermometer', 'Fast and accurate digital thermometer with fever alarm and memory function.', 'Fast 10-second reading', 'MED-THE-001', '6191234567896', 6, 1, 35.00, 16.00, 45, 10, 'MediTech', 'thermometer.jpg', FALSE),
('Hand Sanitizer Gel', 'hand-sanitizer-gel', 'Antibacterial hand sanitizer gel with 70% alcohol. Kills 99.9% of germs.', '500ml family size', 'HYG-SAN-001', '6191234567897', 5, 3, 12.50, 5.00, 200, 50, 'CleanHands', 'sanitizer.jpg', FALSE),
('First Aid Kit', 'first-aid-kit', 'Complete first aid kit with bandages, antiseptics, gauze and emergency supplies.', '50 pieces complete kit', 'AID-KIT-001', '6191234567898', 7, 2, 65.00, 30.00, 35, 8, 'SafeCare', 'first-aid.jpg', TRUE),
('Whitening Toothpaste', 'whitening-toothpaste', 'Advanced whitening toothpaste with fluoride for cavity protection.', '100ml fresh mint', 'ORL-TOO-001', '6191234567899', 8, 4, 8.90, 4.00, 250, 50, 'DentaWhite', 'toothpaste.jpg', FALSE),
('Omega-3 Fish Oil', 'omega-3-fish-oil', 'Premium fish oil capsules rich in EPA and DHA for heart and brain health.', '90 softgel capsules', 'VIT-OMG-003', '6191234567900', 1, 1, 42.00, 20.00, 70, 15, 'HealthPlus', 'omega3.jpg', TRUE),
('Blood Pressure Monitor', 'blood-pressure-monitor', 'Automatic upper arm blood pressure monitor with large display and memory.', 'Digital arm monitor', 'MED-BPM-001', '6191234567901', 6, 1, 145.00, 75.00, 25, 5, 'MediTech', 'bp-monitor.jpg', FALSE);

-- Sample promotion
INSERT INTO promotions (code, description, discount_type, discount_value, min_purchase, expires_at) VALUES
('WELCOME10', 'Welcome 10% discount for new customers', 'percentage', 10.00, 50.00, '2026-12-31'),
('SUMMER20', 'Summer sale 20% off', 'percentage', 20.00, 100.00, '2026-09-30');

-- Sample stock movements
INSERT INTO stock_movements (product_id, movement_type, quantity, previous_stock, new_stock, reason, reference_type, user_id) VALUES
(1, 'in', 150, 0, 150, 'Initial stock', 'purchase', 1),
(2, 'in', 80, 0, 80, 'Initial stock', 'purchase', 1),
(3, 'in', 60, 0, 60, 'Initial stock', 'purchase', 1);
