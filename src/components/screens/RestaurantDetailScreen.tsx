import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Star, Search, Heart, Share2, Info, Plus } from "lucide-react"
import { useRestaurant } from "@/hooks/useRestaurants"
import { useAppStore } from "@/lib/store"
import { toast } from "sonner"
import BottomNav from "@/components/common/BottomNav"
import { useState } from "react"

const RestaurantDetailScreen = () => {
      const navigate = useNavigate()
      const { id } = useParams()
      const { restaurant, loading } = useRestaurant(id)
      const { addToCart, isFavorite, toggleFavorite } = useAppStore()
      const [searchMenuQuery, setSearchMenuQuery] = useState("")
      const [activeTab, setActiveTab] = useState("Popular")

      const handleAddToCart = (item: any) => {
            const product = {
                  id: item.id,
                  name: item.name,
                  price: item.price,
                  image_url: item.image_url,
                  description: item.description,
                  category: item.category,
                  unit: 'plate'
            }

            addToCart(product)
            toast.success(`Added ${item.name} to cart`, {
                  description: "View your cart to checkout",
                  action: {
                        label: "Go to Cart",
                        onClick: () => navigate('/cart')
                  }
            })
      }

      if (loading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>
      if (!restaurant) return <div className="min-h-screen bg-background flex items-center justify-center">Restaurant not found</div>

      const filteredMenu = restaurant.menu.filter(item =>
            item.name.toLowerCase().includes(searchMenuQuery.toLowerCase())
      )

      // Dummy tabs
      const tabs = ["Special offers for you", "Popular", "30% off"]

      return (
            <div className="min-h-screen bg-white pb-20 font-sans">
                  {/* 10. Refined Menu Structure (Pic 5 Header Style) */}
                  <div className="sticky top-0 z-10 bg-white shadow-sm">
                        <div className="p-4 flex items-center gap-4 border-b border-gray-100">
                              <Button variant="ghost" size="icon" className="hover:bg-gray-100 rounded-full" onClick={() => navigate(-1)}>
                                    <ArrowLeft className="h-6 w-6 text-gray-900" />
                              </Button>
                              <div className="flex-1 bg-gray-100 rounded-full flex items-center px-3 h-10">
                                    <Search className="h-4 w-4 text-gray-400 mr-2" />
                                    <input
                                          type="text"
                                          placeholder="Search menu"
                                          value={searchMenuQuery}
                                          onChange={(e) => setSearchMenuQuery(e.target.value)}
                                          className="bg-transparent border-none text-sm w-full focus:outline-none"
                                    />
                              </div>
                              <div className="flex gap-1">
                                    <div className="bg-gray-100 p-2 rounded-full">
                                          <Info className="h-5 w-5 text-gray-600" />
                                    </div>
                                    <div className="bg-gray-100 p-2 rounded-full cursor-pointer" onClick={() => toggleFavorite(restaurant.id)}>
                                          <Heart className={`h-5 w-5 ${isFavorite(restaurant.id) ? 'text-red-500 fill-current' : 'text-gray-600'}`} />
                                    </div>
                                    <div className="bg-gray-100 p-2 rounded-full">
                                          <Share2 className="h-5 w-5 text-gray-600" />
                                    </div>
                              </div>
                        </div>

                        {/* Horizontal Tabs */}
                        <div className="flex overflow-x-auto gap-4 px-4 py-3 hide-scrollbar border-b border-gray-100">
                              {tabs.map(tab => (
                                    <div
                                          key={tab}
                                          onClick={() => setActiveTab(tab)}
                                          className={`flex-shrink-0 font-bold text-sm text-gray-900 pb-2 border-b-2 cursor-pointer ${activeTab === tab ? 'border-gray-900' : 'border-transparent text-gray-500'}`}
                                    >
                                          {tab === "Special offers for you" && <span className="mr-1">🏷️</span>}
                                          {tab === "Popular" && <span className="mr-1">🔥</span>}
                                          {tab}
                                    </div>
                              ))}
                        </div>
                  </div>

                  <div className="px-4 py-4">
                        <h2 className="font-bold text-xl mb-1 text-gray-900">
                              {activeTab === "Special offers for you" && "Up to 30% off"}
                              {activeTab === "Popular" && "Most ordered right now."}
                        </h2>
                        {activeTab === "Special offers for you" && <p className="text-gray-500 text-sm mb-4">Up to 30% off</p>}

                        {/* 5. Pic 5 Layout (Grid with large images) */}
                        <div className="grid grid-cols-2 gap-4">
                              {filteredMenu.map((item) => (
                                    <div key={item.id} className="flex flex-col gap-2 group">
                                          <div className="relative w-full aspect-square rounded-xl overflow-hidden">
                                                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                                <button
                                                      onClick={() => handleAddToCart(item)}
                                                      className="absolute bottom-2 right-2 bg-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                                                >
                                                      <Plus className="h-5 w-5 text-gray-900" />
                                                </button>
                                          </div>

                                          <div>
                                                <h3 className="font-bold text-sm text-gray-900 leading-tight mb-1">{item.name}</h3>
                                                <div className="flex items-baseline gap-2">
                                                      <span className="font-bold text-sm text-pink-600">
                                                            ₹{item.discount_percentage ? (item.price * (1 - item.discount_percentage / 100)).toFixed(2) : item.price}
                                                      </span>
                                                      {item.discount_percentage && (
                                                            <span className="text-xs text-gray-400 line-through">₹{item.price}</span>
                                                      )}
                                                </div>
                                          </div>
                                    </div>
                              ))}
                              {filteredMenu.length === 0 && (
                                    <div className="text-center py-10 text-gray-500 text-sm col-span-2">No items found matching your search.</div>
                              )}
                        </div>
                  </div>

                  {/* <BottomNav /> Pic 5 doesn't show bottom nav explicitly but Pic 11 implies "In all pages please make sure bottom menu is there". However, Pic 5 is specifically Restaurant Detail logic. I will include it as requested in point 11 of previous request and generally good UX, but Pic 5 was specific about structure. */}
                  <BottomNav />
            </div>
      )
}

export default RestaurantDetailScreen
