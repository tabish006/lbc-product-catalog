-- Database setup for LBC Product Catalog
-- Run this in your Supabase SQL editor

-- Drop existing tables if they exist to ensure clean setup
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS settings CASCADE;

-- Create categories table
CREATE TABLE categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create products table with optional price (NULL allowed)
CREATE TABLE products (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) CHECK (price IS NULL OR price >= 0),
  description TEXT,
  category_id BIGINT REFERENCES categories(id) ON DELETE SET NULL,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create settings table for admin configuration
CREATE TABLE settings (
  id BIGSERIAL PRIMARY KEY,
  show_prices BOOLEAN DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security on tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Create policies for categories table
-- Public read access
CREATE POLICY "Categories are viewable by everyone" ON categories
  FOR SELECT USING (true);

-- Only authenticated users can insert/update/delete categories
CREATE POLICY "Categories are insertable by authenticated users only" ON categories
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Categories are updatable by authenticated users only" ON categories
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Categories are deletable by authenticated users only" ON categories
  FOR DELETE USING (auth.role() = 'authenticated');

-- Create policies for products table
-- Public read access
CREATE POLICY "Products are viewable by everyone" ON products
  FOR SELECT USING (true);

-- Only authenticated users can insert/update/delete products
CREATE POLICY "Products are insertable by authenticated users only" ON products
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Products are updatable by authenticated users only" ON products
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Products are deletable by authenticated users only" ON products
  FOR DELETE USING (auth.role() = 'authenticated');

-- Create policies for settings table
-- Public read access
CREATE POLICY "Settings are viewable by everyone" ON settings
  FOR SELECT USING (true);

-- Only authenticated users can update settings
CREATE POLICY "Settings are updatable by authenticated users only" ON settings
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Create indexes for better performance
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_created_at ON products(created_at DESC);
CREATE INDEX idx_products_name ON products USING gin(to_tsvector('english', name));

-- Insert default settings
INSERT INTO settings (show_prices) VALUES (true);

-- Insert some sample categories
INSERT INTO categories (name) VALUES
  ('Electronics'),
  ('Clothing'),
  ('Home & Garden'),
  ('Sports & Outdoors'),
  ('Books & Media');

-- Insert some sample products with optional prices
INSERT INTO products (name, price, description, category_id, image_url) VALUES
  ('Wireless Headphones', 99.99, 'High-quality wireless headphones with noise cancellation', 1, '/placeholder-product.jpg'),
  ('Smartphone', 699.99, 'Latest smartphone with advanced features', 1, '/placeholder-product.jpg'),
  ('Cotton T-Shirt', 24.99, 'Comfortable cotton t-shirt in various colors', 2, '/placeholder-product.jpg'),
  ('Garden Tool Set', NULL, 'Complete set of essential garden tools', 3, '/placeholder-product.jpg'),
  ('Yoga Mat', 34.99, 'Premium yoga mat for home and studio use', 4, '/placeholder-product.jpg'),
  ('Programming Book', NULL, 'Comprehensive guide to modern programming', 5, '/placeholder-product.jpg');

-- Create storage bucket for product images (if it doesn't exist)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing storage policies if they exist
DROP POLICY IF EXISTS "Product images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Product images can be uploaded by authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Product images can be updated by authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Product images can be deleted by authenticated users" ON storage.objects;

-- Create storage policy for product images
CREATE POLICY "Product images are publicly accessible" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "Product images can be uploaded by authenticated users" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');

CREATE POLICY "Product images can be updated by authenticated users" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-images' AND auth.role() = 'authenticated');

CREATE POLICY "Product images can be deleted by authenticated users" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images' AND auth.role() = 'authenticated'); 