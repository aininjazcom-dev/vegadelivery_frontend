import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useFavorites } from "@/hooks/useFavorites"
import { useCart } from "@/hooks/useCart"
import { ArrowLeft, Heart, ShoppingCart, Loader2 } from "lucide-react"
import BottomNav from "@/components/common/BottomNav"

const FavoritesScreen = () => {
  const navigate = useNavigate()
  const { favorites, loading, toggleFavorite } = useFavorites()
  const { addToCart } = useCart()

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="p-card">
        <div className="flex items-center mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-header font-bold ml-4">My Favourites</h1>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-header font-bold mb-2">No Favourites Yet</h3>
            <p className="text-muted-foreground mb-6">
              Add your favorite products to see them here
            </p>
            <Button
              onClick={() => navigate('/home')}
              variant="greens"
              className="animate-fade-in"
            >
              Start Shopping
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {favorites.map((favorite) => (
              <div key={favorite.id} className="bg-white rounded-lg p-card shadow-product border relative animate-fade-in">
                <button
                  onClick={() => toggleFavorite(favorite.product_id)}
                  className="absolute top-2 right-2 z-10 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm hover-scale"
                >
                  <Heart className="h-4 w-4 text-red-500 fill-current" />
                </button>

                {favorite.product.discount_percentage > 0 && (
                  <div className="absolute top-2 left-2 bg-discount-badge text-white px-2 py-1 rounded text-xs font-bold">
                    {favorite.product.discount_percentage}% OFF
                  </div>
                )}

                <button
                  onClick={() => navigate(`/product/${favorite.product_id}`)}
                  className="w-full"
                >
                  <img
                    src={favorite.product.image_url || '/placeholder.svg'}
                    alt={favorite.product.name}
                    className="w-full h-32 object-cover rounded-lg mb-3"
                  />
                  <h4 className="font-bold text-body mb-1">{favorite.product.name}</h4>
                  <p className="text-primary font-bold text-body">
                    ₹{favorite.product.price.toFixed(2)} / {favorite.product.unit}
                  </p>
                </button>

                <Button
                  onClick={() => addToCart(favorite.product)}
                  className="w-full mt-3 bg-primary text-white hover:bg-primary/90"
                  size="sm"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Add to Cart
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}

export default FavoritesScreen