-- BeautyPro Database Schema
-- Generated from Prisma schema

-- Users table
CREATE TABLE IF NOT EXISTS "users" (
  "id" SERIAL PRIMARY KEY,
  "email" VARCHAR(255) UNIQUE NOT NULL,
  "password_hash" VARCHAR(255) NOT NULL,
  "name" VARCHAR(255) NOT NULL,
  "phone" VARCHAR(50),
  "business_name" VARCHAR(255),
  "role" VARCHAR(20) DEFAULT 'owner',
  "workspace_id" INT REFERENCES "users"("id"),
  "permissions" JSONB DEFAULT '[]',
  "avatar_url" TEXT,
  "referral_code" VARCHAR(50) UNIQUE,
  "created_at" TIMESTAMP DEFAULT NOW(),
  "updated_at" TIMESTAMP
);

-- Settings table
CREATE TABLE IF NOT EXISTS "settings" (
  "user_id" INT PRIMARY KEY REFERENCES "users"("id"),
  "business_name" VARCHAR(255),
  "booking_slug" VARCHAR(100) UNIQUE,
  "portfolio_slug" VARCHAR(100) UNIQUE,
  "portfolio_description" TEXT,
  "bio" TEXT,
  "years_experience" VARCHAR(10),
  "clients_count" VARCHAR(20),
  "rating" VARCHAR(10),
  "instagram" VARCHAR(100),
  "tiktok" VARCHAR(100),
  "whatsapp" VARCHAR(50),
  "logo_url" TEXT,
  "address" TEXT,
  "latitude" DECIMAL(10,7),
  "longitude" DECIMAL(10,7),
  "service_radius_km" INT DEFAULT 10,
  "travel_fee_per_km" INT DEFAULT 3000,
  "min_home_service_fee" INT DEFAULT 25000,
  "accept_home_service" BOOLEAN DEFAULT true,
  "accept_studio" BOOLEAN DEFAULT true,
  "bank_name" VARCHAR(50),
  "bank_account_number" VARCHAR(50),
  "bank_account_name" VARCHAR(100),
  "bank2_name" VARCHAR(50),
  "bank2_account_number" VARCHAR(50),
  "bank2_account_name" VARCHAR(100),
  "ewallet_name" VARCHAR(50),
  "ewallet_number" VARCHAR(50),
  "default_pdf_template" VARCHAR(50) DEFAULT 'Elegant',
  "invoice_rules" TEXT,
  "buffer_minutes" INT DEFAULT 30,
  "cancellation_policy" TEXT,
  "deposit_percentage" INT DEFAULT 30
);

-- Services table
CREATE TABLE IF NOT EXISTS "services" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "name" VARCHAR(255) NOT NULL,
  "category" VARCHAR(50),
  "description" TEXT,
  "price" DECIMAL(12,2) NOT NULL,
  "duration_min" INT NOT NULL,
  "is_home_service" BOOLEAN DEFAULT true,
  "is_studio" BOOLEAN DEFAULT true,
  "max_daily" INT,
  "photo_url" TEXT,
  "is_deleted" BOOLEAN DEFAULT false,
  "updated_at" TIMESTAMP,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS "bookings" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "client_name" VARCHAR(255) NOT NULL,
  "client_phone" VARCHAR(50),
  "client_email" VARCHAR(255),
  "client_address" TEXT,
  "client_latitude" DECIMAL(10,7),
  "client_longitude" DECIMAL(10,7),
  "date" DATE NOT NULL,
  "time_start" TIME NOT NULL,
  "time_end" TIME,
  "service_name" VARCHAR(255),
  "service_id" VARCHAR(36) REFERENCES "services"("id"),
  "price" DECIMAL(12,2),
  "travel_fee" DECIMAL(12,2) DEFAULT 0,
  "total_price" DECIMAL(12,2),
  "type" VARCHAR(20) DEFAULT 'studio',
  "status" VARCHAR(20) DEFAULT 'pending',
  "notes" TEXT,
  "staff_id" INT REFERENCES "users"("id"),
  "deposit_amount" DECIMAL(12,2) DEFAULT 0,
  "deposit_paid" BOOLEAN DEFAULT false,
  "cancellation_reason" TEXT,
  "is_deleted" BOOLEAN DEFAULT false,
  "created_at" TIMESTAMP DEFAULT NOW(),
  "updated_at" TIMESTAMP
);

-- Clients table
CREATE TABLE IF NOT EXISTS "clients" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "name" VARCHAR(255) NOT NULL,
  "phone" VARCHAR(50),
  "email" VARCHAR(255),
  "address" TEXT,
  "latitude" DECIMAL(10,7),
  "longitude" DECIMAL(10,7),
  "notes" TEXT,
  "total_visits" INT DEFAULT 0,
  "total_spent" DECIMAL(14,2) DEFAULT 0,
  "last_visit" DATE,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Invoices table
CREATE TABLE IF NOT EXISTS "invoices" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "booking_id" VARCHAR(36) REFERENCES "bookings"("id"),
  "client_name" VARCHAR(255),
  "client_phone" VARCHAR(50),
  "client_address" TEXT,
  "items" JSONB NOT NULL,
  "subtotal" DECIMAL(12,2),
  "travel_fee" DECIMAL(12,2) DEFAULT 0,
  "discount" DECIMAL(12,2) DEFAULT 0,
  "total" DECIMAL(12,2),
  "status" VARCHAR(20) DEFAULT 'unpaid',
  "pdf_template" VARCHAR(50),
  "payment_method" VARCHAR(50),
  "payment_date" DATE,
  "notes" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Payments table
