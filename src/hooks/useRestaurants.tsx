import { useState, useEffect } from 'react'

export interface MenuItem {
      id: string
      name: string
      description: string
      price: number
      original_price?: number
      image_url: string
      is_veg: boolean
      is_bestseller?: boolean
      category: string
      discount_percentage?: number
}

export interface Restaurant {
      id: string
      name: string
      rating: number
      rating_count: string // e.g., "(200+)"
      delivery_time: string // e.g., "30-40 min"
      price_level: string // e.g., "$$$"
      delivery_fee: string // e.g., "From ₹1.99"
      cuisines: string[]
      image_url: string
      cover_image_url?: string // For larger cards
      offer_text?: string // e.g., "50% OFF up to ₹5"
      is_promoted?: boolean
      menu: MenuItem[]
}

const dummyRestaurants: Restaurant[] = [
      {
            id: 'r1',
            name: 'The Monsoon',
            rating: 4.2,
            rating_count: '(200+)',
            delivery_time: '40 min',
            price_level: '$$$',
            delivery_fee: 'From ₹2.49',
            cuisines: ['Indian', 'Curry'],
            image_url: 'https://images.unsplash.com/photo-1517244683847-745431d572be?auto=format&fit=crop&q=80&w=500',
            cover_image_url: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&q=80&w=800',
            menu: [
                  {
                        id: 'm1',
                        name: 'Butter Chicken',
                        description: 'Rich creamy tomato curry',
                        price: 14.99,
                        image_url: 'https://images.unsplash.com/photo-1588166524941-6d72f7da5a05?auto=format&fit=crop&q=80&w=500',
                        is_veg: false,
                        category: 'Main'
                  }
            ]
      },
      {
            id: 'r2',
            name: 'Joe & The Juice',
            rating: 4.1,
            rating_count: '(100+)',
            delivery_time: '40 min',
            price_level: '$$',
            delivery_fee: 'From ₹1.49',
            cuisines: ['Sandwiches', 'Juice'],
            image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=500',
            cover_image_url: 'https://images.unsplash.com/photo-1603569283847-aa295f0d016a?auto=format&fit=crop&q=80&w=800',
            is_promoted: true,
            offer_text: 'Free delivery with ₹15 order',
            menu: [
                  {
                        id: 'm2',
                        name: 'Avocado Sandwich',
                        description: 'Fresh avocado on rye bread',
                        price: 9.99,
                        image_url: 'https://images.unsplash.com/photo-1603048588665-791ca8aea616?auto=format&fit=crop&q=80&w=500',
                        is_veg: true,
                        category: 'Sandwiches'
                  }
            ]
      },
      {
            id: 'r3',
            name: 'Hakata Sushi',
            rating: 4.2,
            rating_count: '(500+)',
            delivery_time: '40-60 min',
            price_level: '$$',
            delivery_fee: 'From ₹3.99',
            cuisines: ['Sushi', 'Japanese'],
            image_url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=500',
            menu: [
                  {
                        id: 'm3',
                        name: 'Original Tonkotsu Ramen',
                        description: 'Rich pork broth with noodles',
                        price: 13.99,
                        original_price: 18.99,
                        discount_percentage: 20,
                        image_url: 'https://images.unsplash.com/photo-1591814468924-caf88d1232e1?auto=format&fit=crop&q=80&w=500',
                        is_veg: false,
                        category: 'Ramen'
                  },
                  {
                        id: 'm4',
                        name: 'Spicy Tonkotsu Ramen',
                        description: 'Spicy pork broth with noodles',
                        price: 14.99,
                        original_price: 19.99,
                        discount_percentage: 20,
                        image_url: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&q=80&w=500',
                        is_veg: false,
                        category: 'Ramen'
                  }
            ]
      },
      {
            id: 'r4',
            name: 'Subway',
            rating: 3.8,
            rating_count: '(1000+)',
            delivery_time: '20 min',
            price_level: '$',
            delivery_fee: 'From ₹0.99',
            cuisines: ['Sandwiches', 'Fast Food'],
            image_url: 'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&q=80&w=500',
            cover_image_url: 'https://images.unsplash.com/photo-1552345097-c831e5c2d334?auto=format&fit=crop&q=80&w=800',
            offer_text: '₹5 off ₹20',
            menu: []
      },
      {
            id: 'r5',
            name: 'Portens Kebab',
            rating: 4.5,
            rating_count: '(300+)',
            delivery_time: '45 min',
            price_level: '$',
            delivery_fee: 'From ₹1.99',
            cuisines: ['Kebab', 'Middle Eastern'],
            image_url: 'https://images.unsplash.com/photo-1529006557810-274b9b2eb785?auto=format&fit=crop&q=80&w=500',
            offer_text: '₹3 off',
            menu: []
      },
      {
            id: 'g1',
            name: 'Green Grocer',
            rating: 4.8,
            rating_count: '(150+)',
            delivery_time: '15 min',
            price_level: '$$',
            delivery_fee: 'From ₹1.49',
            cuisines: ['Fresh Produce', 'Vegetables', 'Fruits'],
            image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=500',
            cover_image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800',
            offer_text: 'Buy 1 Get 1 on Organic Apples',
            menu: [
                  {
                        id: 'gm1',
                        name: 'Fresh Red Apple',
                        description: 'Sweet and crispy organic red apples.',
                        price: 4.99,
                        image_url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=500',
                        is_veg: true,
                        category: 'Fruits'
                  },
                  {
                        id: 'gm2',
                        name: 'Organic Broccoli',
                        description: 'Freshly harvested organic broccoli heads.',
                        price: 2.49,
                        image_url: 'https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?auto=format&fit=crop&q=80&w=500',
                        is_veg: true,
                        category: 'Vegetables'
                  }
            ]
      },
      {
            id: 'g2',
            name: 'SuperFresh Market',
            rating: 4.6,
            rating_count: '(320+)',
            delivery_time: '20-30 min',
            price_level: '$$$',
            delivery_fee: 'From ₹1.99',
            cuisines: ['Supermarket', 'Dairy', 'Bakery', 'Drinks'],
            image_url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=500',
            cover_image_url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=800',
            offer_text: '30% off on Dairy items',
            menu: [
                  {
                        id: 'gm3',
                        name: 'Whole Milk',
                        description: 'Premium fresh pasteurized whole milk.',
                        price: 3.29,
                        image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&q=80&w=500',
                        is_veg: true,
                        category: 'Dairy'
                  },
                  {
                        id: 'gm4',
                        name: 'Freshly Baked Sourdough',
                        description: 'Artisanal freshly baked sourdough bread loaf.',
                        price: 5.49,
                        image_url: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&q=80&w=500',
                        is_veg: true,
                        category: 'Bakery'
                  }
            ]
      },
      {
            id: 'g3',
            name: 'Daily Needs Basket',
            rating: 4.4,
            rating_count: '(80+)',
            delivery_time: '15-20 min',
            price_level: '$',
            delivery_fee: 'From ₹0.99',
            cuisines: ['Pantry', 'Groceries', 'Snacks'],
            image_url: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&q=80&w=500',
            cover_image_url: 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&q=80&w=800',
            offer_text: 'Free delivery above ₹20',
            menu: [
                  {
                        id: 'gm5',
                        name: 'Basmati Rice',
                        description: 'Premium extra long grain basmati rice.',
                        price: 12.99,
                        image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=500',
                        is_veg: true,
                        category: 'Grain'
                  },
                  {
                        id: 'gm6',
                        name: 'Chocolate Chip Cookies',
                        description: 'Crispy cookies with rich chocolate chips.',
                        price: 3.49,
                        image_url: 'https://images.unsplash.com/photo-1499636138143-bd649043ea52?auto=format&fit=crop&q=80&w=500',
                        is_veg: true,
                        category: 'Snacks'
                  }
            ]
      }
]

export const useRestaurants = () => {
      const [restaurants, setRestaurants] = useState<Restaurant[]>([])
      const [loading, setLoading] = useState(true)

      useEffect(() => {
            setTimeout(() => {
                  setRestaurants(dummyRestaurants.filter(r => r.id.startsWith('r')))
                  setLoading(false)
            }, 500)
      }, [])

      return { restaurants, loading }
}

export const useGroceryStores = () => {
      const [groceryStores, setGroceryStores] = useState<Restaurant[]>([])
      const [loading, setLoading] = useState(true)

      useEffect(() => {
            setTimeout(() => {
                  setGroceryStores(dummyRestaurants.filter(r => r.id.startsWith('g')))
                  setLoading(false)
            }, 500)
      }, [])

      return { groceryStores, loading }
}

export const useRestaurant = (id?: string) => {
      const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
      const [loading, setLoading] = useState(true)

      useEffect(() => {
            setLoading(true)
            if (!id) {
                  setLoading(false)
                  return
            }
            setTimeout(() => {
                  const found = dummyRestaurants.find(r => r.id === id) || null
                  setRestaurant(found)
                  setLoading(false)
            }, 500)
      }, [id])

      return { restaurant, loading }
}
