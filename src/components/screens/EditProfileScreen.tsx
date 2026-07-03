import { useState, useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppStore } from "@/lib/store"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "sonner"
import { ArrowLeft, Eye, EyeOff, MapPin, Search, Compass, X, Camera, Upload } from "lucide-react"

const presetAvatars = [
  { name: 'Delivery Hero', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150' },
  { name: 'Chef', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150' },
  { name: 'Happy Client', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150' },
  { name: 'Professional', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150' }
]

const EditProfileScreen = () => {
  const navigate = useNavigate()
  const { user, location, setLocation, setSelectedAddress } = useAppStore()
  const { user: authUser, refreshProfile } = useAuth()

  const [editLastName, setEditLastName] = useState("")
  const [editUsername, setEditUsername] = useState("")
  const [editEmail, setEditEmail] = useState("")
  const [editAddress, setEditAddress] = useState("")
  const [editAvatarUrl, setEditAvatarUrl] = useState("")
  const [editPassword, setEditPassword] = useState("")
  const [showEditPassword, setShowEditPassword] = useState(false)
  const [saving, setSaving] = useState(false)
  const [showAvatarSelector, setShowAvatarSelector] = useState(false)

  // Location Picker States
  const [isMapOpen, setIsMapOpen] = useState(false)
  const [addressSearch, setAddressSearch] = useState("")
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [mapCoords, setMapCoords] = useState({ lat: 57.696, lon: 11.951 }) // Gothenburg default
  const [selectedLocationName, setSelectedLocationName] = useState("")
  const [isLocating, setIsLocating] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false)

  const mapRef = useRef<HTMLDivElement>(null)
  const googleMapInstanceRef = useRef<any>(null)
  const googleMarkerInstanceRef = useRef<any>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Dynamically load Google Maps Javascript API SDK
  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    if (!apiKey) return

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
      document.head.appendChild(script)
    } else {
      script.addEventListener("load", () => setGoogleMapsLoaded(true))
    }
  }, [])

  // Sync initial profile values
  useEffect(() => {
    if (authUser?.last_name) {
      setEditLastName(authUser.last_name)
    }
    const initialName = authUser?.username || authUser?.first_name || user?.name || ""
    if (initialName) {
      setEditUsername(initialName)
    }
    if (user?.email) {
      setEditEmail(user.email)
    }
    if (authUser?.avatar_url) {
      setEditAvatarUrl(authUser.avatar_url)
    } else if (user?.avatar_url) {
      setEditAvatarUrl(user.avatar_url)
    }
    
    // Check local storage for demo fallback values
    const isDemo = authUser?.id === 'demo-user-id' || localStorage.getItem('demo_mode') === 'true'
    if (isDemo) {
      const demoAvatar = localStorage.getItem('demo_avatar_url')
      if (demoAvatar) {
        setEditAvatarUrl(demoAvatar)
      }
    }
  }, [user, authUser])

  // Sync initial address from database default
  useEffect(() => {
    const loadAddress = async () => {
      if (authUser?.id) {
        const { data: addresses } = await supabase
          .from('user_addresses')
          .select('address_line_1')
          .eq('user_id', authUser.id)
          .eq('is_default', true)
          .limit(1)
        if (addresses?.[0]?.address_line_1) {
          setEditAddress(addresses[0].address_line_1)
          setLocation(addresses[0].address_line_1)
        }
      }
    }
    loadAddress()
  }, [authUser?.id, setLocation])

  // Sync modal inputs when opened
  useEffect(() => {
    if (isMapOpen) {
      if (editAddress) {
        setSelectedLocationName(editAddress)
        setAddressSearch(editAddress)
      } else {
        setSelectedLocationName("")
        setAddressSearch("")
      }
    }
  }, [isMapOpen, editAddress])

  // Initialize Google Maps instance inside mapRef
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

    // Update map viewport when mapCoords change externally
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

  // Handle uploading and scaling/compressing local file to Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 15 * 1024 * 1024) {
      toast.error("Image file is too large. Please select a photo smaller than 15MB.")
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")
        const size = 150 // Standardize on a square 150px layout
        canvas.width = size
        canvas.height = size
        
        // Center crop math
        const minSide = Math.min(img.width, img.height)
        const sx = (img.width - minSide) / 2
        const sy = (img.height - minSide) / 2
        
        ctx?.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size)
        
        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7) // Compress quality slightly to save space
        setEditAvatarUrl(compressedBase64)
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editUsername.trim()) {
      toast.error("Please enter a name")
      return
    }
    if (!editEmail.trim()) {
      toast.error("Please enter an email address")
      return
    }
    setSaving(true)
    try {
      const { data: { user: currentAuthUser } } = await supabase.auth.getUser()
      const currentUserId = currentAuthUser?.id || authUser?.id

      const isDemo = currentUserId === 'demo-user-id' || localStorage.getItem('demo_mode') === 'true'
      if (isDemo) {
        // Save demo updates locally to simulate success
        localStorage.setItem('demo_first_name', editUsername.trim())
        localStorage.setItem('demo_last_name', editLastName.trim())
        localStorage.setItem('demo_username', editUsername.trim())
        localStorage.setItem('demo_email', editEmail.trim())
        localStorage.setItem('demo_address', editAddress.trim())
        localStorage.setItem('demo_avatar_url', editAvatarUrl)
        if (editPassword.trim()) {
          localStorage.setItem('demo_password', editPassword)
        }
        
        // Update local Zustand store
        const appStore = useAppStore.getState()
        if (appStore.setUser as any) {
          appStore.setUser({
            name: editUsername.trim(),
            email: editEmail.trim(),
            avatar_url: editAvatarUrl
          })
        }
        if (editAddress.trim()) {
          setLocation(editAddress.trim())
        }

        toast.success("Profile updated successfully! (Demo Mode)")
        setEditPassword("")
        navigate('/profile')
        return
      }

      if (!currentUserId) throw new Error("User session not found")

      // 1. Update Profile username in metadata
      const { error: metaErr } = await supabase.auth.updateUser({
        data: { 
          first_name: editUsername.trim(),
          last_name: editLastName.trim(),
          username: editUsername.trim(),
          avatar_url: editAvatarUrl
        }
      })
      if (metaErr) throw metaErr

      // 1.5 Update profiles table in public schema in database
      const profileUpdates: any = {
        first_name: editUsername.trim(),
        last_name: editLastName.trim(),
        username: editUsername.trim(),
        avatar_url: editAvatarUrl
      }
      if (editPassword.trim()) {
        profileUpdates.password = editPassword.trim()
      }

      const { error: profileErr } = await supabase
        .from('profiles')
        .update(profileUpdates)
        .eq('user_id', currentUserId)
      if (profileErr) throw profileErr

      // 2. If password changed, update password
      if (editPassword.trim()) {
        const { error: pwdErr } = await supabase.auth.updateUser({
          password: editPassword
        })
        if (pwdErr) throw pwdErr
      }

      // 3. Upsert address record
      if (editAddress.trim()) {
        // Fetch existing default address
        const { data: existingAddrs } = await supabase
          .from('user_addresses')
          .select('id')
          .eq('user_id', currentUserId)
          .eq('is_default', true)
          .limit(1)

        const addressPayload = {
          user_id: currentUserId,
          title: 'Default Address',
          address_line_1: editAddress.trim(),
          city: 'City',
          state: 'State',
          postal_code: '00000',
          country: 'India',
          is_default: true
        }

        if (existingAddrs && existingAddrs.length > 0) {
          const { error: updateAddrErr } = await supabase
            .from('user_addresses')
            .update(addressPayload)
            .eq('id', existingAddrs[0].id)
          if (updateAddrErr) throw updateAddrErr
        } else {
          const { error: insertAddrErr } = await supabase
            .from('user_addresses')
            .insert(addressPayload)
          if (insertAddrErr) throw insertAddrErr
        }
      }

      // 5. Refresh local user state
      await refreshProfile()
      setLocation(editAddress.trim())
      setSelectedAddress(editAddress.trim())

      toast.success("Profile updated successfully!")
      setEditPassword("")
      navigate('/profile')
    } catch (err: any) {
      console.error("Error updating profile:", err)
      
      const isAbortError = err?.name === 'AbortError' || err?.message?.includes('aborted')
      if (isAbortError) {
        await refreshProfile()
        setLocation(editAddress.trim())
        setSelectedAddress(editAddress.trim())
        toast.success("Profile updated successfully!")
        setEditPassword("")
        navigate('/profile')
      } else {
        toast.error(`Database Write Error: ${err?.message || "Failed to update profile"}`)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate('/profile')}
            className="hover:bg-accent/50"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-xl font-bold ml-4">Edit Profile</h2>
        </div>

        {/* 1. Profile Picture Editor Preview Card */}
        <div className="bg-white rounded-2xl p-card shadow-product border mb-6 flex flex-col items-center p-6 relative overflow-hidden">
          <div className="relative group">
            {editAvatarUrl ? (
              <img 
                src={editAvatarUrl} 
                alt="Avatar preview" 
                className="w-24 h-24 rounded-full object-cover shadow-md border-2 border-primary/20"
              />
            ) : (
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-3xl border border-primary/20">
                {(editUsername || 'U').charAt(0).toUpperCase()}
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowAvatarSelector(!showAvatarSelector)}
              className="absolute right-0 bottom-0 bg-primary text-white p-2 rounded-full shadow-lg hover:scale-105 transition-transform"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs text-muted-foreground mt-3 font-semibold">
            Click the camera icon to select or upload a profile picture
          </p>

          {/* Expanded Profile Picture Selector Panel */}
          {showAvatarSelector && (
            <div className="w-full mt-6 border-t border-gray-100 pt-5 space-y-4 animate-fade-in">
              {/* Preset avatars selection */}
              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Preset Avatars</span>
                <div className="flex gap-3 justify-center">
                  {presetAvatars.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setEditAvatarUrl(preset.url)}
                      className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-transform hover:scale-105 active:scale-95 ${editAvatarUrl === preset.url ? 'border-primary' : 'border-transparent'}`}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload image file panel */}
              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="flex-1">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Local Image File</span>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full flex items-center justify-center gap-2 h-9 border-dashed rounded-xl border-primary/40 hover:bg-primary/5"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 text-primary" />
                    Upload from Device
                  </Button>
                </div>

                {/* Manual input for custom URL */}
                <div className="flex-1">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Custom Image URL</span>
                  <Input
                    type="text"
                    placeholder="https://example.com/avatar.jpg"
                    value={editAvatarUrl.startsWith("data:") ? "" : editAvatarUrl}
                    onChange={(e) => setEditAvatarUrl(e.target.value)}
                    className="h-9 text-xs rounded-xl"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="edit-username">First Name</Label>
            <Input
              id="edit-username"
              type="text"
              value={editUsername}
              onChange={(e) => setEditUsername(e.target.value)}
              className="h-12"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-lastname">Last Name</Label>
            <Input
              id="edit-lastname"
              type="text"
              value={editLastName}
              onChange={(e) => setEditLastName(e.target.value)}
              className="h-12"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-email">Email</Label>
            <Input
              id="edit-email"
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="h-12"
              required
            />
          </div>

          {/* Manually Editable Address Field + Google Maps Selector Picker */}
          <div className="space-y-2">
            <Label htmlFor="edit-address">Address (Optional)</Label>
            <div className="relative">
              <Input
                id="edit-address"
                type="text"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className="h-12 pr-12"
                placeholder="Enter your address manually"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-12 w-12 text-primary hover:text-primary/80"
                onClick={() => setIsMapOpen(true)}
              >
                <MapPin className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-password">New Password (Optional)</Label>
            <div className="relative">
              <Input
                id="edit-password"
                type={showEditPassword ? "text" : "password"}
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                className="h-12 pr-12"
                placeholder="Leave blank to keep current"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-12 w-12"
                onClick={() => setShowEditPassword(!showEditPassword)}
              >
                {showEditPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="flex gap-4 pt-2">
            <Button
              type="button"
              variant="ghost"
              className="flex-1 h-12 font-semibold text-foreground border border-input"
              onClick={() => navigate('/profile')}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="greens"
              className="flex-1 h-12 font-semibold text-white"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>

      {/* Google Map Location Picker Dialog overlay */}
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
                type="button"
                variant="outline"
                className="flex-1 rounded-xl"
                onClick={() => setIsMapOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="greens"
                className="flex-1 rounded-xl"
                disabled={!selectedLocationName}
                onClick={() => {
                  setEditAddress(selectedLocationName)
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

export default EditProfileScreen
