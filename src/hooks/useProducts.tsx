import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { supabase } from '@/integrations/supabase/client'

interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  short_description: string | null
  price: number
  discount_percentage: number | null
  stock_quantity: number
  image_url: string | null
  gallery_images: string[] | null
  is_featured: boolean | null
  is_organic: boolean | null
  is_active: boolean | null
  rating: number | null
  review_count: number | null
  unit: string
  category_id: string
  created_at: string
  updated_at: string
  category?: {
    id: string
    name: string
    slug: string
    icon_name: string | null
  }
}

interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  icon_name: string | null
  image_url: string | null
  color_code: string | null
  sort_order: number | null
  is_active: boolean | null
  created_at: string
  updated_at: string
}

// Dummy Data
const dummyCategories: Category[] = [
  { id: '1', name: 'Vegetables', slug: 'vegetables', description: 'Fresh veggies', icon_name: '🥬', image_url: null, color_code: 'bg-primary', sort_order: 1, is_active: true, created_at: '', updated_at: '' },
  { id: '2', name: 'Fruits', slug: 'fruits', description: 'Fresh fruits', icon_name: '🍎', image_url: null, color_code: 'bg-category-orange', sort_order: 2, is_active: true, created_at: '', updated_at: '' },
  { id: '3', name: 'Dairy', slug: 'dairy', description: 'Milk & Cheese', icon_name: '🥛', image_url: null, color_code: 'bg-category-blue', sort_order: 3, is_active: true, created_at: '', updated_at: '' },
  { id: '4', name: 'Drinks', slug: 'drinks', description: 'Juices & Soda', icon_name: '🧃', image_url: null, color_code: 'bg-category-pink', sort_order: 4, is_active: true, created_at: '', updated_at: '' },
  { id: '5', name: 'Grain', slug: 'grain', description: 'Rice & Wheat', icon_name: '🌾', image_url: null, color_code: 'bg-category-yellow', sort_order: 5, is_active: true, created_at: '', updated_at: '' },
  { id: '6', name: 'Cheese', slug: 'cheese', description: 'Cheddar & more', icon_name: '🧀', image_url: null, color_code: 'bg-category-yellow', sort_order: 6, is_active: true, created_at: '', updated_at: '' },
  { id: '7', name: 'Oil', slug: 'oil', description: 'Cooking Oils', icon_name: '🫒', image_url: null, color_code: 'bg-primary', sort_order: 7, is_active: true, created_at: '', updated_at: '' },
  { id: '8', name: 'Biscuit', slug: 'biscuit', description: 'Cookies & Snacks', icon_name: '🍪', image_url: null, color_code: 'bg-category-orange', sort_order: 8, is_active: true, created_at: '', updated_at: '' },
]

