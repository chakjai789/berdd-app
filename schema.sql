-- Schema for BerDD: The Number Operating System
-- Designed for Supabase / PostgreSQL

-- 1. Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Drop existing tables if they exist
DROP TABLE IF EXISTS comments_votes;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS assets;

-- 3. Create assets table
CREATE TABLE assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(50) NOT NULL, -- 'lottery' (สลากกินแบ่ง), 'phone' (เบอร์มงคล), 'plate' (ทะเบียนรถ)
    serial VARCHAR(100) UNIQUE NOT NULL, -- The number/serial string itself (e.g., '999999', '0999999999', 'กข 9999')
    price NUMERIC(15, 2) NOT NULL, -- Base ask price or valuation in THB
    status VARCHAR(50) DEFAULT 'verified', -- 'pending', 'verified', 'in_custody', 'sold'
    sentiment_score NUMERIC(5, 2) DEFAULT 50.00, -- Dynamic rating from 0.00 to 100.00
    popularity_index INT DEFAULT 50, -- Index from 0 to 100
    tags TEXT[] DEFAULT '{}', -- Metaphysical tags (e.g. {"เลขดัง", "โชคลาภ", "มหาเสน่ห์"})
    description TEXT, -- Meaning and spiritual explanation
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create transactions table
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
    buyer VARCHAR(255) NOT NULL,
    seller VARCHAR(255) NOT NULL,
    price NUMERIC(15, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create comments_votes table
CREATE TABLE comments_votes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_id UUID REFERENCES assets(id) ON DELETE CASCADE,
    vote_type VARCHAR(10) CHECK (vote_type IN ('up', 'down', 'none')),
    comment TEXT,
    username VARCHAR(100) DEFAULT 'Anonymous',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create profiles table
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name VARCHAR(100),
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Create member_saved_numbers table
CREATE TABLE member_saved_numbers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    serial VARCHAR(100) NOT NULL,
    name VARCHAR(255),
    notes TEXT,
    price NUMERIC(15, 2),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_assets_type ON assets(type);
CREATE INDEX idx_assets_serial ON assets(serial);
CREATE INDEX idx_transactions_asset ON transactions(asset_id);
CREATE INDEX idx_comments_asset ON comments_votes(asset_id);
CREATE INDEX idx_member_numbers_user_id ON member_saved_numbers(user_id);

-- 6. Insert seed data
INSERT INTO assets (type, serial, price, status, sentiment_score, popularity_index, tags, description) VALUES
('lottery', '999999', 50000.00, 'in_custody', 92.50, 95, ARRAY['เลขหาม', 'พารวย', 'มหาโชค'], 'เลขสลากงวดพิเศษ 999999 ตัวแทนแห่งความเจริญก้าวหน้าสูงสุด ความเชื่อด้านความมั่งคั่งอย่างไม่มีที่สิ้นสุด'),
('lottery', '123456', 2500.00, 'verified', 65.00, 70, ARRAY['เลขเรียง', 'เริ่มต้นใหม่'], 'เลขเรียงมงคล 123456 เหมาะกับการเริ่มต้นทำธุรกิจใหม่ ความก้าวหน้าทีละสเต็ป'),
('phone', '0988888888', 1250000.00, 'in_custody', 98.00, 99, ARRAY['เบอร์มังกร', 'มหาบารมี', 'ค้าขายรุ่งเรือง'], 'สุดยอดเบอร์มังกรทอง 8 แปดตัว ซินแสแนะนำสำหรับเจ้าของธุรกิจร้อยล้าน ดึงดูดทรัพย์สินเงินทองล้นพ้น'),
('phone', '0817897899', 150000.00, 'verified', 85.20, 88, ARRAY['เลขหงส์', 'เจรจาค้าขาย', 'เมตตามหานิยม'], 'กลุ่มเลขหงส์ 789 เสริมเสน่ห์ด้านการค้าขายและการเจรจาธุรกิจระดับสูง ประสบความสำเร็จในงานต่างประเทศ'),
('plate', '3กก 9999', 2450000.00, 'in_custody', 95.00, 96, ARRAY['ทะเบียนเทพ', 'แคล้วคลาด', 'บารมีสะสม'], 'ป้ายทะเบียนทองคำประมูลกรุงเทพมหานคร เลข 9 สี่ตัว เสริมวาสนาบารมี ขับขี่ปลอดภัย แคล้วคลาดพ้นภัย'),
('plate', 'ญญ 8888', 850000.00, 'verified', 78.40, 80, ARRAY['อินฟินิตี้', 'ค้าขายร่ำรวย'], 'ทะเบียนเลข 8 สี่ตัว สัญลักษณ์แห่งโชคลาภและความยั่งยืนตามหลักศาสตร์ตะวันออก');

-- Insert seed transactions
INSERT INTO transactions (asset_id, buyer, seller, price) VALUES
((SELECT id FROM assets WHERE serial = '999999'), 'มหาเศรษฐี ใจดี', 'Hub Operator A', 45000.00),
((SELECT id FROM assets WHERE serial = '0988888888'), 'บริษัท พารวย จำกัด', 'Hub Operator B', 1200000.00);

-- Insert seed comments and votes
INSERT INTO comments_votes (asset_id, vote_type, comment, username) VALUES
((SELECT id FROM assets WHERE serial = '999999'), 'up', 'เลขสวยมากครับ งวดนี้ต้องมาแน่นอน!', 'นักสุ่มเลข66'),
((SELECT id FROM assets WHERE serial = '999999'), 'up', 'เลข 9 หกตัวคือบารมีสูงสุดจริงๆ', 'สิริวรรณ'),
((SELECT id FROM assets WHERE serial = '0988888888'), 'up', 'เบอร์นี้มูลค่ามีแต่ขึ้น ไม่มีทางลดลง', 'InvestorNo1'),
((SELECT id FROM assets WHERE serial = '3กก 9999'), 'up', 'อยากได้มาก ทะเบียนประมูล 9999 หายากสุดๆ', 'CarLover');
