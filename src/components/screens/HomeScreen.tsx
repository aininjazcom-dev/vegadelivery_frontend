import { useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useRestaurants } from "@/hooks/useRestaurants"
import { Search, MapPin, ChevronRight, Clock, Star, UserCircle2 } from "lucide-react"
import { useState, useEffect } from "react"
import BottomNav from "@/components/common/BottomNav"
import { useAppStore } from "@/lib/store"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/integrations/supabase/client"

const HomeScreen = () => {
  const navigate = useNavigate()
  const { restaurants } = useRestaurants()
  const { isFavorite, selectedAddress, setSelectedAddress } = useAppStore()
  const { user: authUser } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")

  // Automatic Location Initialization
  useEffect(() => {
    const initAddress = async () => {
      // 1. If we already have a selected address from this session, keep it
      if (selectedAddress) return

      // 2. Try fetching from Supabase user_addresses if user is logged in
      const currentUserId = authUser?.id
      if (currentUserId && currentUserId !== 'demo-user-id') {
        try {
          const { data: addresses } = await supabase
            .from('user_addresses')
            .select('address_line_1')
            .eq('user_id', currentUserId)
            .eq('is_default', true)
            .limit(1)

          if (addresses?.[0]?.address_line_1) {
            setSelectedAddress(addresses[0].address_line_1)
            return
          }
        } catch (e) {
          console.error("Error loading saved user address:", e)
        }
      } else {
        // Check demo local storage
        const demoAddress = localStorage.getItem('demo_address')
        if (demoAddress) {
          setSelectedAddress(demoAddress)
          return
        }
      }

      // 3. Fallback: Fetch user's current GPS location automatically
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const lat = position.coords.latitude
            const lon = position.coords.longitude
            const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

            if (apiKey) {
              const win = window as any
              if (win.google && win.google.maps) {
                const geocoder = new win.google.maps.Geocoder()
                geocoder.geocode({ location: { lat, lng: lon } }, (results: any, status: any) => {
                  if (status === "OK" && results[0]) {
                    setSelectedAddress(results[0].formatted_address)
                  }
                })
                return
              }
            }

            // Fallback to OpenStreetMap reverse geocoding
            try {
              const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`)
              const data = await res.json()
              if (data && data.display_name) {
                setSelectedAddress(data.display_name)
              }
            } catch (err) {
              console.error("OSM geocoding failed:", err)
            }
          },
          (error) => {
            console.warn("Geolocation permission denied or timed out:", error)
          },
          { enableHighAccuracy: true, timeout: 5000 }
        )
      }
    }

    initAddress()
  }, [authUser, selectedAddress, setSelectedAddress])

  // 2. Dummy Search Logic
  const filteredRestaurants = searchQuery
    ? restaurants.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : []

  // Derived data for different sections
  const orderAgainRestaurants = restaurants.slice(0, 3)
  const trendingRestaurants = restaurants.filter(r => r.rating >= 4.0)

  // Flatten menu items with discounts
  const discountedDishes = restaurants.flatMap(r =>
    r.menu.filter(m => m.discount_percentage).map(m => ({ ...m, restaurant_name: r.name, restaurant_rating: r.rating, restaurant_id: r.id }))
  )

  // 4. Extended Quick Actions (Based on pic1.jpg/user request)
  // Shawarma, Burgers, Shake, Pizzas, Parotta + existing
  const cuisines = [
    { name: 'Shawarma', img: 'https://images.unsplash.com/photo-1626202158327-047f3844f07a?auto=format&fit=crop&q=80&w=100' },
    { name: 'Burgers', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=100' },
    { name: 'Shake', img: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&q=80&w=100' },
    { name: 'Pizzas', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=100' },
    { name: 'Parotta', img: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&q=80&w=100' },
    { name: 'Indian', img: 'https://images.unsplash.com/photo-1585937421612-70a008356f36?auto=format&fit=crop&q=80&w=100' },
    { name: 'Sushi', img: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=100' },
    { name: 'Thai', img: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?auto=format&fit=crop&q=80&w=100' },
    { name: 'Dessert', img: 'https://images.unsplash.com/photo-1563729768-011ddb78b5ce?auto=format&fit=crop&q=80&w=100' },
  ]

  // Quick Actions
  const quickActions = [
    { name: 'Deals', icon: '🎁', color: 'bg-pink-100', route: '/best-deals' },
    { name: 'Vega Market', icon: '🛍️', color: 'bg-blue-100', route: '/categories' },
    { name: 'New spots', icon: '🍱', color: 'bg-green-100', route: '/restaurants' },
    { name: 'Supermarket', icon: '🥬', color: 'bg-yellow-100', route: '/categories/vegetables' },
    { name: 'Healthy', icon: '🥗', color: 'bg-green-50', route: '/categories/healthy' },
    { name: 'Fast Food', icon: '🍔', color: 'bg-orange-100', route: '/categories/fast-food' },
  ]

  // 3. & 6. Banners
  const heroBanners = [
    { id: 1, title: 'Super deal! Enjoy 30% off', bg: 'bg-[#FFE4E1]', text: 'text-[#8B0000]', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=300' },
    { id: 2, title: 'Tasty Lunch Deals', bg: 'bg-blue-100', text: 'text-blue-900', img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=300' },
    { id: 3, title: 'Free Delivery', bg: 'bg-green-100', text: 'text-green-900', img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=300' },
  ]

  const promoBanners = [
    { id: 1, type: 'deal', title: 'Super deal!', subtitle: '30% off', color: 'bg-[#E91E63]', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=200' },
    { id: 2, type: 'discount', title: 'Discounted faves', subtitle: '%', color: 'bg-[#FFE4E1]', img: null },
    { id: 3, type: 'deal', title: 'New Arrival', subtitle: 'Try now', color: 'bg-orange-500', img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=200' },
    { id: 4, type: 'deal', title: 'Healthy Picks', subtitle: 'Fresh', color: 'bg-green-500', img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&q=80&w=200' },
  ]

  return (
    <div className="min-h-screen bg-neutral-50 pb-20 font-sans">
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
          {/* 1. Account Icon Top Right */}
          <Button variant="ghost" size="icon" className="text-gray-600 rounded-full bg-gray-100" onClick={() => navigate('/profile')}>
            <UserCircle2 className="h-6 w-6" />
          </Button>
        </div>

        {/* 2. Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            placeholder="Search for restaurants and groceries"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 bg-gray-100 border-none rounded-full text-sm font-medium focus-visible:ring-1 focus-visible:ring-primary"
          />
        </div>

        {/* Search Results Dropdown */}
        {searchQuery && (
          <div className="absolute left-0 right-0 top-full mt-1 bg-white shadow-lg rounded-b-xl border border-gray-100 p-2 z-30 max-h-60 overflow-y-auto hide-scrollbar">
            {filteredRestaurants.length > 0 ? (
              filteredRestaurants.map(r => (
                <div key={r.id} onClick={() => navigate(`/restaurant/${r.id}`)} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                  <img src={r.image_url} className="w-10 h-10 rounded-lg object-cover" />
                  <div>
                    <p className="font-bold text-sm">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.cuisines.join(', ')}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-gray-500 text-sm">No results found</div>
            )}
          </div>
        )}
      </div>

      <div className="p-4 space-y-8">
        {/* 3. Hero Banner Slider */}
        <div className="flex overflow-x-auto gap-4 hide-scrollbar snap-x snap-mandatory">
          {heroBanners.map((banner) => (
            <div key={banner.id} className={`${banner.bg} min-w-[320px] rounded-2xl p-5 relative overflow-hidden flex items-center shadow-sm snap-center`}>
              <div className="z-10 w-2/3">
                <h2 className={`text-2xl font-black ${banner.text} leading-tight mb-2`}>
                  {banner.title}
                </h2>
                <div
                  className={`inline-flex items-center gap-1 font-bold ${banner.text} text-sm cursor-pointer hover:underline`}
                  onClick={() => navigate('/best-deals')}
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

        {/* 4. Quick Actions Grid (Horizontal Scroll) */}
        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
          {quickActions.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 cursor-pointer min-w-[70px]" onClick={() => navigate(item.route)}>
              <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center text-2xl shadow-sm hover:scale-105 transition-transform`}>
                {item.icon}
              </div>
              <span className="text-[10px] font-bold text-center leading-tight text-gray-700">{item.name}</span>
            </div>
          ))}
        </div>

        {/* 5. Cuisines Row (Extended) */}
        <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
          {cuisines.map((cuisine, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1 min-w-[64px] cursor-pointer" onClick={() => navigate('/restaurants')}>
              <img src={cuisine.img} alt={cuisine.name} className="w-16 h-16 rounded-full object-cover shadow-sm border-2 border-white" />
              <span className="text-xs font-semibold text-gray-700">{cuisine.name}</span>
            </div>
          ))}
        </div>

        {/* 6. Order Again */}
        <div>
          <h3 className="font-bold text-lg mb-3 flex items-center gap-1">Order again <Clock className="h-4 w-4 text-gray-500" /></h3>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
            {orderAgainRestaurants.map(restaurant => (
              <div key={restaurant.id} className="min-w-[280px] bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/restaurant/${restaurant.id}`)}>
                <div className="h-32 relative">
                  <img src={restaurant.cover_image_url || restaurant.image_url} alt={restaurant.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-3">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-gray-900">{restaurant.name}</h4>
                    <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded text-xs font-bold">
                      <Star className="h-3 w-3 fill-current text-primary" />
                      {restaurant.rating}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">
                    {restaurant.delivery_time} • {restaurant.price_level} • {restaurant.cuisines[0]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7. Promo Banners Slider (Pic3 reference) */}
        <div className="flex gap-3 overflow-x-auto hide-scrollbar snap-x snap-mandatory">
          {promoBanners.map((promo) => (
            promo.type === 'discount' ? (
              <div key={promo.id} onClick={() => navigate('/best-deals')} className={`${promo.color} min-w-[160px] rounded-xl p-4 relative h-36 flex flex-col items-center justify-center gap-2 cursor-pointer snap-center`}>
                <h4 className="font-black text-lg text-center text-gray-800 leading-none">Discounted<br />faves</h4>
                <div className="flex gap-2">
                  <div className="bg-[#E91E63] text-white w-8 h-8 flex items-center justify-center font-bold text-lg hexagon-clip">%</div>
                  <div className="bg-[#E91E63] text-white w-8 h-8 flex items-center justify-center font-bold text-lg hexagon-clip">%</div>
                </div>
              </div>
            ) : (
              <div key={promo.id} onClick={() => navigate('/best-deals')} className={`${promo.color} min-w-[160px] rounded-xl p-4 text-white relative h-36 flex flex-col justify-between overflow-hidden cursor-pointer snap-center`}>
                <div className="z-10">
                  <h4 className="font-black text-lg leading-tight mb-2">{promo.title}</h4>
                  <div className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded text-xs inline-block font-bold">{promo.subtitle}</div>
                </div>
                {promo.img && <img src={promo.img} className="absolute bottom-0 right-0 w-24 h-24 object-cover rounded-tl-full opacity-80" />}
              </div>
            )
          ))}
        </div>

        {/* 8. Trending Restaurants */}
        <div>
          <h3 className="font-bold text-lg mb-3 flex items-center justify-between">
            Trending restaurants <ChevronRight className="h-5 w-5 text-gray-400 bg-gray-100 rounded-full cursor-pointer" onClick={() => navigate('/restaurants')} />
          </h3>
          <div className="space-y-6">
            {trendingRestaurants.slice(0, 2).map(restaurant => (
              <div key={restaurant.id} className="cursor-pointer" onClick={() => navigate(`/restaurant/${restaurant.id}`)}>
                <div className="relative mb-2">
                  <img src={restaurant.cover_image_url || restaurant.image_url} alt={restaurant.name} className="w-full h-40 object-cover rounded-xl shadow-sm" />
                </div>
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-lg flex items-center gap-1">{restaurant.name} {restaurant.is_promoted && <span className="text-[10px] bg-gray-200 px-1 rounded text-gray-600 font-bold uppercase">Sponsored</span>}</h4>
                    <p className="text-sm text-gray-500">{restaurant.delivery_time} • {restaurant.price_level} • {restaurant.cuisines.join(", ")}</p>
                  </div>
                  <div className="bg-gray-100 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                    <Star className="h-3 w-3 fill-current text-primary" /> {restaurant.rating}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 9. Dishes up to 40% off */}
        {discountedDishes.length > 0 && (
          <div>
            <div className="bg-gradient-to-r from-pink-500 to-pink-600 -mx-4 px-4 py-2 mb-3 text-white flex justify-between items-center">
              <span className="font-bold">🏷️ Dishes up to 40% off</span>
              <ChevronRight className="h-5 w-5" />
            </div>
            <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
              {discountedDishes.slice(0, 5).map(dish => (
                <div key={dish.id} className="min-w-[160px] cursor-pointer" onClick={() => navigate(`/restaurant/${dish.restaurant_id}`)}>
                  <div className="relative mb-2">
                    <img src={dish.image_url} alt={dish.name} className="w-full h-32 object-cover rounded-xl" />
                    <div className="absolute bottom-2 right-2 bg-white px-2 py-0.5 rounded-full text-[10px] font-bold">
                      40-60 mins
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-gray-500 mb-1">
                    <div className="w-3 h-3 bg-gray-200 rounded-full" /> {dish.restaurant_name} <Star className="h-2 w-2 fill-current text-primary" /> {dish.restaurant_rating}
                  </div>
                  <h4 className="font-bold text-sm leading-tight mb-1">{dish.name}</h4>
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-pink-600 text-sm">₹{dish.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Added BottomNav Component */}
      <BottomNav />
    </div>
  )
}

export default HomeScreen