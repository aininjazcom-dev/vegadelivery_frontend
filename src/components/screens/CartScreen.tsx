import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useCart } from "@/hooks/useCart"
import { useAppStore } from "@/lib/store"
import { ArrowLeft, Minus, Plus, Trash2, Loader2, MapPin, Search, Compass, X } from "lucide-react"

const CartScreen = () => {
  const navigate = useNavigate()
  const { cartItems, loading, updateQuantity, removeFromCart, getTotalPrice } = useCart()
  const { selectedAddress, setSelectedAddress } = useAppStore()
  
  const [isMapOpen, setIsMapOpen] = useState(false)
  const [addressSearch, setAddressSearch] = useState("")
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [mapCoords, setMapCoords] = useState({ lat: 57.696, lon: 11.951 }) // Gothenburg as default fallback
  const [selectedLocationName, setSelectedLocationName] = useState("")
  const [isLocating, setIsLocating] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false)
  
  const mapRef = useRef<HTMLDivElement>(null)
  const googleMapInstanceRef = useRef<any>(null)
  const googleMarkerInstanceRef = useRef<any>(null)
  
  const total = getTotalPrice()

  // Dynamically load Google Maps Javascript API SDK if API Key exists
  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    if (!apiKey) {
      console.warn("VITE_GOOGLE_MAPS_API_KEY is not configured in .env file. Running picker in OpenStreetMap fallback mode.")
      return
    }

    const win = window as any
    if (win.google && win.google.maps) {
      setGoogleMapsLoaded(true)
      return
    }

    const scriptId = "google-maps-api-script"
    let script = document.getElementById(scriptId) as HTMLScriptElement

    if (!script) {
      script = document.createElement("script")
      script.id = scriptId
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
      script.async = true
      script.defer = true
      script.onload = () => setGoogleMapsLoaded(true)
      script.onerror = () => {
        console.error("Failed to load Google Maps SDK. Falling back to OpenStreetMap.")
      }
      document.head.appendChild(script)
    } else {
      script.addEventListener("load", () => setGoogleMapsLoaded(true))
    }
  }, [])

  // Initialize modal values when opened
  useEffect(() => {
    if (selectedAddress) {
      setSelectedLocationName(selectedAddress)
      setAddressSearch(selectedAddress)
    }
  }, [selectedAddress, isMapOpen])

  // Initialize Google Maps instance inside the ref
  useEffect(() => {
    const win = window as any
    if (isMapOpen && googleMapsLoaded && mapRef.current && win.google?.maps && !googleMapInstanceRef.current) {
      const initialPos = { lat: mapCoords.lat, lng: mapCoords.lon }
      
      const map = new win.google.maps.Map(mapRef.current, {
        center: initialPos,
        zoom: 16,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      })

      const marker = new win.google.maps.Marker({
        position: initialPos,
        map: map,
        draggable: true,
        animation: win.google.maps.Animation.DROP,
      })

      googleMapInstanceRef.current = map
      googleMarkerInstanceRef.current = marker

      // Handle marker drag event to reverse-geocode location
      marker.addListener("dragend", () => {
        const position = marker.getPosition()
        const lat = position.lat()
        const lng = position.lng()
        setMapCoords({ lat, lon: lng })

        const geocoder = new win.google.maps.Geocoder()
        geocoder.geocode({ location: { lat, lng } }, (results: any, status: any) => {
          if (status === "OK" && results[0]) {
            const cleanAddress = results[0].formatted_address
            setSelectedLocationName(cleanAddress)
            setAddressSearch(cleanAddress)
          }
        })
      })

      // Map click handler to relocate pin
      map.addListener("click", (e: any) => {
        const lat = e.latLng.lat()
        const lng = e.latLng.lng()
        marker.setPosition(e.latLng)
        setMapCoords({ lat, lon: lng })

        const geocoder = new win.google.maps.Geocoder()
        geocoder.geocode({ location: { lat, lng } }, (results: any, status: any) => {
          if (status === "OK" && results[0]) {
            const cleanAddress = results[0].formatted_address
            setSelectedLocationName(cleanAddress)
            setAddressSearch(cleanAddress)
          }
        })
      })
    }

    // Update map viewport when mapCoords change externally (e.g. from Autocomplete suggestion or Current Location button)
    if (googleMapInstanceRef.current && googleMarkerInstanceRef.current) {
      const updatedPos = { lat: mapCoords.lat, lng: mapCoords.lon }
      googleMapInstanceRef.current.setCenter(updatedPos)
      googleMarkerInstanceRef.current.setPosition(updatedPos)
    }

    return () => {
      if (!isMapOpen) {
        googleMapInstanceRef.current = null
        googleMarkerInstanceRef.current = null
      }
    }
  }, [isMapOpen, googleMapsLoaded, mapCoords])

  // Autocomplete search suggestions debounced
  useEffect(() => {
    if (!addressSearch || addressSearch.length < 3) {
      setSuggestions([])
      return
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true)
      const win = window as any

      if (googleMapsLoaded && win.google?.maps?.places) {
        const autocompleteService = new win.google.maps.places.AutocompleteService()
        autocompleteService.getPlacePredictions(
          { input: addressSearch },
          (predictions: any, status: any) => {
            setIsSearching(false)
            if (status === "OK" && predictions) {
              const formatted = predictions.map((p: any) => ({
                display_name: p.description,
                place_id: p.place_id,
                isGoogle: true
              }))
              setSuggestions(formatted)
            } else {
              setSuggestions([])
            }
          }
        )
      } else {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addressSearch)}&limit=5`
          )
          const data = await response.json()
          setSuggestions(data)
        } catch (error) {
          console.error("Error fetching autocomplete suggestions from OpenStreetMap:", error)
        } finally {
          setIsSearching(false)
        }
      }
    }, 500)

    return () => clearTimeout(delayDebounceFn)
  }, [addressSearch, googleMapsLoaded])

  const handleSelectSuggestion = async (suggestion: any) => {
    const win = window as any
    if (suggestion.isGoogle && win.google?.maps?.Geocoder) {
      setIsSearching(true)
      const geocoder = new win.google.maps.Geocoder()
      geocoder.geocode({ placeId: suggestion.place_id }, (results: any, status: any) => {
        setIsSearching(false)
        if (status === "OK" && results[0]) {
          const lat = results[0].geometry.location.lat()
          const lon = results[0].geometry.location.lng()
          setMapCoords({ lat, lon })
          setSelectedLocationName(suggestion.display_name)
          setAddressSearch(suggestion.display_name)
          setSuggestions([])
        }
      })
    } else {
      const lat = parseFloat(suggestion.lat)
      const lon = parseFloat(suggestion.lon)
      setMapCoords({ lat, lon })
      setSelectedLocationName(suggestion.display_name)
      setAddressSearch(suggestion.display_name)
      setSuggestions([])
    }
  }

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser")
      return
    }

    setIsLocating(true)
    const win = window as any
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude
        const lon = position.coords.longitude
        setMapCoords({ lat, lon })

        if (googleMapsLoaded && win.google?.maps?.Geocoder) {
          const geocoder = new win.google.maps.Geocoder()
          geocoder.geocode({ location: { lat, lng: lon } }, (results: any, status: any) => {
            setIsLocating(false)
            if (status === "OK" && results[0]) {
              const cleanAddress = results[0].formatted_address
              setSelectedLocationName(cleanAddress)
              setAddressSearch(cleanAddress)
            } else {
              setSelectedLocationName(`${lat.toFixed(5)}, ${lon.toFixed(5)}`)
              setAddressSearch(`${lat.toFixed(5)}, ${lon.toFixed(5)}`)
            }
          })
        } else {
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
            )
            const data = await response.json()
            const cleanAddress = data.display_name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`
            setSelectedLocationName(cleanAddress)
            setAddressSearch(cleanAddress)
          } catch (error) {
            console.error("Error reverse-geocoding coordinates via OpenStreetMap:", error)
            setSelectedLocationName(`${lat.toFixed(5)}, ${lon.toFixed(5)}`)
            setAddressSearch(`${lat.toFixed(5)}, ${lon.toFixed(5)}`)
          } finally {
            setIsLocating(false)
          }
        }
      },
      (error) => {
        console.error("Error getting geolocation:", error)
        alert("Failed to access location. Please check your browser permission settings.")
        setIsLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="p-6">
          <div className="flex items-center mb-6">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold ml-4">Shopping Cart</h1>
          </div>
          
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Add some items to get started</p>
            <Button onClick={() => navigate('/home')} variant="greens">
              Start Shopping
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold ml-4">Shopping Cart</h1>
        </div>

        {/* Delivery Address Card */}
        <div className="bg-white rounded-2xl p-4 shadow-sm mb-6 border border-gray-100 animate-fade-in">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-primary font-semibold">
              <MapPin className="h-5 w-5 text-primary" />
              <span>Delivery Address</span>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-primary hover:text-primary/80 font-bold p-0 h-auto"
              onClick={() => setIsMapOpen(true)}
            >
              {selectedAddress ? "Change" : "Add Address"}
            </Button>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {selectedAddress || "No delivery address set. Pick your location from the map."}
          </p>
        </div>

        <div className="space-y-4 mb-32">
          {cartItems.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center gap-4">
                <img 
                  src={item.product.image_url || '/placeholder.svg'} 
                  alt={item.product.name}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                
                <div className="flex-1">
                  <h3 className="font-semibold">{item.product.name}</h3>
                  <p className="text-primary font-bold">₹{item.product.price.toFixed(2)} / {item.product.unit}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center font-semibold">{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFromCart(item.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-border z-10">
          <div className="max-w-md mx-auto">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold">Total</span>
              <span className="text-2xl font-bold text-primary">₹{total.toFixed(2)}</span>
            </div>
            <Button
              onClick={() => navigate('/payment')}
              variant="greens"
              size="xl"
              className="w-full"
            >
              Proceed to Payment
            </Button>
          </div>
        </div>
      </div>

      {/* Google Map Location Picker Dialog */}
      {isMapOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-in">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary animate-pulse" />
                Select Delivery Location
              </h2>
              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-full hover:bg-gray-100"
                onClick={() => setIsMapOpen(false)}
              >
                <X className="h-5 w-5 text-gray-500" />
              </Button>
            </div>

            <div className="p-5 space-y-4">
              {/* Autocomplete Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Search address or area..."
                  value={addressSearch}
                  onChange={(e) => setAddressSearch(e.target.value)}
                  className="pl-10 h-12 bg-gray-50 border-gray-200 rounded-xl text-sm font-medium focus-visible:ring-1 focus-visible:ring-primary"
                />
                {isSearching && (
                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-muted-foreground animate-pulse">
                    Searching...
                  </span>
                )}

                {/* Suggestions list */}
                {suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white shadow-xl rounded-xl border border-gray-100 z-50 max-h-48 overflow-y-auto">
                    {suggestions.map((suggestion, idx) => (
                      <button
                        key={idx}
                        className="w-full text-left p-3 hover:bg-gray-50 text-xs border-b border-gray-50 flex items-start gap-2"
                        onClick={() => handleSelectSuggestion(suggestion)}
                      >
                        <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700 font-medium line-clamp-2">{suggestion.display_name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Current Location GPS Button */}
              <Button
                variant="outline"
                className="w-full h-11 rounded-xl flex items-center justify-center gap-2 border-primary/30 text-primary hover:bg-primary/5 font-semibold text-sm transition-all"
                onClick={handleUseCurrentLocation}
                disabled={isLocating}
              >
                <Compass className={`h-5 w-5 ${isLocating ? 'animate-spin' : ''}`} />
                {isLocating ? "Fetching location..." : "Use Current Location"}
              </Button>

              {/* Map rendering container */}
              <div className="w-full h-64 rounded-2xl overflow-hidden border border-gray-100 shadow-inner relative bg-gray-50">
                {googleMapsLoaded ? (
                  <div ref={mapRef} className="w-full h-full" />
                ) : (
                  <>
                    <iframe
                      title="Google Map Location Picker"
                      width="100%"
                      height="100%"
                      src={`https://maps.google.com/maps?q=${mapCoords.lat},${mapCoords.lon}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                      frameBorder="0"
                      scrolling="no"
                      marginHeight={0}
                      marginWidth={0}
                      className="w-full h-full"
                    />
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                      {/* Styled pin center target indicator */}
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full border-2 border-primary bg-primary/20 animate-ping absolute -inset-2" />
                        <div className="w-4 h-4 bg-primary rounded-full border-2 border-white shadow-lg animate-bounce" />
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Selection Summary */}
              {selectedLocationName && (
                <div className="bg-primary/5 rounded-xl p-3 text-xs text-primary border border-primary/10 leading-relaxed font-medium">
                  Selected: {selectedLocationName}
                </div>
              )}
            </div>

            <div className="p-5 bg-gray-50 border-t border-gray-100 flex gap-3">
              <Button
                variant="outline"
                className="flex-1 rounded-xl"
                onClick={() => setIsMapOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="greens"
                className="flex-1 rounded-xl"
                disabled={!selectedLocationName}
                onClick={() => {
                  setSelectedAddress(selectedLocationName)
                  setIsMapOpen(false)
                }}
              >
                Confirm Location
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CartScreen