import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { cn } from '@/utils/cn'
import { getCategories } from '@/features/menu/api/menu.api'

export interface MenuItemFormData {
  name: string
  code: string
  price: number
  categoryId: string
  isAvailable: boolean
  preparationTimeMinutes: number
  description?: string
}

interface ItemFormProps {
  initialData?: MenuItemFormData
  onSubmit: (data: MenuItemFormData) => void
  onCancel: () => void
  onDelete?: () => void
  isPending?: boolean
  submitLabel?: string
  isEdit?: boolean
  className?: string
}

/**
 * ItemForm — profile builder modal sheet matching h3.html 100%.
 */
export function ItemForm({
  initialData,
  onSubmit,
  onCancel,
  onDelete,
  isPending = false,
  isEdit = false,
  className,
}: ItemFormProps) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [price, setPrice] = useState(0)
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  const [isAvailable, setIsAvailable] = useState(true)
  const [prepTime, setPrepTime] = useState(10) // default value
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false)

  // 1. Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  // 2. Hydrate form if edit profile exists
  useEffect(() => {
    if (initialData) {
      setName(initialData.name)
      setCode(initialData.code)
      setPrice(initialData.price)
      setCategoryId(initialData.categoryId)
      setIsAvailable(initialData.isAvailable)
      setPrepTime(initialData.preparationTimeMinutes)
      setDescription(initialData.description || '')
    }
  }, [initialData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !code || price <= 0 || !categoryId) return

    onSubmit({
      name: name.toUpperCase(),
      code: code.toUpperCase(),
      price,
      categoryId,
      isAvailable,
      preparationTimeMinutes: prepTime,
      description,
    })
  }

  return (
    <div
      className={cn(
        'w-full max-w-2xl bg-white border-2 border-black flex flex-col shadow-none relative pointer-events-auto',
        className
      )}
    >
      {/* Modal Header */}
      <header className="bg-black text-white flex justify-between items-center px-4 py-3 border-b-2 border-black rounded-none">
        <h2 className="font-extrabold text-sm uppercase tracking-wider m-0">
          {isEdit ? 'EDIT ITEM' : 'ADD ITEM'}
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="text-white hover:text-[#ff3b00] cursor-pointer flex items-center justify-center p-1 bg-transparent border-none outline-none"
        >
          <span className="material-symbols-outlined !text-[20px]">close</span>
        </button>
      </header>

      <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4 max-h-[65vh] overflow-y-auto">
        
        {/* Row 1: Code & Name */}
        <div className="flex flex-col sm:flex-row gap-2 w-full">
          <div className="w-full sm:w-1/4 flex flex-col gap-1">
            <label className="text-[10px] font-bold text-black uppercase">Item Code</label>
            <input
              type="text"
              placeholder="e.g. A01"
              value={code}
              maxLength={6}
              required
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full h-10 px-3 border-2 border-black font-mono font-bold text-xs uppercase outline-none focus:border-4"
            />
          </div>
          <div className="w-full sm:w-3/4 flex flex-col gap-1">
            <label className="text-[10px] font-bold text-black uppercase">Item Name</label>
            <input
              type="text"
              placeholder="Enter item name"
              value={name}
              required
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 border-2 border-black font-bold text-xs uppercase outline-none focus:border-4"
            />
          </div>
        </div>

        {/* Row 2: Category & Price */}
        <div className="flex flex-col sm:flex-row gap-2 w-full">
          <div className="w-full sm:w-1/2 flex flex-col gap-1">
            <label className="text-[10px] font-bold text-black uppercase">Category</label>
            <div className="relative w-full">
              <button
                type="button"
                onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                className="w-full h-10 px-3 border-2 border-black font-bold text-xs uppercase bg-white cursor-pointer outline-none flex justify-between items-center text-left"
              >
                <span>
                  {categories.find((c) => c.id === categoryId)?.name || 'SELECT CATEGORY'}
                </span>
                <span className="material-symbols-outlined !text-[16px]">
                  {isCategoryDropdownOpen ? 'expand_less' : 'expand_more'}
                </span>
              </button>
              
              <input
                type="hidden"
                value={categoryId}
                required
                readOnly
              />

              {isCategoryDropdownOpen && (
                <div className="absolute top-[42px] left-0 right-0 max-h-40 overflow-y-auto bg-white border-2 border-black z-30 shadow-none">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategoryId(cat.id)
                        setIsCategoryDropdownOpen(false)
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-black hover:text-white border-b border-black last:border-b-0 font-bold text-xs uppercase cursor-pointer bg-white text-black transition-none"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="w-full sm:w-1/2 flex flex-col gap-1">
            <label className="text-[10px] font-bold text-black uppercase">Price</label>
            <div className="relative w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 font-bold text-black text-xs">₹</span>
              <input
                type="number"
                step="0.01"
                min="0.1"
                placeholder="0.00"
                value={price || ''}
                required
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full h-10 px-3 pl-8 text-right border-2 border-black font-bold text-xs outline-none focus:border-4"
              />
            </div>
          </div>
        </div>

        {/* Row 3: Description */}
        <div className="flex flex-col gap-1 w-full">
          <label className="text-[10px] font-bold text-black uppercase">Short description (optional)</label>
          <textarea
            placeholder="Enter ingredients or preparation details..."
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 border-2 border-black font-bold text-xs uppercase resize-none outline-none focus:border-4"
          />
        </div>



        {/* Row 4: Image Upload Upload */}
        <div className="flex flex-col w-full">
          <label className="text-[10px] font-bold text-black uppercase">Add Image (optional)</label>
          <div className="w-full border-2 border-dashed border-black bg-[#fefefe] p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-none select-none">
            <span className="material-symbols-outlined text-black mb-1 !text-[28px]">image</span>
            <span className="font-bold text-[10px] text-black uppercase">Click to upload image asset</span>
          </div>
        </div>

        {/* Row 5: Availability Toggle */}
        <div className="flex justify-between items-center w-full mt-2 pt-3 border-t-2 border-black">
          <span className="font-bold text-xs uppercase text-black">Available for Order</span>
          
          <button
            type="button"
            onClick={() => setIsAvailable(!isAvailable)}
            className="relative inline-flex items-center w-16 h-8 border-2 border-black cursor-pointer select-none transition-none outline-none shrink-0"
            style={{ backgroundColor: isAvailable ? '#ff3b00' : '#e5e5e5' }}
            aria-label="Available for order toggle switch"
          >
            <span
              className={cn(
                'absolute top-[-2px] bottom-[-2px] w-7 bg-black transition-all duration-100',
                isAvailable ? 'left-[30px]' : 'left-[-2px]'
              )}
            />
          </button>
        </div>

        {/* Modal Footer Controls */}
        <div className="flex border-t-2 border-black pt-4 mt-2 gap-2">
          {isEdit && onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="w-1/3 border-2 border-red-600 bg-white text-red-600 font-bold py-3 uppercase hover:bg-red-50 transition-none cursor-pointer outline-none"
            >
              DELETE
            </button>
          )}
          <button
            type="button"
            onClick={onCancel}
            className={cn(
              isEdit && onDelete ? 'w-1/3' : 'w-1/2',
              'border-2 border-black bg-white text-black font-bold py-3 uppercase hover:bg-gray-100 transition-none cursor-pointer outline-none'
            )}
          >
            CANCEL
          </button>
          <button
            type="submit"
            disabled={isPending}
            className={cn(
              isEdit && onDelete ? 'w-1/3' : 'w-1/2',
              'border-2 border-[#ff3b00] bg-[#ff3b00] text-white font-bold py-3 uppercase hover:opacity-95 transition-none cursor-pointer outline-none'
            )}
          >
            {isPending ? 'SAVING...' : isEdit ? 'SAVE ITEM' : 'ADD ITEM'}
          </button>
        </div>

      </form>
    </div>
  )
}
