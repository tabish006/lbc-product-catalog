-- Migration: Add status field to products table
-- Run this in your Supabase SQL editor

-- Add status column to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive'));

-- Update existing products to have 'active' status
UPDATE products SET status = 'active' WHERE status IS NULL;

-- Create index for status field for better performance
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);

-- Update the public read policy to only show active products
DROP POLICY IF EXISTS "Products are viewable by everyone" ON products;
CREATE POLICY "Products are viewable by everyone" ON products
  FOR SELECT USING (status = 'active');

-- Keep admin access to all products (authenticated users can see all)
CREATE POLICY "Admin can view all products" ON products
  FOR SELECT USING (auth.role() = 'authenticated');

-- Ensure the status field is included in all operations
COMMENT ON COLUMN products.status IS 'Product status: active (visible to public) or inactive (hidden from public)';
