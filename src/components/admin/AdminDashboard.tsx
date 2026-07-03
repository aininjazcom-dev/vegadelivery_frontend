import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Menu, X, Leaf } from 'lucide-react'
import { AdminSidebar } from './AdminSidebar'
import { AdminProductsList } from './AdminProductsList'
import { AdminUsersList } from './AdminUsersList'
import { AdminAddProduct } from './AdminAddProduct'
import { AdminEditProduct } from './AdminEditProduct'
import { useNavigate } from 'react-router-dom'

type AdminView = 'products' | 'users' | 'add-product' | 'edit-product'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [currentView, setCurrentView] = useState<AdminView>('products')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleEditProduct = (productId: string) => {
    setSelectedProductId(productId)
    setCurrentView('edit-product')
  }

  const renderContent = () => {
    switch (currentView) {
      case 'products':
        return <AdminProductsList onEditProduct={handleEditProduct} />
      case 'users':
        return <AdminUsersList />
      case 'add-product':
        return <AdminAddProduct onCancel={() => setCurrentView('products')} />
      case 'edit-product':
        return (
          <AdminEditProduct 
            productId={selectedProductId} 
            onCancel={() => setCurrentView('products')} 
          />
        )
      default:
        return <AdminProductsList onEditProduct={handleEditProduct} />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-[#00D4AA] text-white p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden text-white hover:bg-white/20"
            >
              <Menu className="h-5 w-5" />
            </Button>
            
            <div className="flex items-center gap-2">
              <Leaf className="h-8 w-8" />
              <h1 className="text-xl font-bold">GreensWay</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-sm font-medium">Welcome Admin!</span>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/signup')}
              className="bg-white text-[#00D4AA] hover:bg-gray-100 border-white"
            >
              Signup
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/user-login')}
              className="bg-white text-[#00D4AA] hover:bg-gray-100 border-white"
            >
              Login
            </Button>
          </div>
        </div>
      </header>
      
      <div className="flex relative">
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        
        {/* Sidebar */}
        <div className={`
          fixed lg:static inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <AdminSidebar 
            currentView={currentView} 
            onViewChange={(view) => {
              setCurrentView(view)
              setSidebarOpen(false)
            }}
            onClose={() => setSidebarOpen(false)}
          />
        </div>
        
        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-6 lg:ml-0">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  )
}