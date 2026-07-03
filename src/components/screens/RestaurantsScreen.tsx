import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Star, Clock } from "lucide-react"
import { useRestaurants } from "@/hooks/useRestaurants"

const RestaurantsScreen = () => {
      const navigate = useNavigate()
      const { restaurants, loading } = useRestaurants()

      return (
            <div className="min-h-screen bg-background pb-20">
                  <div className="p-6">
                        <div className="flex items-center mb-6">
                              <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => navigate(-1)}
                              >
                                    <ArrowLeft className="h-5 w-5" />
                              </Button>
                              <h1 className="text-xl font-semibold ml-4">Restaurants</h1>
                        </div>

                        {loading ? (
                              <div className="space-y-4">
                                    {Array.from({ length: 4 }).map((_, index) => (
                                          <div key={index} className="w-full h-48 bg-muted animate-pulse rounded-2xl" />
                                    ))}
                              </div>
                        ) : (
                              <div className="space-y-6">
                                    {restaurants.map((restaurant) => (
                                          <div
                                                key={restaurant.id}
                                                className="bg-white rounded-2xl overflow-hidden shadow-product cursor-pointer transition-transform hover:scale-[1.02]"
                                                onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                                          >
                                                <div className="relative h-48">
                                                      <img
                                                            src={restaurant.image_url}
                                                            alt={restaurant.name}
                                                            className="w-full h-full object-cover"
                                                      />
                                                      {restaurant.offer_text && (
                                                            <div className="absolute bottom-4 left-0 bg-blue-600 text-white px-3 py-1 rounded-r-lg text-sm font-bold shadow-md">
                                                                  {restaurant.offer_text}
                                                            </div>
                                                      )}
                                                      <div className="absolute top-4 right-4 bg-white/90 px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                                                            <Star className="h-3 w-3 text-green-600 fill-current" />
                                                            <span className="text-xs font-bold text-green-700">{restaurant.rating}</span>
                                                      </div>
                                                </div>

                                                <div className="p-4">
                                                      <h3 className="text-lg font-bold mb-1">{restaurant.name}</h3>
                                                      <div className="flex items-center justify-between text-muted-foreground text-sm">
                                                            <div className="flex items-center gap-1">
                                                                  <Clock className="h-3 w-3" />
                                                                  <span>{restaurant.delivery_time}</span>
                                                            </div>
                                                            <span>{restaurant.price_level} • Rec. {restaurant.delivery_fee}</span>
                                                      </div>
                                                      <p className="text-xs text-muted-foreground mt-2">
                                                            {restaurant.cuisines.join(", ")}
                                                      </p>
                                                </div>
                                          </div>
                                    ))}
                              </div>
                        )}
                  </div>
            </div>
      )
}

export default RestaurantsScreen
