import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, Share } from "lucide-react"

const ReceiptScreen = () => {
  const navigate = useNavigate()
  const orderTotal = 28.97

  return (
    <div className="min-h-screen bg-background">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate('/home')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="icon">
              <Share className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">✅</div>
            <h2 className="text-xl font-bold text-success mb-1">Payment Successful!</h2>
            <p className="text-muted-foreground">Your order has been placed</p>
          </div>

          <div className="text-center mb-6">
            <h3 className="font-semibold mb-2">Order #ORD123456</h3>
            <p className="text-sm text-muted-foreground">May 15, 2024 | 1:30 PM</p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="border-b pb-4">
              <div className="flex items-center gap-3 mb-2">
                <img 
                  src="/src/assets/strawberry.jpg" 
                  alt="Fresh Strawberry"
                  className="w-12 h-12 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <p className="font-medium">Fresh Strawberry</p>
                  <p className="text-sm text-muted-foreground">₹7.99 x 2</p>
                </div>
                <p className="font-semibold">₹15.98</p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>₹15.98</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>₹2.99</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>₹1.50</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-success">-₹1.50</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span className="text-primary">₹{orderTotal}</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className="bg-muted p-4 rounded-lg mb-4">
              <div className="font-mono text-2xl mb-2">|||||| |||||| ||||||</div>
              <p className="text-xs text-muted-foreground">Barcode: 123456789012</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            onClick={() => navigate('/tracking')}
            variant="greens"
            size="xl"
            className="w-full"
          >
            Track Your Order
          </Button>
          
          <Button
            onClick={() => navigate('/home')}
            variant="outline"
            size="xl"
            className="w-full"
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ReceiptScreen