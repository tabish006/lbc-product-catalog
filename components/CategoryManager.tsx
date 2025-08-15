'use client'

import { useState } from 'react'
import { supabase, Category } from '@/lib/supabase'
import { X, Plus, Edit2, Trash2 } from 'lucide-react'

interface CategoryManagerProps {
  categories: Category[]
  onClose: () => void
  onUpdate: () => void
}

export default function CategoryManager({ categories, onClose, onUpdate }: CategoryManagerProps) {
  const [newCategoryName, setNewCategoryName] = useState('')
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editName, setEditName] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCategoryName.trim()) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('categories')
        .insert([{ name: newCategoryName.trim() }])

      if (error) throw error

      setNewCategoryName('')
      onUpdate()
    } catch (error) {
      console.error('Error adding category:', error)
      alert('Failed to add category')
    } finally {
      setLoading(false)
    }
  }

  const handleEditCategory = async (category: Category) => {
    if (!editName.trim()) return

    setLoading(true)
    try {
      const { error } = await supabase
        .from('categories')
        .update({ name: editName.trim() })
        .eq('id', category.id)

      if (error) throw error

      setEditingCategory(null)
      setEditName('')
      onUpdate()
    } catch (error) {
      console.error('Error updating category:', error)
      alert('Failed to update category')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCategory = async (categoryId: number) => {
    if (!confirm('Are you sure you want to delete this category? Products in this category will become uncategorized.')) return

    setLoading(true)
    try {
      // First, update products to remove category reference
      await supabase
        .from('products')
        .update({ category_id: null })
        .eq('category_id', categoryId)

      // Then delete the category
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', categoryId)

      if (error) throw error

      onUpdate()
    } catch (error) {
      console.error('Error deleting category:', error)
      alert('Failed to delete category')
    } finally {
      setLoading(false)
    }
  }

  const startEditing = (category: Category) => {
    setEditingCategory(category)
    setEditName(category.name)
  }

  const cancelEditing = () => {
    setEditingCategory(null)
    setEditName('')
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Manage Categories
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Add new category form */}
          <form onSubmit={handleAddCategory} className="mb-6">
            <div className="flex space-x-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category name"
                className="input-field flex-1"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !newCategoryName.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Categories list */}
          <div className="space-y-3">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                {editingCategory?.id === category.id ? (
                  <div className="flex items-center space-x-2 flex-1">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="input-field flex-1"
                      disabled={loading}
                    />
                    <button
                      onClick={() => handleEditCategory(category)}
                      disabled={loading || !editName.trim()}
                      className="btn-primary px-3 py-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Save
                    </button>
                    <button
                      onClick={cancelEditing}
                      disabled={loading}
                      className="btn-secondary px-3 py-1 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-gray-900 font-medium">
                      {category.name}
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => startEditing(category)}
                        disabled={loading}
                        className="text-primary-600 hover:text-primary-900 p-1"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id)}
                        disabled={loading}
                        className="text-red-600 hover:text-red-900 p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {categories.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No categories found. Add your first category to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 