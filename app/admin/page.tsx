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
import SkeletonLoader from '@/components/SkeletonLoader'
import PageLoader from '@/components/PageLoader'
import { Settings, Plus, FolderOpen } from 'lucide-react'

export default function AdminPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showCategoryManager, setShowCategoryManager] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [filterLoading, setFilterLoading] = useState(false)
  const [deletingProduct, setDeletingProduct] = useState<number | null>(null)

  // Utility function to delete image from storage
  const deleteImageFromStorage = async (imageUrl: string) => {
    if (!imageUrl || 
        imageUrl.includes('/placeholder-product.jpg') || 
        !imageUrl.includes('supabase.co')) {
      return
    }

    try {
      const urlParts = imageUrl.split('/')
      const fileName = urlParts[urlParts.length - 1]
      const filePath = `products/${fileName}`
      
      const { error } = await supabase.storage
        .from('product-images')
        .remove([filePath])
      
      if (error) {
        console.warn('Warning: Could not delete image file from storage:', error)
      }
    } catch (error) {
      console.warn('Warning: Could not delete image file from storage:', error)
    }
  }

  // Function to apply status filter
  const applyStatusFilter = (productsToFilter: Product[], filter: 'all' | 'active' | 'inactive') => {
    if (filter === 'all') {
      setProducts(productsToFilter)
    } else {
      setProducts(productsToFilter.filter(p => p.status === filter))
    }
  }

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
      const fetchedProducts = data || []
      setAllProducts(fetchedProducts)
      applyStatusFilter(fetchedProducts, statusFilter)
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

    setDeletingProduct(productId)
    try {
      // First, get the product details to find the image URL
      const { data: product, error: fetchError } = await supabase
        .from('products')
        .select('image_url')
        .eq('id', productId)
        .single()
      
      if (fetchError) throw fetchError

      // Delete the image file from storage if it exists
      if (product?.image_url) {
        await deleteImageFromStorage(product.image_url)
      }

      // Delete the product from the database
      const { error: deleteError } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)
      
      if (deleteError) throw deleteError
      
      await fetchProducts()
    } catch (error) {
      console.error('Error deleting product:', error)
      alert('Failed to delete product')
    } finally {
      setDeletingProduct(null)
    }
  }

  const handleProductSubmit = async (formData: ProductFormData) => {
    try {
      if (editingProduct) {
        // Check if the image has changed and delete the old one
        if (editingProduct.image_url !== formData.image_url && editingProduct.image_url) {
          await deleteImageFromStorage(editingProduct.image_url)
        }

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
    return <PageLoader text="Loading admin dashboard..." variant="minimal" />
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

        {/* Status Filter */}
        <div className="mb-6 bg-white rounded-xl shadow-lg border border-gray-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Product Status Filter</h3>
              <p className="text-sm text-gray-600">
                {allProducts.filter(p => p.status === 'active').length} active • {allProducts.filter(p => p.status === 'inactive').length} inactive
              </p>
            </div>
                          <div className="flex items-center space-x-4">
                <button
                  onClick={() => {
                    setFilterLoading(true)
                    setStatusFilter('active')
                    applyStatusFilter(allProducts, 'active')
                    setTimeout(() => setFilterLoading(false), 300)
                  }}
                  disabled={filterLoading}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                    statusFilter === 'active'
                      ? 'text-white bg-green-600 border-green-600'
                      : 'text-green-700 bg-green-100 border-green-200 hover:bg-green-200'
                  } ${filterLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {filterLoading && statusFilter === 'active' ? (
                    <LoadingSpinner size="sm" variant="dots" />
                  ) : (
                    'Show Active Only'
                  )}
                </button>
                <button
                  onClick={() => {
                    setFilterLoading(true)
                    setStatusFilter('inactive')
                    applyStatusFilter(allProducts, 'inactive')
                    setTimeout(() => setFilterLoading(false), 300)
                  }}
                  disabled={filterLoading}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                    statusFilter === 'inactive'
                      ? 'text-white bg-gray-600 border-gray-600'
                      : 'text-gray-700 bg-gray-100 border-gray-200 hover:bg-gray-200'
                  } ${filterLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {filterLoading && statusFilter === 'inactive' ? (
                    <LoadingSpinner size="sm" variant="dots" />
                  ) : (
                    'Show Inactive Only'
                  )}
                </button>
                <button
                  onClick={() => {
                    setFilterLoading(true)
                    setStatusFilter('all')
                    applyStatusFilter(allProducts, 'all')
                    setTimeout(() => setFilterLoading(false), 300)
                  }}
                  disabled={filterLoading}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                    statusFilter === 'all'
                      ? 'text-white bg-indigo-600 border-indigo-600'
                      : 'text-indigo-700 bg-indigo-100 border-indigo-200 hover:bg-indigo-200'
                  } ${filterLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {filterLoading && statusFilter === 'all' ? (
                    <LoadingSpinner size="sm" variant="dots" />
                  ) : (
                    'Show All'
                  )}
                </button>
              </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-100">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-indigo-50 to-purple-50">
                  <tr>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <SkeletonLoader key={`skeleton-${index}`} type="table-row" />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <ProductList
            products={products}
            onEdit={handleEditProduct}
            onDelete={handleDeleteProduct}
            deletingProduct={deletingProduct}
          />
        )}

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