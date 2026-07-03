import { useNavigate, useLocation } from "react-router-dom"
import { useCart } from "@/hooks/useCart"
import { Utensils, Store, Search, ShoppingBag, UserCircle2 } from "lucide-react"

const BottomNav = () => {
      const navigate = useNavigate()
      const location = useLocation()
      const { getTotalItems } = useCart()
      const cartItemsCount = getTotalItems()

      const isActive = (path: string) => {
            if (path === '/home') return location.pathname === '/home';
            if (path === '/categories') return location.pathname.startsWith('/categories') || location.pathname.startsWith('/category/');
            if (path === '/search') return location.pathname === '/search';
            if (path === '/cart') return location.pathname === '/cart';
            if (path === '/profile') return location.pathname === '/profile';
            return false;
      }

      const navItems = [
            { name: 'Food', icon: <Utensils className="h-6 w-6" />, path: '/home' },
            { name: 'Grocery', icon: <Store className="h-6 w-6" />, path: '/categories' },
            { name: 'Search', icon: <Search className="h-6 w-6" />, path: '/search' },
            { name: 'Carts', icon: <ShoppingBag className="h-6 w-6" />, path: '/cart', badge: cartItemsCount },
            // { name: 'Account', icon: <UserCircle2 className="h-6 w-6" />, path: '/profile' }, // Pic 2 only shows 4 items.
      ]

      return (
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around py-3 pb-5 z-50">
                  {navItems.map((item) => {
                        const active = isActive(item.path);
                        return (
                              <div
                                    key={item.name}
                                    onClick={() => navigate(item.path)}
                                    className={`flex flex-col items-center gap-1 cursor-pointer relative w-16 ${active ? 'text-pink-600' : 'text-gray-500'}`}
                              >
                                    {item.icon}
                                    <span className={`text-[10px] ${active ? 'font-bold' : 'font-medium'}`}>{item.name}</span>
                                    {item.badge && item.badge > 0 ? (
                                          <div className="absolute -top-1 right-2 bg-pink-500 text-white w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold animate-in zoom-in duration-300 border border-white">
                                                {item.badge}
                                          </div>
                                    ) : null}
                              </div>
                        )
                  })}
            </div>
      )
}

export default BottomNav
