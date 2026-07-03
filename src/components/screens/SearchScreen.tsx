import { useNavigate } from "react-router-dom"
import { Input } from "@/components/ui/input"
import { Search, ArrowLeft } from "lucide-react"
import { useState } from "react"
import { useRestaurants } from "@/hooks/useRestaurants"
import BottomNav from "@/components/common/BottomNav"

const SearchScreen = () => {
      const navigate = useNavigate()
      const { restaurants } = useRestaurants()
      const [searchQuery, setSearchQuery] = useState("")

      const filteredRestaurants = searchQuery
            ? restaurants.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()))
            : []

      return (
            <div className="min-h-screen bg-white font-sans flex flex-col">
                  <div className="p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
                        <div className="relative">
                              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                              <Input
                                    placeholder="Search for anything..."
                                    value={searchQuery}
                                    autoFocus
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 h-12 bg-gray-100 border-none rounded-xl text-base font-medium focus-visible:ring-1 focus-visible:ring-primary w-full"
                              />
                        </div>
                  </div>

                  <div className="p-4 flex-1">
                        {searchQuery ? (
                              <div className="space-y-4">
                                    <h3 className="font-bold text-lg text-gray-900">Restaurants</h3>
                                    {filteredRestaurants.length > 0 ? (
                                          filteredRestaurants.map(r => (
                                                <div key={r.id} onClick={() => navigate(`/restaurant/${r.id}`)} className="flex items-center gap-4 p-2 hover:bg-gray-50 rounded-xl cursor-pointer">
                                                      <img src={r.image_url} className="w-16 h-16 rounded-xl object-cover" />
                                                      <div>
                                                            <p className="font-bold text-base">{r.name}</p>
                                                            <p className="text-sm text-gray-500">{r.cuisines.join(', ')}</p>
                                                      </div>
                                                </div>
                                          ))
                                    ) : (
                                          <div className="text-center text-gray-500 mt-10">No matches found for "{searchQuery}"</div>
                                    )}
                              </div>
                        ) : (
                              <div>
                                    <h3 className="font-bold text-lg text-gray-900 mb-4">Popular Cuisines</h3>
                                    <div className="flex flex-wrap gap-3">
                                          {['Pizza', 'Burger', 'Sushi', 'Indian', 'Thai', 'Dessert'].map(c => (
                                                <div key={c} className="bg-gray-100 px-4 py-2 rounded-full text-sm font-medium text-gray-700 cursor-pointer hover:bg-gray-200" onClick={() => setSearchQuery(c)}>
                                                      {c}
                                                </div>
                                          ))}
                                    </div>
                              </div>
                        )}
                  </div>

                  <BottomNav />
            </div>
      )
}

export default SearchScreen
