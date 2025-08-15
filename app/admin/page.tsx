'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, Product, Category, ProductFormData } from '@/lib/supabase'
import AdminHeader from '@/components/AdminHeader'
import ProductForm from '@/components/ProductForm'
import ProductList from '@/components/ProductList'
import CategoryManager from '@/components/CategoryManager'
import SettingsPanel from '@/components/SettingsPanel'
import LoadingSpinner from '@/components/LoadingSpinner'
import { Settings, Plus, FolderOpen } from 'lucide-react'

export default function AdminPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showCategoryManager, setShowCategoryManager] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  useEffect(() => {
    checkUser()
    fetchData()
  }, [])

  const checkUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/admin/login')
        return
      }
      setUser(user)
    } catch (error) {
      console.error('Error checking user:', error)
      router.push('/admin/login')
    } finally {
      setLoading(false)
    }
  }

  const fetchData = async () => {
    await Promise.all([
      fetchProducts(),
      fetchCategories()
    ])
  }

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(name)
        `)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setProducts(data || [])
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name')
      
      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const handleAddProduct = () => {
    setEditingProduct(null)
    setShowProductForm(true)
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setShowProductForm(true)
  }

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)
      
      if (error) throw error
      
      await fetchProducts()
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Failed to delete product')
    }
  }

  const handleProductSubmit = async (formData: ProductFormData) => {
    try {
      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(formData)
          .eq('id', editingProduct.id)
        
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('products')
          .insert([formData])
        
        if (error) throw error
      }
      
      setShowProductForm(false)
      setEditingProduct(null)
      await fetchProducts()
    } catch (error) {
      console.error('Error saving product:', error)
      alert('Failed to save product')
    }
  }

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      router.push('/admin/login')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <LoadingSpinner />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <AdminHeader user={user} onLogout={handleLogout} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
            Admin Dashboard
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            Manage your products, categories, and global settings
          </p>
        </div>

        <div className="mb-6 sm:mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={handleAddProduct}
            className="flex items-center justify-center space-x-2 p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <Plus className="h-5 w-5" />
            <span className="font-medium">Add Product</span>
          </button>
          
          <button
            onClick={() => setShowCategoryManager(true)}
            className="flex items-center justify-center space-x-2 p-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <FolderOpen className="h-5 w-5" />
            <span className="font-medium">Categories</span>
          </button>
          
          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center justify-center space-x-2 p-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <Settings className="h-5 w-5" />
            <span className="font-medium">Settings</span>
          </button>
          
          <button
            onClick={() => router.push('/')}
            className="flex items-center justify-center space-x-2 p-4 bg-gray-600 hover:bg-gray-700 text-white rounded-xl transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <span className="font-medium">View Catalog</span>
          </button>
        </div>

        <ProductList
          products={products}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
        />

        {showProductForm && (
          <ProductForm
            product={editingProduct}
            categories={categories}
            onSubmit={handleProductSubmit}
            onCancel={() => {
              setShowProductForm(false)
              setEditingProduct(null)
            }}
          />
        )}

        {showCategoryManager && (
          <CategoryManager
            categories={categories}
            onClose={() => setShowCategoryManager(false)}
            onUpdate={fetchCategories}
          />
        )}

        {showSettings && (
          <SettingsPanel
            onClose={() => setShowSettings(false)}
          />
        )}
      </main>
    </div>
  )
} 