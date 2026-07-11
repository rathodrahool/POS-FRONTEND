import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProducts, createProduct, updateProduct, deleteProduct } from '@/features/menu/api/menu.api'
import { ItemForm, MenuItemFormData } from '@/features/menu/components/ItemForm'
import { ConfirmationModal } from '@/components/ui/ConfirmationModal'
import { toast } from '@/hooks/useToast'
import { useState } from 'react'
import MenuPage from './MenuPage'

/**
 * ItemFormPage — handles creation of new items (at `/menu/items/new`)
 * or modification of key attributes of existing products (at `/menu/items/:itemId`).
 * Displays Modal container in absolute center on top of dimmed MenuPage backdrop.
 */
export default function ItemFormPage() {
  const { itemId } = useParams<{ itemId?: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = itemId !== undefined && itemId !== 'new'
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  // 1. Fetch product if editing
  const { data: products = [], isLoading: isProductsLoading } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts,
    enabled: isEdit,
  })

  // Find edit product match from fetched queries cache
  const editProduct = products.find((p) => p.id === itemId)

  // 2. Mutations
  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success('Product deleted successfully')
      setConfirmDeleteOpen(false)
      navigate('/menu')
    },
  })

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      navigate('/menu')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: Partial<MenuItemFormData> }) =>
      updateProduct(productId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      navigate('/menu')
    },
  })

  const handleSubmit = (formData: MenuItemFormData) => {
    if (isEdit && itemId) {
      updateMutation.mutate({ productId: itemId, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const initialData: MenuItemFormData | undefined = editProduct
    ? {
        name: editProduct.name,
        code: editProduct.code,
        price: editProduct.price,
        categoryId: editProduct.categoryId,
        isAvailable: editProduct.isAvailable,
        preparationTimeMinutes: editProduct.preparationTimeMinutes,
        description: editProduct.description,
      }
    : undefined

  return (
    <div className="relative w-full h-screen overflow-hidden">
      
      {/* Dimmed static MenuPage backdrop */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none select-none">
        <MenuPage />
      </div>

      {/* Solid black mask layer */}
      <div className="absolute inset-0 bg-black/50 z-10 pointer-events-none" />

      {/* Modal Container Overlay centered centering */}
      <div className="absolute inset-0 z-20 flex items-center justify-center pt-[90px] pb-6 px-4">
        {isEdit && isProductsLoading ? (
          <div className="w-full max-w-md bg-white border-2 border-black p-8 text-center font-bold tracking-wider animate-pulse">
            RETRIEVING PRODUCT PROFILE DATA...
          </div>
        ) : (
          <ItemForm
            initialData={initialData}
            isEdit={isEdit}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/menu')}
            onDelete={() => setConfirmDeleteOpen(true)}
            isPending={createMutation.isPending || updateMutation.isPending}
          />
        )}
      </div>

      <ConfirmationModal
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={() => {
          if (itemId) {
            deleteMutation.mutate(itemId)
          }
        }}
        title="DELETE MENU ITEM"
        message={`Are you sure you want to delete "${editProduct?.name}"? This action cannot be undone.`}
        confirmText="DELETE"
        cancelText="CANCEL"
        variant="danger"
        isPending={deleteMutation.isPending}
      />

    </div>
  )
}
