import './index.css'

function App() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-lg p-10 text-center">
        <h1 className="text-3xl font-bold text-indigo-600 mb-2">POS Frontend</h1>
        <p className="text-gray-500 text-sm">
          ⚡ Vite + React + TypeScript + Tailwind CSS v4 is ready
        </p>
        <div className="mt-6 flex gap-3 justify-center">
          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">Vite 6</span>
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">React 19</span>
          <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">TypeScript</span>
          <span className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-xs font-medium">Tailwind v4</span>
        </div>
      </div>
    </div>
  )
}

export default App
