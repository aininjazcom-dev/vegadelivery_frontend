import { Button } from '@/components/ui/button'
import { Package, Users, Plus, X } from 'lucide-react'

interface AdminSidebarProps {
  currentView: string
  onViewChange: (view: 'products' | 'users' | 'add-product' | 'edit-product') => void
  onClose?: () => void
}

export function AdminSidebar({ currentView, onViewChange, onClose }: AdminSidebarProps) {
  const menuItems = [
    { id: 'products', label: 'View All Products', icon: Package },
    { id: 'users', label: 'View All Users', icon: Users },
    { id: 'add-product', label: 'Add Product', icon: Plus },
  ]

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-screen shadow-lg">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Admin Panel</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="lg:hidden text-gray-600 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <Button
                key={item.id}
                variant={currentView === item.id ? "default" : "ghost"}
                className={`w-full justify-start gap-3 ${
                  currentView === item.id 
                    ? 'bg-[#00D4AA] text-white hover:bg-[#00D4AA]/90' 
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                onClick={() => onViewChange(item.id as any)}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Button>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}