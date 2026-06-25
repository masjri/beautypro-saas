-- Members table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR UNIQUE NOT NULL,
  name VARCHAR,
  phone VARCHAR,
  address TEXT,
  supabase_user_id UUID REFERENCES auth.users(id),
  total_visits INT DEFAULT 0,
  total_spent DECIMAL(14,2) DEFAULT 0,
  tier VARCHAR DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum')),
  points INT DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add clientEmail to bookings for linking
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS client_email VARCHAR;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS member_id UUID REFERENCES members(id);

-- Indexes for members
CREATE INDEX IF NOT EXISTS idx_members_email ON members(email);
CREATE INDEX IF NOT EXISTS idx_members_supabase_user_id ON members(supabase_user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_client_email ON bookings(client_email);
CREATE INDEX IF NOT EXISTS idx_bookings_member_id ON bookings(member_id);

-- RLS policies for members
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

-- Members can read their own data
CREATE POLICY "Members can view own profile" ON members
  FOR SELECT USING (auth.uid() = supabase_user_id);

-- Members can update their own data
CREATE POLICY "Members can update own profile" ON members
  FOR UPDATE USING (auth.uid() = supabase_user_id);

-- Admins can do everything with members
CREATE POLICY "Admins can manage members" ON members
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = auth.uid() 
      AND users.role = 'owner'
    )
  );

-- Trigger to update member stats when booking is completed
CREATE OR REPLACE FUNCTION update_member_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'done' AND OLD.status != 'done' THEN
    UPDATE members 
    SET 
      total_visits = total_visits + 1,
      total_spent = total_spent + NEW.total_price,
      points = points + FLOOR(NEW.total_price / 10000),
      updated_at = NOW()
    WHERE id = NEW.member_id;
    
    -- Update tier based on total spent
    UPDATE members 
    SET tier = CASE
      WHEN total_spent >= 5000000 THEN 'platinum'
      WHEN total_spent >= 2000000 THEN 'gold'
      WHEN total_spent >= 500000 THEN 'silver'
      ELSE 'bronze'
    END
    WHERE id = NEW.member_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER trigger_update_member_stats
  AFTER UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_member_stats();
