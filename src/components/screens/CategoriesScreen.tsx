import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Plus, MapPin, Search, Star, Clock, UserCircle2, ChevronRight } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { useCategories, useProductsByCategory } from "@/hooks/useProducts"
import { useGroceryStores } from "@/hooks/useRestaurants"
import BottomNav from "@/components/common/BottomNav"
import { toast } from "sonner"

const categoryIcons: Record<string, string> = {
  'vegetables': '🥬',
  'fruits': '🍎',
  'dairy': '🥛',
  'drinks': '🧃',
  'grain': '🌾',
  'cheese': '🧀',
  'oil': '🫒',
  'biscuit': '🍪'
}

const CategoriesScreen = () => {
  const navigate = useNavigate()
  const { categoryId } = useParams()
  const addToCart = useAppStore(state => state.addToCart)
  const { selectedAddress } = useAppStore()

  const { categories, loading: categoriesLoading } = useCategories()
  const { products, loading: productsLoading } = useProductsByCategory(categoryId)
  const { groceryStores, loading: groceryLoading } = useGroceryStores()
  
  const [searchQuery, setSearchQuery] = useState("")

  const isAllCategories = !categoryId
  const currentCategory = categories.find(cat => cat.slug === categoryId)

  // Grocery Home Page Data (Mirrors HomeScreen.tsx)
  const groceryBanners = [
    { id: 1, title: 'Fresh Veggies 20% Off', bg: 'bg-[#EAFDF8]', text: 'text-[#0C6A58]', img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300' },
    { id: 2, title: 'Dairy Essentials Daily', bg: 'bg-blue-50', text: 'text-blue-900', img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=300' },
    { id: 3, title: 'Free Delivery on Grocery', bg: 'bg-[#FFF9E6]', text: 'text-amber-900', img: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&q=80&w=300' },
  ]

  const promoBanners = [
    { id: 1, type: 'deal', title: 'Weekend Grocery Deal', subtitle: 'Flat 20% off', color: 'bg-emerald-600', img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200' },
    { id: 2, type: 'discount', title: 'Fresh Deals', subtitle: '🍎', color: 'bg-[#FFE4E1]', img: null },
    { id: 3, type: 'deal', title: 'Snacks & Bites', subtitle: 'Buy 2 Get 1', color: 'bg-amber-500', img: 'https://images.unsplash.com/photo-1499636138143-bd649043ea52?auto=format&fit=crop&q=80&w=200' },
    { id: 4, type: 'deal', title: 'Dairy & Eggs Deal', subtitle: 'Up to 15% off', color: 'bg-blue-600', img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=200' },
    { id: 5, type: 'deal', title: 'Organic Pantry', subtitle: 'Flat 10% discount', color: 'bg-teal-700', img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=200' },
  ]

  // Filter grocery stores based on search query
  const filteredGroceryStores = searchQuery
    ? groceryStores.filter(store => store.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : groceryStores

  // If a category ID is present, we show the subcategory product list grid
  if (!isAllCategories) {
    const title = currentCategory?.name || 'Category'
    return (
      <div className="min-h-screen bg-background pb-20 font-sans animate-fade-in">
        <div className="p-6">
          <div className="flex items-center mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold ml-4">{title}</h1>
          </div>

          {/* Categories Horizontal Slider */}
          <div className="flex overflow-x-auto gap-4 mb-6 hide-scrollbar">
            {categoriesLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex-shrink-0 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-xl bg-muted animate-pulse mb-2" />
                  <div className="h-3 w-12 bg-muted animate-pulse rounded" />
                </div>
              ))
            ) : (
              categories.map((category) => {
                const icon = categoryIcons[category.slug] || category.icon_name || '📦'
                const isActive = category.slug === categoryId
                return (
                  <button
                    key={category.id}
                    onClick={() => navigate(`/category/${category.slug}`)}
                    className={`flex-shrink-0 flex flex-col items-center p-2 rounded-xl transition-colors min-w-[70px] ${isActive ? 'bg-primary/10' : 'hover:bg-accent'}`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-xl mb-2 border border-gray-100">
                      {icon}
                    </div>
                    <span className={`text-xs text-center ${isActive ? 'font-bold text-primary' : 'text-gray-600'}`}>{category.name}</span>
                  </button>
                )
              })
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 overflow-y-auto max-h-screen pb-24 hide-scrollbar">
            {productsLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="bg-white rounded-2xl shadow-product p-4">
                  <div className="w-full h-32 bg-muted animate-pulse rounded-lg mb-3" />
                  <div className="h-4 bg-muted animate-pulse rounded mb-1" />
                  <div className="h-5 w-16 bg-muted animate-pulse rounded mb-3" />
                  <div className="h-8 w-full bg-muted animate-pulse rounded" />
                </div>
              ))
            ) : products.length > 0 ? (
              products.map((product) => (
                <div key={product.id} className="bg-white rounded-2xl shadow-product p-4">
                  <div
                    className="cursor-pointer"
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    <img
                      src={product.image_url || '/placeholder.svg'}
                      alt={product.name}
                      className="w-full h-32 object-cover rounded-lg mb-3"
                    />
                    <h3 className="font-semibold mb-1">{product.name}</h3>
                    <p className="text-primary font-bold text-lg">₹{Number(product.price).toFixed(2)}</p>
                  </div>

                  <Button
                    onClick={() => {
                      addToCart(product)
                      toast.success(`Added ${product.name} to cart`, {
                        description: "View your cart to checkout",
                        action: {
                          label: "Go to Cart",
                          onClick: () => navigate('/cart')
                        }
                      })
                    }}
                    variant="greens"
                    size="sm"
                    className="w-full mt-3 flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center py-8">
                <p className="text-muted-foreground">No products found</p>
              </div>
            )}
          </div>
        </div>
        <BottomNav />
      </div>
    )
  }

  // If categoryId is absent, render the Grocery Home Page (alignments, margins, styles exactly matching HomeScreen.tsx)
  return (
    <div className="min-h-screen bg-neutral-50 pb-20 font-sans animate-fade-in">
      {/* 1. Header & Location */}
      <div className="bg-white p-4 sticky top-0 z-20 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-1 cursor-pointer">
            <MapPin className="h-5 w-5 text-gray-700" />
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground font-medium">Delivering to</span>
              <span className="font-bold text-sm text-gray-900 leading-tight line-clamp-1 max-w-[200px]">
                {selectedAddress || 'Select Location'}
              </span>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="text-gray-600 rounded-full bg-gray-100" onClick={() => navigate('/profile')}>
            <UserCircle2 className="h-6 w-6" />
          </Button>
        </div>

        {/* 2. Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            placeholder="Search for grocery stores or products"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 bg-gray-100 border-none rounded-full text-sm font-medium focus-visible:ring-1 focus-visible:ring-primary"
          />
        </div>
      </div>

      <div className="p-4 space-y-8">
        {/* 3. Hero Grocery Banner Slider (Matches HomeScreen layout & style) */}
        <div className="flex overflow-x-auto gap-4 hide-scrollbar snap-x snap-mandatory">
          {groceryBanners.map((banner) => (
            <div
              key={banner.id}
              className={`${banner.bg} min-w-[320px] rounded-2xl p-5 relative overflow-hidden flex items-center shadow-sm snap-center`}
            >
              <div className="z-10 w-2/3">
                <h2 className={`text-2xl font-black ${banner.text} leading-tight mb-2`}>
                  {banner.title}
                </h2>
                <div
                  className={`inline-flex items-center gap-1 font-bold ${banner.text} text-sm cursor-pointer hover:underline`}
                  onClick={() => navigate('/categories')}
                >
                  Order now! <ChevronRight className="h-4 w-4" />
                </div>
              </div>
              <div className="absolute top-0 bottom-0 right-0 w-1/3">
                <img
                  src={banner.img}
                  alt="Banner"
                  className="w-full h-full object-cover object-left mask-image-gradient"
                />
              </div>
            </div>
          ))}
        </div>

        {/* 4. Grocery Categories Grid (Horizontal Scroll - matches quickActions style on HomeScreen) */}
        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
          {categoriesLoading ? (
            Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 cursor-pointer min-w-[70px]">
                <div className="w-14 h-14 bg-muted animate-pulse rounded-2xl" />
                <div className="h-3 w-12 bg-muted animate-pulse rounded" />
              </div>
            ))
          ) : (
            categories.map((category) => {
              const icon = categoryIcons[category.slug] || category.icon_name || '📦'
              const colors = ['bg-green-100', 'bg-yellow-100', 'bg-orange-100', 'bg-blue-100', 'bg-pink-100', 'bg-green-50']
              const colorClass = colors[category.id.charCodeAt(0) % colors.length] || 'bg-green-100'

              return (
                <div
                  key={category.id}
                  className="flex flex-col items-center gap-2 cursor-pointer min-w-[70px]"
                  onClick={() => navigate(`/category/${category.slug}`)}
                >
                  <div className={`w-14 h-14 ${colorClass} rounded-2xl flex items-center justify-center text-2xl shadow-sm hover:scale-105 transition-transform`}>
                    {icon}
                  </div>
                  <span className="text-[10px] font-bold text-center leading-tight text-gray-700">{category.name}</span>
                </div>
              )
            })
          )}
        </div>

        {/* 5. Promo Banners Slider (Matches HomeScreen promoBanners layout) */}
        <div className="flex gap-3 overflow-x-auto hide-scrollbar snap-x snap-mandatory">
          {promoBanners.map((promo) => (
            promo.type === 'discount' ? (
              <div
                key={promo.id}
                onClick={() => navigate('/categories')}
                className={`${promo.color} min-w-[160px] rounded-xl p-4 relative h-36 flex flex-col items-center justify-center gap-2 cursor-pointer snap-center`}
              >
                <h4 className="font-black text-lg text-center text-gray-800 leading-none">Fresh<br />Deals</h4>
                <div className="flex gap-2">
                  <div className="bg-emerald-600 text-white w-8 h-8 flex items-center justify-center font-bold text-lg hexagon-clip">%</div>
                  <div className="bg-emerald-600 text-white w-8 h-8 flex items-center justify-center font-bold text-lg hexagon-clip">%</div>
                </div>
              </div>
            ) : (
              <div
                key={promo.id}
                onClick={() => navigate('/categories')}
                className={`${promo.color} min-w-[160px] rounded-xl p-4 text-white relative h-36 flex flex-col justify-between overflow-hidden cursor-pointer snap-center`}
              >
                <div className="z-10">
                  <h4 className="font-black text-lg leading-tight mb-2">{promo.title}</h4>
                  <div className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded text-xs inline-block font-bold">{promo.subtitle}</div>
                </div>
                {promo.img && <img src={promo.img} className="absolute bottom-0 right-0 w-24 h-24 object-cover rounded-tl-full opacity-80" />}
              </div>
            )
          ))}
        </div>

        {/* 6. Grocery Stores Near You (Matches Trending Restaurants card list layout) */}
        <div>
          <h3 className="font-bold text-lg mb-3 flex items-center justify-between">
            Grocery stores near you 
            <ChevronRight className="h-5 w-5 text-gray-400 bg-gray-100 rounded-full cursor-pointer" />
          </h3>
          
          <div className="space-y-6">
            {groceryLoading ? (
              Array.from({ length: 2 }).map((_, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="w-full h-40 bg-muted rounded-xl animate-pulse" />
                  <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                </div>
              ))
            ) : filteredGroceryStores.length > 0 ? (
              filteredGroceryStores.map((store) => (
                <div
                  key={store.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/restaurant/${store.id}`)}
                >
                  <div className="relative mb-2">
                    <img
                      src={store.cover_image_url || store.image_url}
                      alt={store.name}
                      className="w-full h-40 object-cover rounded-xl shadow-sm"
                    />
                  </div>
                  
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-lg flex items-center gap-1">
                        {store.name}
                        {store.is_promoted && (
                          <span className="text-[10px] bg-gray-200 px-1 rounded text-gray-600 font-bold uppercase">
                            Sponsored
                          </span>
                        )}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {store.delivery_time} • {store.price_level} • {store.cuisines.join(", ")}
                      </p>
                    </div>
                    
                    <div className="bg-gray-100 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                      <Star className="h-3 w-3 fill-current text-primary" /> {store.rating}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-muted-foreground text-sm">
                No grocery stores match your search.
              </div>
            )}
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}

export default CategoriesScreen