import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getProducts, getCategories, updateProduct } from '@/features/menu/api/menu.api'
import { MenuItemCard } from '@/features/menu/components/MenuItemCard'
import { cn } from '@/utils/cn'

/**
 * MenuPage — main catalog control panel view `/menu`.
 * Grid list of all products, category tabs filter, search bar, and availability toggle.
 * Matches h2.html 100% brutalist styling and layout rules.
 */
export default function MenuPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState<string>('')

  // 1. Fetch catalog products
  const { data: products = [], isLoading: isProductsLoading } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts,
  })

  // 2. Fetch categories
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  // 3. Toggle availability status
  const toggleMutation = useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
      updateProduct(id, { isAvailable }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })

  const handleToggle = (id: string, currentlyAvailable: boolean) => {
    toggleMutation.mutate({ id, isAvailable: !currentlyAvailable })
  }

  // 4. Filtering logic
  const filteredProducts = products.filter((prod) => {
    const resolvedCat = categories.find((c) => c.id === prod.categoryId)
    const categoryName = resolvedCat?.name || ''
    
    // Category match
    const matchesCategory =
      selectedCategory === 'ALL' ||
      categoryName.toUpperCase() === selectedCategory.toUpperCase()

    // Search query match (by name or code)
    const matchesSearch =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.code.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesCategory && matchesSearch
  })

  return (
    <div className="flex flex-col h-screen w-full bg-[#e2e2e2] pt-[80px] overflow-hidden">
      
      {/* Category Tabs Header Bar (embedded inside the top main) */}
      <section className="w-full flex items-center bg-white p-2 overflow-x-auto whitespace-nowrap gap-2 shrink-0 select-none border-b-2 border-black">
        <h2 className="font-black text-black text-lg mr-4 uppercase select-none pl-2">MENU</h2>
        
        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={cn(
              'px-4 py-1.5 text-xs font-bold uppercase transition-none border-2 shrink-0 cursor-pointer',
              selectedCategory === 'ALL'
                ? 'bg-black text-white border-black'
                : 'bg-white text-black border-black hover:bg-black hover:text-white'
            )}
          >
            ALL
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={cn(
                'px-4 py-1.5 text-xs font-bold uppercase transition-none border-2 shrink-0 cursor-pointer',
                selectedCategory.toUpperCase() === cat.name.toUpperCase()
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black hover:bg-black hover:text-white'
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Edit controls buttons */}
        <div className="ml-auto flex gap-2 shrink-0 pr-2">
          <button
            type="button"
            onClick={() => navigate('/menu/categories')}
            className="px-4 py-1.5 bg-white text-black border-2 border-black hover:bg-black hover:text-white font-bold uppercase tracking-wider text-xs flex items-center gap-1 cursor-pointer transition-none"
          >
            CATEGORIES
            <span className="material-symbols-outlined text-[14px]">expand_more</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/menu/items/new')}
            className="px-4 py-1.5 bg-white text-black border-2 border-black hover:bg-[#ff3b00] hover:border-[#ff3b00] hover:text-white font-bold uppercase tracking-wider text-xs flex items-center gap-1 cursor-pointer transition-none"
          >
            + ADD ITEM
          </button>
        </div>
      </section>

      {/* SEARCH BAR (matches h2.html) */}
      <section className="w-full bg-[#f5f5f5] px-4 py-3 shrink-0 border-b border-black">
        <div className="relative w-full border-2 border-black bg-white h-12 flex items-center px-3">
          <span className="material-symbols-outlined text-black font-bold mr-2 select-none">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search item name or code"
            className="w-full h-full bg-transparent border-none outline-none focus:ring-0 font-bold text-sm text-black placeholder-gray-400 uppercase"
          />
        </div>
      </section>

      {/* MAIN PRODUCTS GRID LIST (matches h2.html) */}
      <main className="flex-1 p-4 overflow-y-auto pb-6">
        {isProductsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, idx) => (
              <div key={idx} className="h-40 bg-white border-2 border-black animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="w-full bg-white border-2 border-black py-16 px-4 text-center select-none rounded-none flex flex-col items-center justify-center">
            <h3 className="font-extrabold text-base text-black uppercase tracking-wider">NO CATALOG PRODUCTS MATCHED</h3>
            <p className="text-gray-500 font-bold text-xs mt-2 uppercase tracking-widest">Adjust filters or register new product listings.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map((prod) => {
              const matchedCat = categories.find((c) => c.id === prod.categoryId)
              return (
                <MenuItemCard
                  key={prod.id}
                  product={prod}
                  categoryName={matchedCat?.name}
                  onToggleStatus={handleToggle}
                  disabled={toggleMutation.isPending}
                />
              )
            })}
          </div>
        )}
      </main>

    </div>
  )
}
