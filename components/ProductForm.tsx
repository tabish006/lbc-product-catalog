'use client'

import { useState, useEffect } from 'react'
import { supabase, Product, Category, ProductFormData } from '@/lib/supabase'
import { X, Upload } from 'lucide-react'
import LoadingSpinner from '@/components/LoadingSpinner'

interface ProductFormProps {
  product?: Product | null
  categories: Category[]
  onSubmit: (formData: ProductFormData) => void
  onCancel: () => void
}

export default function ProductForm({
  product,
  categories,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    price: null,
    description: '',
    category_id: 0,
    image_url: '',
    status: 'active',
  })
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [compressImage, setCompressImage] = useState(true)
  const [compressionQuality, setCompressionQuality] = useState(80)

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        price: product.price,
        description: product.description,
        category_id: product.category_id,
        image_url: product.image_url,
        status: product.status,
      })
    } else if (categories.length > 0) {
      setFormData(prev => ({ ...prev, category_id: categories[0].id }))
    }
  }, [product, categories])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    if (name === 'price') {
      const numValue = value === '' ? null : parseFloat(value)
      setFormData(prev => ({
        ...prev,
        [name]: numValue,
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const compressImageToWebP = (file: File, quality: number): Promise<File> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()
      
      img.onload = () => {
        // Calculate dimensions while maintaining aspect ratio
        const maxWidth = 1920
        const maxHeight = 1080
        let { width, height } = img
        
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height)
          width *= ratio
          height *= ratio
        }
        
        canvas.width = width
        canvas.height = height
        
        // Draw and compress image
        ctx?.drawImage(img, 0, 0, width, height)
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.webp'), {
                type: 'image/webp',
                lastModified: Date.now()
              })
              resolve(compressedFile)
            } else {
              reject(new Error('Failed to compress image'))
            }
          },
          'image/webp',
          quality / 100
        )
      }
      
      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = URL.createObjectURL(file)
    })
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setImageFile(file)
    setUploading(true)

    try {
      let fileToUpload = file
      let fileExt = 'webp'
      
      if (compressImage) {
        // Compress and convert to WebP
        fileToUpload = await compressImageToWebP(file, compressionQuality)
        fileExt = 'webp'
      } else {
        // Use original file
        fileExt = file.name.split('.').pop() || 'jpg'
      }
      
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `products/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, fileToUpload)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath)

      setFormData(prev => ({ ...prev, image_url: publicUrl }))
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.description || !formData.category_id) {
      alert('Please fill in all required fields')
      return
    }
    
    setSubmitting(true)
    try {
      await onSubmit(formData)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center p-2 sm:p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[calc(100vh-2rem)] sm:max-h-[90vh] overflow-y-auto shadow-2xl mx-auto my-auto">
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex justify-between items-start sm:items-center mb-4 sm:mb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
              {product ? 'Edit Product' : 'Add New Product'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1 -mr-2"
              aria-label="Close"
            >
              <X className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price (Optional)
              </label>
              <input
                type="number"
                name="price"
                value={formData.price || ''}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className="input-field"
                placeholder="Leave empty for price on request"
              />
              <p className="text-sm text-gray-500 mt-1">
                Leave empty if you want to show "Price on request"
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={3}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Status
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-start space-x-2 p-2 rounded-md border border-gray-200 hover:bg-gray-50">
                  <input
                    type="radio"
                    name="status"
                    value="active"
                    checked={formData.status === 'active'}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
                    className="mt-0.5 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-700">Active</div>
                    <p className="text-xs text-gray-500">Visible to public</p>
                  </div>
                </label>
                <label className="flex items-start space-x-2 p-2 rounded-md border border-gray-200 hover:bg-gray-50">
                  <input
                    type="radio"
                    name="status"
                    value="inactive"
                    checked={formData.status === 'inactive'}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
                    className="mt-0.5 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-700">Inactive</div>
                    <p className="text-xs text-gray-500">Hidden from public</p>
                  </div>
                </label>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Active products are visible to customers, inactive products are hidden but remain in your admin panel.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Image
              </label>
              
              {/* Image Compression Options */}
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex items-center space-x-3 mb-3">
                  <input
                    type="checkbox"
                    id="compress-image"
                    checked={compressImage}
                    onChange={(e) => setCompressImage(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="compress-image" className="text-sm font-medium text-gray-700">
                    Compress image to WebP format
                  </label>
                </div>
                
                {compressImage && (
                  <div className="ml-7 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm text-gray-600">Quality: {compressionQuality}%</label>
                      <span className="text-xs text-gray-500">
                        {compressionQuality >= 80 ? 'High' : compressionQuality >= 60 ? 'Medium' : 'Low'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={compressionQuality}
                      onChange={(e) => setCompressionQuality(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Smaller file</span>
                      <span>Better quality</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      WebP provides high resolution with minimal file size. 
                      {compressionQuality >= 80 ? ' High quality recommended for product images.' : 
                       compressionQuality >= 60 ? ' Balanced quality and file size.' : 
                       ' Smaller file size, may reduce quality.'}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                {formData.image_url && (
                  <div className="relative flex-shrink-0">
                    <img
                      src={formData.image_url}
                      alt="Product preview"
                      className="w-full max-w-[120px] h-auto aspect-square object-cover rounded-lg"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="inline-flex items-center justify-center w-full sm:w-auto space-x-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    {uploading ? (
                      <LoadingSpinner size="sm" variant="dots" />
                    ) : (
                      <Upload className="h-4 w-4 text-gray-600 flex-shrink-0" />
                    )}
                    <span className="text-sm text-gray-600 whitespace-nowrap">
                      {uploading ? 'Uploading...' : 'Upload Image'}
                    </span>
                  </label>
                  {formData.image_url && (
                    <p className="mt-2 text-xs text-gray-500">
                      Tap the image to change
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onCancel}
                className="btn-secondary py-2.5 px-4"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary py-2.5 px-4"
                disabled={submitting}
              >
                {submitting ? (
                  <div className="flex items-center space-x-2">
                    <LoadingSpinner size="sm" variant="dots" />
                    <span>{product ? 'Updating...' : 'Adding...'}</span>
                  </div>
                ) : (
                  <span>{product ? 'Update Product' : 'Add Product'}</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
} 