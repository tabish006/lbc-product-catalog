'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import { X } from 'lucide-react'
import { Product } from '@/lib/supabase'
import PlaceholderImage from './PlaceholderImage'

interface ProductDetailModalProps {
  product: Product | null
  showPrice: boolean
  onClose: () => void
}

export default function ProductDetailModal({ product, showPrice, onClose }: ProductDetailModalProps) {
  useEffect(() => {
    if (product) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [product])

  if (!product) return null

  const showImage = product.image_url && product.image_url !== '/placeholder-product.jpg'

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[95vh] overflow-hidden shadow-2xl">
        <div className="relative h-96 sm:h-[500px] lg:h-[600px] overflow-hidden">
          {showImage ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover"
            />
          ) : (
            <PlaceholderImage className="h-full w-full" alt={product.name} />
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white rounded-full p-2 transition-all duration-200"
          >
            <X className="h-5 w-5" />
          </button>
          
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2 drop-shadow-lg">
              {product.name}
            </h1>
            {showPrice && product.price ? (
              <div className="text-xl font-bold text-yellow-300 drop-shadow-lg">
                {product.price.toFixed(2)}
              </div>
            ) : (
              <div className="text-lg font-medium text-gray-200 drop-shadow-lg italic">
                Price on request
              </div>
            )}
          </div>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
            <p className="text-gray-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
} 