const dummyProducts: Product[] = [
  {
    id: '101',
    name: 'Fresh Red Apple',
    slug: 'red-apple',
    description: 'Sweet and crunchy red apples fresh from the orchard.',
    short_description: 'Fresh Red Apple',
    price: 4.99,
    discount_percentage: 10,
    stock_quantity: 50,
    image_url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: true,
    is_organic: true,
    is_active: true,
    rating: 4.5,
    review_count: 120,
    unit: 'kg',
    category_id: '2',
    created_at: '',
    updated_at: '',
    category: { id: '2', name: 'Fruits', slug: 'fruits', icon_name: '🍎' }
  },
  {
    id: '102',
    name: 'Organic Banana',
    slug: 'organic-banana',
    description: 'Rich in potassium and perfect for a healthy snack.',
    short_description: 'Organic Yellow Banana',
    price: 2.99,
    discount_percentage: 0,
    stock_quantity: 100,
    image_url: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: true,
    is_organic: true,
    is_active: true,
    rating: 4.8,
    review_count: 85,
    unit: 'bunch',
    category_id: '2',
    created_at: '',
    updated_at: '',
    category: { id: '2', name: 'Fruits', slug: 'fruits', icon_name: '🍎' }
  },
  {
    id: '103',
    name: 'Fresh Broccoli',
    slug: 'fresh-broccoli',
    description: 'Crisp and green broccoli, great for salads and stir-frys.',
    short_description: 'Green Broccoli',
    price: 3.49,
    discount_percentage: 5,
    stock_quantity: 30,
    image_url: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: false,
    is_organic: true,
    is_active: true,
    rating: 4.2,
    review_count: 40,
    unit: 'head',
    category_id: '1',
    created_at: '',
    updated_at: '',
    category: { id: '1', name: 'Vegetables', slug: 'vegetables', icon_name: '🥬' }
  },
  {
    id: '104',
    name: 'Whole Milk',
    slug: 'whole-milk',
    description: 'Creamy and nutritious whole milk.',
    short_description: 'Fresh Whole Milk',
    price: 1.99,
    discount_percentage: 0,
    stock_quantity: 60,
    image_url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: false,
    is_organic: false,
    is_active: true,
    rating: 4.6,
    review_count: 200,
    unit: 'liter',
    category_id: '3',
    created_at: '',
    updated_at: '',
    category: { id: '3', name: 'Dairy', slug: 'dairy', icon_name: '🥛' }
  },
  {
    id: '105',
    name: 'Orange Juice',
    slug: 'orange-juice',
    description: 'Freshly squeezed orange juice, no sugar added.',
    short_description: '100% Orange Juice',
    price: 5.49,
    discount_percentage: 15,
    stock_quantity: 25,
    image_url: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: true,
    is_organic: true,
    is_active: true,
    rating: 4.7,
    review_count: 95,
    unit: 'bottle',
    category_id: '4',
    created_at: '',
    updated_at: '',
    category: { id: '4', name: 'Drinks', slug: 'drinks', icon_name: '🧃' }
  },
  {
    id: '106',
    name: 'Bell Peppers',
    slug: 'bell-peppers',
    description: 'Colorful and crunchy bell peppers.',
    short_description: 'Mixed Bell Peppers',
    price: 3.99,
    discount_percentage: 0,
    stock_quantity: 45,
    image_url: 'https://images.unsplash.com/photo-1563565375-f3fdf5d6c37c?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: true,
    is_organic: true,
    is_active: true,
    rating: 4.4,
    review_count: 55,
    unit: 'pack',
    category_id: '1',
    created_at: '',
    updated_at: '',
    category: { id: '1', name: 'Vegetables', slug: 'vegetables', icon_name: '🥬' }
  },
  {
    id: '107',
    name: 'Fresh Cheese',
    slug: 'fresh-cheese',
    description: 'Delicious cheese block.',
    short_description: 'Cheese Block',
    price: 6.99,
    discount_percentage: 20,
    stock_quantity: 40,
    image_url: 'https://images.unsplash.com/photo-1552767059-ce182ead6c1b?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: true,
    is_organic: false,
    is_active: true,
    rating: 4.9,
    review_count: 150,
    unit: 'block',
    category_id: '6',
    created_at: '',
    updated_at: '',
    category: { id: '6', name: 'Cheese', slug: 'cheese', icon_name: '🧀' }
  },
  {
    id: '108',
    name: 'Basmati Rice',
    slug: 'basmati-rice',
    description: 'Premium long grain basmati rice.',
    short_description: 'Basmati Rice',
    price: 12.99,
    discount_percentage: 10,
    stock_quantity: 100,
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: true,
    is_organic: true,
    is_active: true,
    rating: 4.8,
    review_count: 220,
    unit: 'bag',
    category_id: '5',
    created_at: '',
    updated_at: '',
    category: { id: '5', name: 'Grain', slug: 'grain', icon_name: '🌾' }
  },
  {
    id: '109',
    name: 'Olive Oil',
    slug: 'olive-oil',
    description: 'Extra virgin olive oil from Italy.',
    short_description: 'E.V. Olive Oil',
    price: 14.99,
    discount_percentage: 5,
    stock_quantity: 80,
    image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: false,
    is_organic: true,
    is_active: true,
    rating: 4.6,
    review_count: 120,
    unit: 'bottle',
    category_id: '7',
    created_at: '',
    updated_at: '',
    category: { id: '7', name: 'Oil', slug: 'oil', icon_name: '🫒' }
  },
  {
    id: '110',
    name: 'Chocolate Chip Cookies',
    slug: 'chocolate-chip-cookies',
    description: 'Crispy cookies with rich chocolate chips.',
    short_description: 'Choco Chip Cookies',
    price: 3.49,
    discount_percentage: 0,
    stock_quantity: 200,
    image_url: 'https://images.unsplash.com/photo-1499636138143-bd649043ea52?auto=format&fit=crop&q=80&w=500',
    gallery_images: [],
    is_featured: true,
    is_organic: false,
    is_active: true,
    rating: 4.9,
    review_count: 300,
    unit: 'pack',
    category_id: '8',
    created_at: '',
    updated_at: '',
    category: { id: '8', name: 'Biscuit', slug: 'biscuit', icon_name: '🍪' }
  }
]

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select(`
            *,
            category:categories (
              id,
              name,
              slug,
              icon_name
            )
          `)
          .eq('is_active', true)
        
        if (error) throw error
        if (data && data.length > 0) {
          setProducts(data as any[])
        } else {
          setProducts(dummyProducts)
        }
      } catch (err) {
        console.warn("Falling back to dummy products:", err)
        setProducts(dummyProducts)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  return { products, loading, error: null, refetch: () => { } }
}

