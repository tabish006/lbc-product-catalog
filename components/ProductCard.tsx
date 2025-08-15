'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Product } from '@/lib/supabase'
import PlaceholderImage from './PlaceholderImage'

interface ProductCardProps {
  product: Product
  showPrice: boolean
  onClick?: (product: Product) => void
}

export default function ProductCard({ product, showPrice, onClick }: ProductCardProps) {
  const [imageError, setImageError] = useState(false)
  const [imageLoading, setImageLoading] = useState(true)

  const handleImageLoad = () => {
    setImageLoading(false)
  }

  const handleImageError = () => {
    setImageError(true)
    setImageLoading(false)
  }

  const showImage = product.image_url && !imageError && product.image_url !== '/placeholder-product.jpg'

  const handleClick = () => {
    if (onClick) {
      onClick(product)
    }
  }

  return (
    <div 
      className="group relative bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden border border-gray-100 cursor-pointer"
      onClick={handleClick}
    >
      <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
        {showImage ? (
          <Image
            src={product.image_url}
            alt={product.name}
            width={400}
            height={400}
            className={`h-full w-full object-cover object-center group-hover:scale-105 transition-all duration-300 ${
              imageLoading ? 'opacity-0' : 'opacity-100'
            }`}
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
        ) : (
          <PlaceholderImage className="h-full w-full" alt={product.name} />
        )}
        
        {imageLoading && showImage && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        )}
      </div>
      
      <div className="p-4 sm:p-5">
        <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors duration-200">
          {product.name}
        </h3>
        
        <p className="text-gray-600 text-sm sm:text-base mb-4 line-clamp-2 leading-relaxed">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between">
          {showPrice && product.price ? (
            <span className="text-xl sm:text-2xl font-bold text-indigo-600">
              {product.price.toFixed(2)}
            </span>
          ) : (
            <span className="text-lg font-medium text-gray-500 italic">
              Price on request
            </span>
          )}
          
          {product.category && (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 border border-indigo-200">
              {product.category.name}
            </span>
          )}
        </div>
      </div>
      
      {/* Hover overlay effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      
      {/* Click indicator */}
      <div className="absolute top-3 right-3 bg-indigo-600 text-white text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        Click to view
      </div>
    </div>
  )
} 