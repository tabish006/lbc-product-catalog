'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase, Product, Category, Settings } from '@/lib/supabase'
import ProductCard from '@/components/ProductCard'
import CategoryFilter from '@/components/CategoryFilter'
import SearchBox from '@/components/SearchBox'
import Header from '@/components/Header'
import LoadingSpinner from '@/components/LoadingSpinner'
import ProductDetailModal from '@/components/ProductDetailModal'

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [settings, setSettings] = useState<Settings | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const [isIntersecting, setIsIntersecting] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const observerRef = useRef<HTMLDivElement>(null)

  const ITEMS_PER_PAGE = 12

  useEffect(() => {
    fetchCategories()
    fetchSettings()
    fetchProducts()
  }, [])

  useEffect(() => {
    setPage(0)
    fetchProducts(true)
  }, [selectedCategory, searchQuery])

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !loadingMore) {
          loadMore()
        }
      },
      { threshold: 0.1 }
    )

    if (observerRef.current) {
      observer.observe(observerRef.current)
    }

    return () => observer.disconnect()
  }, [hasMore, loadingMore])

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .single()
      
      if (error) throw error
      setSettings(data)
    } catch (error) {
      console.error('Error fetching settings:', error)
      // Set default settings if fetch fails
      setSettings({ id: 1, show_prices: true, updated_at: new Date().toISOString() })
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

  const fetchProducts = async (reset = false) => {
    try {
      setLoadingMore(true)
      
      let query = supabase
        .from('products')
        .select(`
          *,
          category:categories(name)
        `)
        .order('created_at', { ascending: false })

      if (selectedCategory) {
        query = query.eq('category_id', selectedCategory)
      }

      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`)
      }

      const currentPage = reset ? 0 : page
      const from = currentPage * ITEMS_PER_PAGE
      const to = from + ITEMS_PER_PAGE - 1

      query = query.range(from, to)

      const { data, error } = await query

      if (error) throw error

      if (reset) {
        setProducts(data || [])
        setPage(0)
      } else {
        // Ensure no duplicate products by checking IDs
        setProducts(prev => {
          const existingIds = new Set(prev.map(p => p.id))
          const newProducts = (data || []).filter(p => !existingIds.has(p.id))
          return [...prev, ...newProducts]
        })
      }

      setHasMore((data || []).length === ITEMS_PER_PAGE)
      setLoading(false)
      setLoadingMore(false)
    } catch (error) {
      console.error('Error fetching products:', error)
      setLoading(false)
      setLoadingMore(false)
    }
  }

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      setPage(prev => prev + 1)
      fetchProducts()
    }
  }, [loadingMore, hasMore])

  const handleCategoryChange = (categoryId: number | null) => {
    setSelectedCategory(categoryId)
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product)
  }

  const closeProductModal = () => {
    setSelectedProduct(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mb-6 sm:mb-8 text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
            Product Catalog
          </h1>
          <p className="text-base sm:text-lg text-gray-600">
            Discover our amazing collection of products
          </p>
        </div>

        <div className="mb-6 sm:mb-8 flex flex-col gap-4">
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
          <SearchBox onSearch={handleSearch} />
        </div>

        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No products found. Try adjusting your filters or search query.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 mb-8">
              {products.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  showPrice={settings?.show_prices ?? true}
                  onClick={handleProductClick}
                />
              ))}
            </div>

            {/* Infinite scroll trigger */}
            {hasMore && (
              <div ref={observerRef} className="text-center py-4">
                {loadingMore && (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                    <span className="text-gray-600">Loading more products...</span>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          showPrice={settings?.show_prices ?? true}
          onClose={closeProductModal}
        />
      )}
    </div>
  )
} 