export const useProductsByCategory = (categorySlug?: string) => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      try {
        let query = supabase
          .from('products')
          .select(`
            *,
            category:categories!inner (
              id,
              name,
              slug,
              icon_name
            )
          `)
          .eq('is_active', true)

        if (categorySlug) {
          query = query.eq('categories.slug', categorySlug)
        }

        const { data, error } = await query
        if (error) throw error
        if (data && data.length > 0) {
          setProducts(data as any[])
        } else {
          const filtered = categorySlug ? dummyProducts.filter(p => p.category?.slug === categorySlug) : dummyProducts
          setProducts(filtered)
        }
      } catch (err) {
        console.warn("Falling back to dummy products by category:", err)
        const filtered = categorySlug ? dummyProducts.filter(p => p.category?.slug === categorySlug) : dummyProducts
        setProducts(filtered)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [categorySlug])

  return { products, loading, error: null, refetch: () => { } }
}

export const useProduct = (id?: string) => {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    const fetchProduct = async () => {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('products')
          .select(`
            *,
            category:categories (
              id,
              name,
              slug,
              icon_name
            )
          `)
          .eq('id', id)
          .limit(1)
        
        if (error) throw error
        if (data && data.length > 0) {
          setProduct(data[0] as any)
        } else {
          const found = dummyProducts.find(p => p.id === id || p.slug === id) || null
          setProduct(found)
        }
      } catch (err) {
        console.warn("Falling back to dummy product details:", err)
        const found = dummyProducts.find(p => p.id === id || p.slug === id) || null
        setProduct(found)
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [id])

  return { product, loading, error: null, refetch: () => { } }
}

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true })

        if (error) throw error
        if (data && data.length > 0) {
          setCategories(data as any[])
        } else {
          setCategories(dummyCategories)
        }
      } catch (err) {
        console.warn("Falling back to dummy categories:", err)
        setCategories(dummyCategories)
      } finally {
        setLoading(false)
      }
    }
    fetchCategories()
  }, [])

  return { categories, loading, error: null, refetch: () => { } }
}

export const useFeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select(`
            *,
            category:categories (
              id,
              name,
              slug,
              icon_name
            )
          `)
          .eq('is_featured', true)
          .eq('is_active', true)

        if (error) throw error
        if (data && data.length > 0) {
          setProducts(data as any[])
        } else {
          setProducts(dummyProducts.filter(p => p.is_featured))
        }
      } catch (err) {
        console.warn("Falling back to dummy featured products:", err)
        setProducts(dummyProducts.filter(p => p.is_featured))
      } finally {
        setLoading(false)
      }
    }
    fetchFeatured()
  }, [])

  return { products, loading, error: null, refetch: () => { } }
}

export const useDiscountedProducts = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDiscounted = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select(`
            *,
            category:categories (
              id,
              name,
              slug,
              icon_name
            )
          `)
          .gt('discount_percentage', 0)
          .eq('is_active', true)

        if (error) throw error
        if (data && data.length > 0) {
          setProducts(data as any[])
        } else {
          setProducts(dummyProducts.filter(p => (p.discount_percentage || 0) > 0))
        }
      } catch (err) {
        console.warn("Falling back to dummy discounted products:", err)
        setProducts(dummyProducts.filter(p => (p.discount_percentage || 0) > 0))
      } finally {
        setLoading(false)
      }
    }
    fetchDiscounted()
  }, [])

  return { products, loading, error: null, refetch: () => { } }
}