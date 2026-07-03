import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from './useAuth'
import { toast } from '@/components/ui/use-toast'

export interface FavoriteProduct {
  id: string
  product_id: string
  product: {
    id: string
    name: string
    price: number
    image_url: string
    unit: string
    discount_percentage: number
    category: {
      name: string
    }
  }
}

export function useFavorites() {
  const { user } = useAuth()
  const [favorites, setFavorites] = useState<FavoriteProduct[]>([])
  const [favoriteIds, setFavoriteIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  // Fetch favorites
  const fetchFavorites = async () => {
    if (!user) {
      setFavorites([])
      setFavoriteIds([])
      setLoading(false)
      return
    }

    try {
      const { data, error } = await supabase
        .from('user_favorites')
        .select(`
          id,
          product_id,
          product:products (
            id,
            name,
            price,
            image_url,
            unit,
            discount_percentage,
            category:categories (
              name
            )
          )
        `)
        .eq('user_id', user.id)

      if (error) throw error

      setFavorites(data || [])
      setFavoriteIds((data || []).map(fav => fav.product_id))
    } catch (error) {
      console.error('Error fetching favorites:', error)
      toast({
        title: "Error loading favorites",
        description: "Please try again",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Toggle favorite
  const toggleFavorite = async (productId: string) => {
    if (!user) {
      toast({
        title: "Please sign in",
        description: "You need to be signed in to save favorites",
        variant: "destructive"
      })
      return
    }

    try {
      const isFavorite = favoriteIds.includes(productId)
      
      if (isFavorite) {
        // Remove from favorites
        const { error } = await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId)

        if (error) throw error

        setFavorites(favs => favs.filter(fav => fav.product_id !== productId))
        setFavoriteIds(ids => ids.filter(id => id !== productId))
        
        toast({
          title: "Removed from favorites",
          description: "Item has been removed from your favorites"
        })
      } else {
        // Add to favorites
        const { error } = await supabase
          .from('user_favorites')
          .insert({
            user_id: user.id,
            product_id: productId
          })

        if (error) throw error

        setFavoriteIds(ids => [...ids, productId])
        
        toast({
          title: "Added to favorites",
          description: "Item has been added to your favorites"
        })
        
        // Refetch to get complete data
        fetchFavorites()
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
      toast({
        title: "Error updating favorites",
        description: "Please try again",
        variant: "destructive"
      })
    }
  }

  // Check if product is favorite
  const isFavorite = (productId: string) => {
    return favoriteIds.includes(productId)
  }

  useEffect(() => {
    fetchFavorites()
  }, [user])

  return {
    favorites,
    favoriteIds,
    loading,
    toggleFavorite,
    isFavorite,
    refetch: fetchFavorites
  }
}