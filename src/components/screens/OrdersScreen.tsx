import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "sonner"
import { ArrowLeft, MapPin, Package, Clock } from "lucide-react"
import BottomNav from "@/components/common/BottomNav"

const OrdersScreen = () => {
  const navigate = useNavigate()
  const { setOrderStatus } = useAppStore()
  const { user: authUser } = useAuth()
  
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      const currentUserId = authUser?.id
      const isDemo = currentUserId === 'demo-user-id' || localStorage.getItem('demo_mode') === 'true'

      if (isDemo) {
        const demoOrders = JSON.parse(localStorage.getItem('demo_orders') || '[]')
        const formattedDemoOrders = demoOrders.map((order: any) => ({
          id: order.id,
          order_number: order.order_number,
          date: order.created_at ? new Date(order.created_at).toLocaleDateString() : new Date().toLocaleDateString(),
          status: order.delivery_status || 'confirmed',
          total: Number(order.total_amount || 0),
          items: order.items_count || order.itemsList?.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0) || 0,
          itemsList: order.itemsList || [],
          deliveryAddress: order.delivery_address || 'Default Address',
          estimatedDelivery: order.delivery_status === 'delivered' ? 'Delivered' : 'Est. 20-30 minutes'
        }))
        setOrders(formattedDemoOrders)
        setLoading(false)
        return
      }

      if (!currentUserId) {
        setLoading(false)
        return
      }

      try {
        // 1. Fetch user orders
        const { data: ordersData, error: ordersErr } = await supabase
          .from('orders')
          .select('id, order_number, created_at, delivery_status, total_amount, delivery_address_snapshot')
          .eq('user_id', currentUserId)
          .order('created_at', { ascending: false })

        if (ordersErr) throw ordersErr

        let allOrderItems: any[] = []
        if (ordersData && ordersData.length > 0) {
          const orderIds = ordersData.map(o => o.id)
          
          // 2. Fetch corresponding order items details
          const { data: itemsData, error: itemsErr } = await supabase
            .from('order_items')
            .select('id, order_id, quantity, unit_price, product_snapshot')
            .in('order_id', orderIds)

          if (itemsErr) {
            console.warn("Error fetching order items, falling back to empty array:", itemsErr)
          } else if (itemsData) {
            allOrderItems = itemsData
          }
        }

        // Format orders for the UI by joining in memory
        const formattedOrders = (ordersData || []).map(order => {
          const matchingItems = allOrderItems.filter(item => item.order_id === order.id)
          const itemsCount = matchingItems.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0)
          const itemsList = matchingItems.map((item: any) => {
            let snapshot = item.product_snapshot
            if (typeof snapshot === 'string') {
              try {
                snapshot = JSON.parse(snapshot)
              } catch (e) {
                console.error("Failed to parse product_snapshot JSON string:", e)
              }
            }
            return {
              product_name: snapshot?.name || 'Product',
              quantity: item.quantity,
              price: Number(item.unit_price || 0)
            }
          })

          return {
            id: order.id,
            order_number: order.order_number,
            date: new Date(order.created_at).toLocaleDateString(),
            status: order.delivery_status,
            total: Number(order.total_amount || 0),
            items: itemsCount,
            itemsList: itemsList,
            deliveryAddress: (order.delivery_address_snapshot as any)?.address_line_1 || 'No address set',
            estimatedDelivery: order.delivery_status === 'delivered' ? 'Delivered' : 'Est. 20-30 minutes'
          }
        })

        setOrders(formattedOrders)
      } catch (err: any) {
        console.error('Error fetching orders:', err)
        const isAbort = err?.name === 'AbortError' || err?.message?.includes('aborted')
        if (!isAbort) {
          toast.error(`Failed to load orders: ${err?.message || "Please check connection"}`)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [authUser?.id])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-green-600 bg-green-100'
      case 'preparing': 
      case 'prepared': return 'text-blue-600 bg-blue-100'
      case 'confirmed': return 'text-orange-600 bg-orange-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <Package className="h-4 w-4" />
      case 'preparing':
      case 'prepared': return <Clock className="h-4 w-4" />
      case 'confirmed': return <MapPin className="h-4 w-4" />
      default: return <Package className="h-4 w-4" />
    }
  }

  const handleTrackOrder = (orderId: string, status: any) => {
    // Standardize status for tracking screen map
    const trackStatus = status === 'confirmed' ? 'confirmed' : status === 'delivered' ? 'delivered' : 'prepared'
    setOrderStatus(trackStatus)
    navigate('/tracking')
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
          <h1 className="text-header font-bold ml-4">My Orders</h1>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <span className="animate-spin text-2xl mb-4">🌀</span>
            <p>Loading your orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground text-center">
            <span className="text-4xl mb-4">📋</span>
            <p className="font-semibold text-lg">No orders placed yet</p>
            <p className="text-sm max-w-xs mt-1">When you place an order, it will appear here with full details.</p>
            <Button variant="greens" className="mt-6" onClick={() => navigate('/home')}>
              Order Now
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl p-card shadow-product border animate-fade-in">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-body">Order #{order.order_number}</h3>
                    <p className="text-small text-muted-foreground">{order.date}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)}
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </div>
                </div>

                {/* Items details list */}
                <div className="border-t border-b border-gray-100 py-3 my-3">
                  <p className="text-[10px] font-bold text-muted-foreground tracking-wider mb-2">ITEMS IN ORDER</p>
                  <div className="space-y-2">
                    {order.itemsList?.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-xs">
                        <span className="text-gray-600 font-medium">
                          {item.product_name} <span className="text-gray-400">x{item.quantity}</span>
                        </span>
                        <span className="font-semibold text-gray-800">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Address */}
                {order.deliveryAddress && (
                  <div className="flex items-start gap-2 text-xs text-gray-600 mb-4 bg-neutral-50 p-2.5 rounded-xl border border-neutral-100">
                    <MapPin className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-0.5">Delivery Address</p>
                      <p className="font-medium text-gray-700 truncate">{order.deliveryAddress}</p>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground">{order.items} items total</p>
                    <p className="font-bold text-body text-primary">₹{order.total.toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground font-medium">{order.estimatedDelivery}</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button 
                    onClick={() => handleTrackOrder(order.id, order.status)}
                    variant="greens"
                    size="sm"
                    className="flex-1"
                  >
                    Track Order
                  </Button>
                  <Button 
                    onClick={() => navigate('/home')}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    Reorder
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Shared Bottom Navigation */}
      <BottomNav />
    </div>
  )
}

export default OrdersScreen