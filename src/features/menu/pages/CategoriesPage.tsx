import { useNavigate } from 'react-router-dom'
import { CategoryList } from '../components/CategoryList'
import MenuPage from './MenuPage'

/**
 * CategoriesPage — view loaded at `/menu/categories`.
 * Shows the Categories List side-panel right modal frame on top of dimmed MenuPage backdrop (matches h4.html).
 */
export default function CategoriesPage() {
  const navigate = useNavigate()

  return (
    <div className="relative w-full h-screen overflow-hidden">
      
      {/* Dimmed static MenuPage backdrop */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none select-none">
        <MenuPage />
      </div>

      {/* Solid black mask layer */}
      <div 
        className="absolute inset-0 bg-black/50 z-10 cursor-pointer"
        onClick={() => navigate('/menu')}
      />

      {/* Side-Panel drawer (matches h4.html fixed right top-0 right-0 h-full w-[30%]) */}
      <div className="fixed top-0 right-0 h-full w-full sm:w-[50%] md:w-[35%] sm:min-w-[380px] max-w-full bg-white z-20 flex flex-col border-l-2 border-black shadow-none rounded-none">
        <CategoryList className="w-full h-full border-none max-w-none mx-0" />
      </div>

    </div>
  )
}
