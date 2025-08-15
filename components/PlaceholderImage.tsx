'use client'

import { ImageIcon } from 'lucide-react'

interface PlaceholderImageProps {
  className?: string
  alt?: string
}

export default function PlaceholderImage({ className = '', alt = 'Product placeholder' }: PlaceholderImageProps) {
  return (
    <div className={`bg-gray-200 flex items-center justify-center ${className}`}>
      <div className="text-center">
        <ImageIcon className="mx-auto h-8 w-8 text-gray-400 mb-2" />
        <p className="text-xs text-gray-500">No Image</p>
      </div>
    </div>
  )
} 