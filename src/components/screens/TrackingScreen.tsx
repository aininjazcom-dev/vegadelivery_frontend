import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"
import { ArrowLeft, Check, MapPin, Package, Truck, Phone } from "lucide-react"

const trackingSteps = [
  { 
    id: 1, 
    title: 'Order Placed', 
    description: 'Your order has been confirmed',
    icon: Package,
    completed: true,
    time: '2:30 PM'
  },
  { 
    id: 2, 
    title: 'Order Prepared', 
    description: 'We are preparing your groceries',
    icon: Package,
    completed: true,
    time: '2:45 PM'
  },
  { 
    id: 3, 
    title: 'Out for Delivery', 
    description: 'Your order is on the way',
    icon: Truck,
    completed: true,
    time: '3:15 PM'
  },
  { 
    id: 4, 
    title: 'Delivered', 
    description: 'Order delivered to your location',
    icon: MapPin,
    completed: false,
    time: 'Est. 3:45 PM'
  }
]

const TrackingScreen = () => {
  const navigate = useNavigate()
  const { orderStatus } = useAppStore()

  // Update tracking steps based on order status
  const getUpdatedSteps = () => {
    return trackingSteps.map(step => {
      switch (orderStatus) {
        case 'placed':
          return { ...step, completed: step.id === 1 }
        case 'confirmed':
          return { ...step, completed: step.id <= 2 }
        case 'prepared':
          return { ...step, completed: step.id <= 3 }
        case 'delivered':
          return { ...step, completed: true }
        default:
          return step
      }
    })
  }

  const updatedSteps = getUpdatedSteps()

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
          <h1 className="text-xl font-semibold ml-4">Track Order</h1>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <div className="text-center mb-6">
            <h2 className="text-lg font-bold mb-1">Order #ORD123456</h2>
            <p className="text-sm text-muted-foreground">Estimated delivery: 15-20 minutes</p>
          </div>

          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-muted"></div>
            
            {updatedSteps.map((step, index) => {
              const Icon = step.icon
              const isLast = index === updatedSteps.length - 1
              
              return (
                <div key={step.id} className="relative flex items-start gap-4 pb-6">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center z-10 ${
                    step.completed 
                      ? 'bg-success text-white' 
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {step.completed ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  
                  <div className="flex-1 pt-2">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className={`font-semibold ${
                        step.completed ? 'text-foreground' : 'text-muted-foreground'
                      }`}>
                        {step.title}
                      </h3>
                      <span className="text-sm text-muted-foreground">{step.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h3 className="font-semibold mb-4">Delivery Information</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Truck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">John Driver</p>
                <p className="text-sm text-muted-foreground">Delivery Partner</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">123 Main Street</p>
                <p className="text-sm text-muted-foreground">New York, NY 10001</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            variant="greens"
            size="xl"
            className="w-full flex items-center gap-2"
            onClick={() => window.open('tel:+1234567890')}
          >
            <Phone className="h-5 w-5" />
            Contact Driver
          </Button>
          
          <Button
            onClick={() => navigate('/orders')}
            variant="outline"
            size="xl"
            className="w-full"
          >
            Track Live Location
          </Button>
          
          <Button
            onClick={() => navigate('/home')}
            variant="ghost"
            size="xl"
            className="w-full"
          >
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  )
}

export default TrackingScreen