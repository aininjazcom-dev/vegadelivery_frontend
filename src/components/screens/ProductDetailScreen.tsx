import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useProduct } from "@/hooks/useProducts"
import { useCart } from "@/hooks/useCart"
import { useFavorites } from "@/hooks/useFavorites"
import { ArrowLeft, Heart, Minus, Plus, Star } from "lucide-react"

const ProductDetailScreen = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { addToCart } = useCart()
  const { isFavorite, toggleFavorite } = useFavorites()
  const [quantity, setQuantity] = useState(1)

  const { product, loading } = useProduct(id)

  const handleAddToCart = async () => {
    if (!product) return

    await addToCart(product, quantity)
    navigate('/cart')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="w-full h-80 bg-muted animate-pulse" />
        <div className="p-6">
          <div className="h-6 bg-muted animate-pulse rounded mb-2" />
          <div className="h-8 w-24 bg-muted animate-pulse rounded mb-4" />
          <div className="space-y-2 mb-6">
            <div className="h-4 bg-muted animate-pulse rounded" />
            <div className="h-4 bg-muted animate-pulse rounded" />
            <div className="h-4 w-2/3 bg-muted animate-pulse rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
          <p className="text-muted-foreground mb-4">The product you're looking for doesn't exist.</p>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="relative">
        <img
          src={product.image_url || '/placeholder.svg'}
          alt={product.name}
          className="w-full h-80 object-cover"
        />
        <div className="absolute top-6 left-6 right-6 flex justify-between">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(-1)}
            className="bg-white/90"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className={`bg-white/90 ${isFavorite(product.id) ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'}`}
            onClick={() => toggleFavorite(product.id)}
          >
            <Heart className={`h-5 w-5 ${isFavorite(product.id) ? 'fill-current' : ''}`} />
          </Button>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-4 w-4 ${star <= (product.rating || 0) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
              />
            ))}
          </div>
          <span className="text-sm text-muted-foreground">({product.review_count || 0})</span>
        </div>

        <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
        <p className="text-3xl font-bold text-primary mb-4">₹{Number(product.price).toFixed(2)}</p>

        <div className="mb-6">
          <h3 className="font-semibold mb-2">Description</h3>
          <p className="text-muted-foreground">{product.description || product.short_description || 'No description available.'}</p>
        </div>

        <div className="flex items-center justify-between mb-6">
          <span className="font-semibold">Quantity</span>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="text-lg font-semibold w-8 text-center">{quantity}</span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(quantity + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t border-border">
          <div className="max-w-md mx-auto flex gap-4">
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Total Price</p>
              <p className="text-xl font-bold text-primary">₹{(Number(product.price) * quantity).toFixed(2)}</p>
            </div>
            <Button
              onClick={handleAddToCart}
              variant="greens"
              size="lg"
              className="flex-1"
            >
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailScreen