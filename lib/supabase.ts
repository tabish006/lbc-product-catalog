import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Category {
  id: number
  name: string
  created_at?: string
}

export interface Product {
  id: number
  name: string
  price?: number | null
  description: string
  category_id: number
  image_url: string
  status: 'active' | 'inactive'
  created_at: string
  category?: Category
}

export interface ProductFormData {
  name: string
  price?: number | null
  description: string
  category_id: number
  image_url: string
  status: 'active' | 'inactive'
}

export interface Settings {
  id: number
  show_prices: boolean
  updated_at: string
} 