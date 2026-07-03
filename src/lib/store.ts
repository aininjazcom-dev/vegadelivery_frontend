import { create } from 'zustand'

interface Product {
  id: string
  name: string
  price: number
  image_url: string
  category?: any
  discount_percentage?: number
  description?: string | null
  rating?: number
  unit?: string
}

interface CartItem {
  id: string
  product_id: string
  quantity: number
  product: Product
}

interface User {
  name: string
  email: string
  location?: string
  avatar_url?: string
}

interface AppState {
  user: User | null
  cart: CartItem[]
  favorites: string[]
  currentScreen: string
  location: string | null
  selectedAddress: string | null
  searchQuery: string
  selectedCategory: string | null
  orderStatus: 'placed' | 'confirmed' | 'prepared' | 'delivered' | null

  // Actions
  setUser: (user: User | null) => void
  setCurrentScreen: (screen: string) => void
  setLocation: (location: string) => void
  setSelectedAddress: (address: string | null) => void
  setSearchQuery: (query: string) => void
  setSelectedCategory: (category: string | null) => void
  setOrderStatus: (status: 'placed' | 'confirmed' | 'prepared' | 'delivered' | null) => void
  addToCart: (product: Product, quantity?: number) => void
  removeFromCart: (cartItemId: string) => void
  updateQuantity: (cartItemId: string, quantity: number) => void
  clearCart: () => void
  toggleFavorite: (productId: string) => void
  isFavorite: (productId: string) => boolean
  getTotalPrice: () => number
  getTotalItems: () => number
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  cart: [],
  favorites: [],
  currentScreen: 'splash',
  location: null,
  selectedAddress: null,
  searchQuery: '',
  selectedCategory: null,
  orderStatus: null,

  setUser: (user) => set({ user }),
  setCurrentScreen: (screen) => set({ currentScreen: screen }),
  setLocation: (location) => set({ location }),
  setSelectedAddress: (selectedAddress) => set({ selectedAddress }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setOrderStatus: (status) => set({ orderStatus: status }),

  addToCart: (product, quantity = 1) => set((state) => {
    const existingItem = state.cart.find(item => item.product_id === product.id)
    if (existingItem) {
      return {
        cart: state.cart.map(item =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
    }
    return {
      cart: [...state.cart, {
        id: `cart-item-${Date.now()}-${Math.random()}`,
        product_id: product.id,
        quantity,
        product
      }]
    }
  }),

  removeFromCart: (cartItemId) => set((state) => ({
    cart: state.cart.filter(item => item.id !== cartItemId)
  })),

  updateQuantity: (cartItemId, quantity) => set((state) => ({
    cart: quantity === 0
      ? state.cart.filter(item => item.id !== cartItemId)
      : state.cart.map(item =>
        item.id === cartItemId ? { ...item, quantity } : item
      )
  })),

  clearCart: () => set({ cart: [] }),

  toggleFavorite: (productId) => set((state) => ({
    favorites: state.favorites.includes(productId)
      ? state.favorites.filter(id => id !== productId)
      : [...state.favorites, productId]
  })),

  isFavorite: (productId) => {
    const state = get()
    return state.favorites.includes(productId)
  },

  getTotalPrice: () => {
    const state = get()
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0)
  },

  getTotalItems: () => {
    const state = get()
    return state.cart.reduce((total, item) => total + item.quantity, 0)
  }
}))