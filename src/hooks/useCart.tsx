import { useAppStore } from '@/lib/store'
import { toast } from '@/components/ui/use-toast'

// Re-export nested types if needed by consumers, though we are using the store's types now
export interface CartItem {
  id: string
  product_id: string
  quantity: number
  product: {
    id: string
    name: string
    price: number
    image_url: string
    unit?: string
  }
}

export function useCart() {
  const {
    cart,
    addToCart: storeAddToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getTotalPrice,
    getTotalItems
  } = useAppStore()

  // Wrapper to match the usage in components, but accepting product object now
  // Ideally, existing components should update to pass the product object.
  const addToCart = async (product: any, quantity: number = 1) => {
    storeAddToCart(product, quantity)

    toast({
      title: "Added to cart",
      description: "Item has been added to your cart"
    })
  }

  // We need to return an interface compatible with what strict consumers might expect IF they used the types.
  // Consumers expect `cartItems` with `id`, `product_id`, `quantity`, `product`.
  // Our store `cart` has this shape now.

  return {
    cartItems: cart,
    loading: false,
    addToCart,
    updateQuantity: async (id: string, quantity: number) => updateQuantity(id, quantity),
    removeFromCart: async (id: string) => removeFromCart(id),
    clearCart: async () => clearCart(),
    getTotalPrice,
    getTotalItems,
    refetch: () => { }
  }
}