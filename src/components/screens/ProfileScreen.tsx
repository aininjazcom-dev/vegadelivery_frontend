import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"
import { useAuth } from "@/hooks/useAuth"
import { ArrowLeft, Edit, MapPin, Bell, HelpCircle, LogOut, ShoppingCart, Heart, ClipboardList } from "lucide-react"
import BottomNav from "@/components/common/BottomNav"

const ProfileScreen = () => {
  const navigate = useNavigate()
  const { user, location } = useAppStore()
  const { signOut } = useAuth()

  const handleLogout = async () => {
    await signOut()
    navigate('/')
  }

  const profileSections = [
    {
      title: "Account Information",
      items: [
        { icon: Edit, label: "Edit Profile", action: () => navigate('/edit-profile') },
        { icon: ShoppingCart, label: "My Cart", action: () => navigate('/cart') },
        { icon: Heart, label: "Favourite", action: () => navigate('/favorites') },
        { icon: ClipboardList, label: "My Orders", action: () => navigate('/orders') }
      ]
    },
    {
      title: "Payment & Security",
      items: [
        { icon: Bell, label: "Notifications", action: () => console.log("Notifications") }
      ]
    },
    {
      title: "Support",
      items: [
        { icon: HelpCircle, label: "Help & FAQ", action: () => console.log("Help") },
        { icon: LogOut, label: "Logout", action: handleLogout, danger: true }
      ]
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      <div className="p-card">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-header font-bold ml-4">Profile</h1>
        </div>

        {/* Profile Header */}
        <div className="bg-white rounded-2xl p-card shadow-product border mb-6 animate-fade-in">
          <div className="flex items-center gap-4">
            {user?.avatar_url ? (
              <img 
                src={user.avatar_url} 
                alt="Profile" 
                className="w-16 h-16 rounded-full object-cover shadow-sm border border-gray-100"
              />
            ) : (
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xl border border-primary/20">
                {(user?.name || 'G').charAt(0).toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <h3 className="font-bold text-header">{user?.name || 'Guest User'}</h3>
              <p className="text-small text-muted-foreground">{user?.email || 'guest@example.com'}</p>
              <div className="flex items-center gap-1 mt-1">
                <MapPin className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{location || 'No location set'}</span>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/edit-profile')}>
              <Edit className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Profile Sections */}
        <div className="space-y-6">
          {profileSections.map((section, sectionIndex) => (
            <div key={section.title} className="animate-fade-in" style={{ animationDelay: `${sectionIndex * 0.1}s` }}>
              <h3 className="font-bold text-body mb-3">{section.title}</h3>
              <div className="bg-white rounded-2xl shadow-product border">
                {section.items.map((item, index) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.label}
                      onClick={item.action}
                      className={`w-full flex items-center gap-4 p-card hover:bg-secondary transition-colors ${
                        index !== section.items.length - 1 ? 'border-b border-border' : ''
                      } ${index === 0 ? 'rounded-t-2xl' : ''} ${
                        index === section.items.length - 1 ? 'rounded-b-2xl' : ''
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        item.danger ? 'bg-red-100' : 'bg-primary/10'
                      }`}>
                        <Icon className={`h-5 w-5 ${item.danger ? 'text-red-600' : 'text-primary'}`} />
                      </div>
                      <span className={`font-medium ${item.danger ? 'text-red-600' : 'text-foreground'}`}>
                        {item.label}
                      </span>
                      <div className="flex-1" />
                      <span className="text-muted-foreground">›</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}

export default ProfileScreen