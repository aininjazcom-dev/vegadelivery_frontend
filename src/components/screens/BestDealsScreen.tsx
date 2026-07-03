import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"
import { useDiscountedProducts } from "@/hooks/useProducts"
import { ArrowLeft, Heart, Plus } from "lucide-react"
import { toast } from "sonner"

const BestDealsScreen = () => {
  const navigate = useNavigate()
  const { addToCart, toggleFavorite, isFavorite } = useAppStore()
  const { products, loading } = useDiscountedProducts()

  const handleAddToCart = (product: typeof products[0]) => {
    addToCart(product)
    toast.success(`Added ${product.name} to cart`, {
      description: "View your cart to checkout",
      action: {
        label: "Go to Cart",
        onClick: () => navigate('/cart')
      }
    })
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
          <h1 className="text-xl font-semibold ml-4">Best Deal</h1>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {loading ? (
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
              <div key={product.id} className="bg-white rounded-2xl shadow-product p-4 relative">
                {product.discount_percentage && product.discount_percentage > 0 && (
                  <div className="absolute top-2 left-2 bg-success text-white px-2 py-1 rounded-lg text-xs font-semibold">
                    {product.discount_percentage}% OFF
                  </div>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => toggleFavorite(product.id)}
                  className="absolute top-2 right-2 text-muted-foreground hover:text-red-500"
                >
                  <Heart className={`h-4 w-4 ${isFavorite(product.id) ? 'text-red-500 fill-current' : ''}`} />
                </Button>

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
                  onClick={() => handleAddToCart(product)}
                  variant="greens"
                  size="sm"
                  className="w-full mt-3 flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add to Cart
                </Button>
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center py-8">
              <p className="text-muted-foreground">No deals available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default BestDealsScreen