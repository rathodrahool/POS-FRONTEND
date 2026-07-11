import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cn } from '@/utils/cn'
import { toast } from '@/hooks/useToast'
import { ConfirmationModal } from '@/components/ui/ConfirmationModal'
import { Category } from '@/features/pos/types/pos.types'
import { getCategories, createCategory, deleteCategory, getProducts } from '@/features/menu/api/menu.api'

interface CategoryListProps {
  className?: string
}

/**
 * CategoryList — brutalist categories manager synced with h4.html specs.
 * Includes items counting dynamically, close tabs, custom add inputs, delete actions.
 */
export function CategoryList({ className }: CategoryListProps) {
  const queryClient = useQueryClient()
  const [newCatName, setNewCatName] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)

  // 1. Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  // 2. Fetch products to count items per category
  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts,
  })

  // 3. Mutations
  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      setNewCatName('')
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast.success('Category deleted successfully')
      setDeleteTarget(null)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCatName.trim()) return

    const sanitizedName = newCatName.trim().toUpperCase()
    // Generate a simple code (first 3 chars of name + random if colliding)
    let generatedCode = sanitizedName.replace(/[^A-Z]/g, '').slice(0, 3)
    if (generatedCode.length < 3) {
      generatedCode = (generatedCode + 'CAT').slice(0, 3)
    }

    createMutation.mutate({
      name: sanitizedName,
      code: generatedCode,
    })
  }

  return (
    <div className={cn('w-full max-w-xl mx-auto bg-white border-2 border-black flex flex-col shadow-none relative', className)}>
      
      {/* Header (matches h4.html side-panel top) */}
      <header className="bg-black text-white flex justify-between items-center px-4 py-3 rounded-none">
        <h2 className="font-black text-lg uppercase tracking-tight m-0">MANAGE CATEGORIES</h2>
        <Link
          to="/menu"
          className="text-white hover:text-[#ff3b00] transition-colors p-1 flex items-center justify-center bg-transparent border-none cursor-pointer"
        >
          <span className="material-symbols-outlined !text-[24px]">close</span>
        </Link>
      </header>

      {/* Add Category Row input input */}
      <form onSubmit={handleSubmit} className="p-4 border-b-2 border-black flex gap-2 bg-white rounded-none">
        <input
          value={newCatName}
          onChange={(e) => setNewCatName(e.target.value)}
          placeholder="NEW CATEGORY NAME"
          type="text"
          required
          disabled={createMutation.isPending}
          className="flex-1 bg-white text-black border-2 border-black focus:ring-0 focus:border-black px-4 py-2 font-bold text-sm uppercase placeholder-gray-400 rounded-none outline-none"
        />
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="bg-[#ff3b00] text-white w-12 h-12 flex items-center justify-center border-2 border-black hover:bg-black transition-colors shrink-0 rounded-none cursor-pointer outline-none"
        >
          <span className="material-symbols-outlined font-bold">add</span>
        </button>
      </form>

      {/* Category List list scrollable */}
      <div className="flex-1 overflow-y-auto bg-white min-h-[350px]">
        {categories.length === 0 ? (
          <div className="p-8 text-center text-gray-500 font-bold uppercase text-xs">
            NO AVAILABLE CATEGORIES. REGISTER ONE ABOVE.
          </div>
        ) : (
          categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length
            return (
              <div
                key={cat.id}
                className="flex items-center px-4 py-4 border-b border-black hover:bg-gray-100 transition-colors rounded-none select-none"
              >
                {/* Grab Drag handle icon */}
                <div className="p-1 mr-3 text-black flex items-center justify-center select-none">
                  <span className="material-symbols-outlined text-gray-400">menu</span>
                </div>

                <div className="flex-1">
                  <div className="font-bold text-sm uppercase text-black leading-none">
                    {cat.name}
                  </div>
                  <div className="text-[11px] font-bold text-gray-400 mt-1 uppercase tracking-wider">
                    {count} ITEMS
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4">
                  <button
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => setDeleteTarget(cat)}
                    className="font-bold text-xs text-red-600 hover:text-black uppercase cursor-pointer bg-transparent border-none"
                  >
                    DELETE
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Footer saving indicator status */}
      <div className="p-4 bg-white border-t-2 border-black flex justify-center items-center rounded-none select-none">
        <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
          CHANGES SAVE AUTOMATICALLY
        </span>
      </div>

      <ConfirmationModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMutation.mutate(deleteTarget.id)
          }
        }}
        title="DELETE CATEGORY"
        message={`Are you sure you want to delete the category "${deleteTarget?.name}"? All associations will be updated.`}
        confirmText="DELETE"
        cancelText="CANCEL"
        variant="danger"
        isPending={deleteMutation.isPending}
      />

    </div>
  )
}
