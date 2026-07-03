import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Edit, Trash2, Image as ImageIcon, Package } from 'lucide-react'
import { useProducts } from '@/hooks/useProducts'
import { useToast } from '@/hooks/use-toast'
import { supabase } from '@/integrations/supabase/client'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface AdminProductsListProps {
  onEditProduct: (productId: string) => void
}

export function AdminProductsList({ onEditProduct }: AdminProductsListProps) {
  const { products, loading, error, refetch } = useProducts()
  const { toast } = useToast()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDeleteProduct = async (productId: string) => {
    setDeletingId(productId)
    
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_active: false })
        .eq('id', productId)

      if (error) {
        toast({
          title: "Error",
          description: "Failed to delete product",
          variant: "destructive"
        })
      } else {
        toast({
          title: "Success",
          description: "Product deleted successfully"
        })
        refetch()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive"
      })
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading products...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-destructive">Error loading products</div>
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
        <h1 className="text-2xl lg:text-3xl font-bold">Products Management</h1>
        <Badge variant="secondary" className="self-start sm:self-center">
          {products?.length || 0} Products
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
        {products?.map((product) => (
          <Card key={product.id} className="bg-white shadow-md hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-4">
              <div className="flex flex-col space-y-3">
                <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                  {product.image_url ? (
                    <img 
                      src={product.image_url} 
                      alt={product.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-gray-400" />
                  )}
                </div>
                
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-2 line-clamp-2">{product.short_description}</p>
                  
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-[#00D4AA] text-lg">${product.price}</span>
                    {product.is_featured && (
                      <Badge className="bg-[#00D4AA] text-white hover:bg-[#00D4AA]/90">
                        Featured
                      </Badge>
                    )}
                  </div>
                  
                  <Badge 
                    variant={product.stock_quantity > 0 ? "default" : "destructive"}
                    className="mb-3"
                  >
                    Stock: {product.stock_quantity}
                  </Badge>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEditProduct(product.id)}
                    className="flex-1 text-[#00D4AA] border-[#00D4AA] hover:bg-[#00D4AA] hover:text-white"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={deletingId === product.id}
                        className="flex-1"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Product</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{product.name}"? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteProduct(product.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {!products?.length && (
          <div className="col-span-full">
            <Card className="bg-white shadow-md">
              <CardContent className="p-8 text-center">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2 text-gray-800">No Products Found</h3>
                <p className="text-gray-600">Start by adding your first product.</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}