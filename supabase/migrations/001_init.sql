-- BeautyPro Database Schema
-- Single-owner app with member accounts

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS (owner & staff — auth via Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  business_name TEXT,
  role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'staff')),
  workspace_id UUID REFERENCES users(id),
  permissions JSONB DEFAULT '[]',
  avatar_url TEXT,
  referral_code TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- MEMBERS (pelanggan yang daftar lewat booking page)
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email TEXT,
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  avatar_url TEXT,
  total_bookings INT DEFAULT 0,
  total_spent DECIMAL(14,2) DEFAULT 0,
  loyalty_points INT DEFAULT 0,
  tier TEXT DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SETTINGS
CREATE TABLE IF NOT EXISTS settings (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  business_name TEXT,
  booking_slug TEXT UNIQUE,
  portfolio_slug TEXT UNIQUE,
  portfolio_description TEXT,
  bio TEXT,
  years_experience TEXT,
  clients_count TEXT,
  rating TEXT,
  instagram TEXT,
  tiktok TEXT,
  whatsapp TEXT,
  logo_url TEXT,
  address TEXT,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  service_radius_km INT DEFAULT 10,
  travel_fee_per_km INT DEFAULT 3000,
  min_home_service_fee INT DEFAULT 25000,
  accept_home_service BOOLEAN DEFAULT TRUE,
  accept_studio BOOLEAN DEFAULT TRUE,
  bank_name TEXT,
  bank_account_number TEXT,
  bank_account_name TEXT,
  bank2_name TEXT,
  bank2_account_number TEXT,
  bank2_account_name TEXT,
  ewallet_name TEXT,
  ewallet_number TEXT,
  default_pdf_template TEXT DEFAULT 'Elegant',
  invoice_rules TEXT,
  buffer_minutes INT DEFAULT 30,
  cancellation_policy TEXT,
  deposit_percentage INT DEFAULT 30
);

-- SERVICES
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT,
  description TEXT,
  price DECIMAL(12,2) NOT NULL,
  duration_min INT NOT NULL,
  is_home_service BOOLEAN DEFAULT TRUE,
  is_studio BOOLEAN DEFAULT TRUE,
  max_daily INT,
  photo_url TEXT,
  is_deleted BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ
);

-- BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id),
  client_name TEXT NOT NULL,
  client_phone TEXT,
  client_address TEXT,
  client_latitude DECIMAL(10,7),
  client_longitude DECIMAL(10,7),
  date DATE NOT NULL,
  time_start TIME NOT NULL,
  time_end TIME,
  service_name TEXT,
  service_id UUID REFERENCES services(id),
  price DECIMAL(12,2),
  travel_fee DECIMAL(12,2) DEFAULT 0,
  total_price DECIMAL(12,2),
  type TEXT DEFAULT 'studio' CHECK (type IN ('studio', 'home_service')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'done', 'cancelled', 'no_show')),
  notes TEXT,
  staff_id UUID REFERENCES users(id),
  deposit_amount DECIMAL(12,2) DEFAULT 0,
  deposit_paid BOOLEAN DEFAULT FALSE,
  cancellation_reason TEXT,
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

-- CLIENTS
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  notes TEXT,
  total_visits INT DEFAULT 0,
  total_spent DECIMAL(14,2) DEFAULT 0,
  last_visit DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INVOICES
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id),
  booking_id UUID REFERENCES bookings(id),
  client_name TEXT,
  client_phone TEXT,
  client_address TEXT,
  items JSONB NOT NULL DEFAULT '[]',
  subtotal DECIMAL(12,2),
  travel_fee DECIMAL(12,2) DEFAULT 0,
  discount DECIMAL(12,2) DEFAULT 0,
  total DECIMAL(12,2),
  status TEXT DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'partial', 'paid')),
  pdf_template TEXT,
  payment_method TEXT,
  payment_date TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES invoices(id),
  booking_id UUID REFERENCES bookings(id),
  amount DECIMAL(12,2) NOT NULL,
  method TEXT,
  reference TEXT,
  date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT,
  price DECIMAL(12,2) NOT NULL,
  cost DECIMAL(12,2),
  stock INT DEFAULT 0,
  min_stock INT DEFAULT 5,
  photo_url TEXT,
  is_deleted BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ
);

-- EXPENSES
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  category TEXT,
  date DATE,
  notes TEXT,
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PORTFOLIO
CREATE TABLE IF NOT EXISTS portfolios (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  slug TEXT UNIQUE,
  description TEXT,
  profile_photo TEXT,
  cover_photo TEXT,
  custom_config JSONB,
  updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS portfolio_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT,
  category TEXT,
  photo_url TEXT NOT NULL,
  description TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CALENDAR BLOCKS
CREATE TABLE IF NOT EXISTS calendar_blocks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time_start TIME,
  time_end TIME,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS subscriptions (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro')),
  is_trial_active BOOLEAN DEFAULT TRUE,
  trial_expires_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  payment_provider TEXT DEFAULT 'midtrans',
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity TEXT,
  entity_id TEXT,
  details TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_bookings_user_date ON bookings(user_id, date);
CREATE INDEX idx_bookings_member ON bookings(member_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_services_user ON services(user_id);
CREATE INDEX idx_clients_user ON clients(user_id);
CREATE INDEX idx_clients_member ON clients(member_id);
CREATE INDEX idx_members_user ON members(user_id);
CREATE INDEX idx_members_auth ON members(auth_id);
CREATE INDEX idx_members_phone ON members(phone);
CREATE INDEX idx_invoices_user ON invoices(user_id);
CREATE INDEX idx_invoices_member ON invoices(member_id);
CREATE INDEX idx_products_user ON products(user_id);
CREATE INDEX idx_expenses_user ON expenses(user_id, date);

-- RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolios ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Owner: full access to own data
CREATE POLICY "owner_users" ON users FOR ALL USING (auth.uid() = auth_id);
CREATE POLICY "owner_settings" ON settings FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_services" ON services FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_bookings" ON bookings FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_clients" ON clients FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_invoices" ON invoices FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_payments" ON payments FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_products" ON products FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_expenses" ON expenses FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_portfolios" ON portfolios FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_portfolio_items" ON portfolio_items FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_calendar" ON calendar_blocks FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_subscriptions" ON subscriptions FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_notifications" ON notifications FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "owner_logs" ON activity_logs FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

-- Members: own data only
CREATE POLICY "member_own" ON members FOR ALL USING (auth_id = auth.uid());
CREATE POLICY "member_bookings" ON bookings FOR SELECT USING (member_id IN (SELECT id FROM members WHERE auth_id = auth.uid()));
CREATE POLICY "member_invoices" ON invoices FOR SELECT USING (member_id IN (SELECT id FROM members WHERE auth_id = auth.uid()));

-- Public: read-only for booking pages
CREATE POLICY "public_services" ON services FOR SELECT USING (is_deleted = FALSE);
CREATE POLICY "public_portfolios" ON portfolios FOR SELECT USING (TRUE);
CREATE POLICY "public_portfolio_items" ON portfolio_items FOR SELECT USING (TRUE);
CREATE POLICY "public_calendar" ON calendar_blocks FOR SELECT USING (TRUE);