CREATE TABLE IF NOT EXISTS "payments" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "invoice_id" VARCHAR(36) REFERENCES "invoices"("id"),
  "booking_id" VARCHAR(36) REFERENCES "bookings"("id"),
  "amount" DECIMAL(12,2) NOT NULL,
  "method" VARCHAR(50),
  "reference" VARCHAR(100),
  "date" DATE NOT NULL,
  "notes" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Products table
CREATE TABLE IF NOT EXISTS "products" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "name" VARCHAR(255) NOT NULL,
  "category" VARCHAR(50),
  "price" DECIMAL(12,2) NOT NULL,
  "cost" DECIMAL(12,2),
  "stock" INT DEFAULT 0,
  "min_stock" INT DEFAULT 5,
  "photo_url" TEXT,
  "is_deleted" BOOLEAN DEFAULT false,
  "updated_at" TIMESTAMP,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Expenses table
CREATE TABLE IF NOT EXISTS "expenses" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "name" VARCHAR(255) NOT NULL,
  "amount" DECIMAL(12,2) NOT NULL,
  "category" VARCHAR(50),
  "date" DATE NOT NULL,
  "notes" TEXT,
  "receipt_url" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Portfolios table
CREATE TABLE IF NOT EXISTS "portfolios" (
  "user_id" INT PRIMARY KEY REFERENCES "users"("id"),
  "slug" VARCHAR(100) UNIQUE NOT NULL,
  "description" TEXT,
  "profile_photo" TEXT,
  "cover_photo" TEXT,
  "custom_config" JSONB,
  "updated_at" TIMESTAMP
);

-- Portfolio items table
CREATE TABLE IF NOT EXISTS "portfolio_items" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "portfolio_user_id" INT REFERENCES "portfolios"("user_id"),
  "title" VARCHAR(255),
  "category" VARCHAR(50),
  "photo_url" TEXT NOT NULL,
  "description" TEXT,
  "sort_order" INT DEFAULT 0,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Calendar blocks table
CREATE TABLE IF NOT EXISTS "calendar_blocks" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "date" DATE NOT NULL,
  "time_start" TIME,
  "time_end" TIME,
  "reason" VARCHAR(255),
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS "subscriptions" (
  "user_id" INT PRIMARY KEY REFERENCES "users"("id"),
  "plan" VARCHAR(20) DEFAULT 'free',
  "is_trial_active" BOOLEAN DEFAULT true,
  "trial_expires_at" TIMESTAMP,
  "expires_at" TIMESTAMP,
  "payment_provider" VARCHAR(50) DEFAULT 'midtrans',
  "cancel_at_period_end" BOOLEAN DEFAULT false,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS "notifications" (
  "id" SERIAL PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "type" VARCHAR(50) NOT NULL,
  "title" VARCHAR(255) NOT NULL,
  "message" TEXT,
  "is_read" BOOLEAN DEFAULT false,
  "data" JSONB,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Help tickets table
CREATE TABLE IF NOT EXISTS "help_tickets" (
  "id" SERIAL PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "subject" VARCHAR(255) NOT NULL,
  "message" TEXT NOT NULL,
  "status" VARCHAR(20) DEFAULT 'open',
  "admin_reply" TEXT,
  "user_read" BOOLEAN DEFAULT false,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Activity logs table
CREATE TABLE IF NOT EXISTS "activity_logs" (
  "id" VARCHAR(36) PRIMARY KEY,
  "user_id" INT NOT NULL REFERENCES "users"("id"),
  "action" VARCHAR(50) NOT NULL,
  "entity" VARCHAR(50),
  "entity_id" VARCHAR(36),
  "details" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW()
);

-- Members table (for customer accounts)
CREATE TABLE IF NOT EXISTS "members" (
  "id" VARCHAR(36) PRIMARY KEY,
  "supabase_user_id" UUID,
  "email" VARCHAR(255) UNIQUE NOT NULL,
  "name" VARCHAR(255),
  "phone" VARCHAR(50),
  "address" TEXT,
  "total_visits" INT DEFAULT 0,
  "total_spent" DECIMAL(14,2) DEFAULT 0,
  "tier" VARCHAR(20) DEFAULT 'bronze',
  "points" INT DEFAULT 0,
  "notes" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW(),
  "updated_at" TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_services_user_id ON "services"("user_id");
CREATE INDEX IF NOT EXISTS idx_services_category ON "services"("category");
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON "bookings"("user_id");
CREATE INDEX IF NOT EXISTS idx_bookings_date ON "bookings"("date");
CREATE INDEX IF NOT EXISTS idx_bookings_status ON "bookings"("status");
CREATE INDEX IF NOT EXISTS idx_bookings_client_email ON "bookings"("client_email");
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON "clients"("user_id");
CREATE INDEX IF NOT EXISTS idx_clients_phone ON "clients"("phone");
CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON "invoices"("user_id");
CREATE INDEX IF NOT EXISTS idx_invoices_status ON "invoices"("status");
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON "payments"("user_id");
CREATE INDEX IF NOT EXISTS idx_products_user_id ON "products"("user_id");
CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON "expenses"("user_id");
CREATE INDEX IF NOT EXISTS idx_expenses_date ON "expenses"("date");
CREATE INDEX IF NOT EXISTS idx_portfolio_items_user_id ON "portfolio_items"("user_id");
CREATE INDEX IF NOT EXISTS idx_calendar_blocks_user_id ON "calendar_blocks"("user_id");
CREATE INDEX IF NOT EXISTS idx_calendar_blocks_date ON "calendar_blocks"("date");
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON "notifications"("user_id");
CREATE INDEX IF NOT EXISTS idx_help_tickets_user_id ON "help_tickets"("user_id");
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON "activity_logs"("user_id");
CREATE INDEX IF NOT EXISTS idx_members_email ON "members"("email");
CREATE INDEX IF NOT EXISTS idx_members_supabase_user_id ON "members"("supabase_user_id");
