import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAppStore } from "@/lib/store"
import { MapPin, Search } from "lucide-react"

const LocationPermissionScreen = () => {
  const navigate = useNavigate()
  const setLocation = useAppStore(state => state.setLocation)
  const [searchLocation, setSearchLocation] = useState('')

  const handleLocationAccess = () => {
    setLocation('Current Location')
    navigate('/home')
  }

  const handleManualLocation = () => {
    if (searchLocation.trim()) {
      setLocation(searchLocation)
      navigate('/home')
    }
  }

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col justify-center">
      <div className="max-w-md mx-auto text-center">
        <div className="mb-8">
          <div className="bg-primary/10 rounded-full p-6 mx-auto w-24 h-24 flex items-center justify-center mb-6">
            <MapPin className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-2">What is Your Location?</h2>
          <p className="text-muted-foreground">
            We need to know your location in order to suggest nearby services.
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <Button 
            onClick={handleLocationAccess}
            variant="greens" 
            size="xl" 
            className="w-full flex items-center gap-2"
          >
            <MapPin className="h-5 w-5" />
            Allow Location Access
          </Button>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Enter Location Manually"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              className="pl-10 h-12"
              onKeyPress={(e) => e.key === 'Enter' && handleManualLocation()}
            />
          </div>
        </div>

        <Button 
          onClick={() => navigate('/home')}
          variant="ghost" 
          className="text-muted-foreground"
        >
          Skip for now
        </Button>
      </div>
    </div>
  )
}

export default LocationPermissionScreen