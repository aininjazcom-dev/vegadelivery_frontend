import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'

export function Navbar() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const [showLoginDropdown, setShowLoginDropdown] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    // Check for admin session
    const adminSession = localStorage.getItem('adminSession')
    if (adminSession) {
      try {
        const session = JSON.parse(adminSession)
        setIsAdmin(session.role === 'admin')
      } catch (error) {
        console.error('Error parsing admin session:', error)
      }
    }
  }, [])

  const handleSignOut = async () => {
    // Clear admin session if exists
    localStorage.removeItem('adminSession')
    setIsAdmin(false)
    await signOut()
    navigate('/')
  }

  return (
    <nav className="bg-primary text-primary-foreground p-4 shadow-md">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        {/* Logo/Brand */}
        <div
          className="text-2xl font-bold cursor-pointer flex items-center gap-2"
          onClick={() => navigate('/')}
        >
          <img src="/src/assets/vega-logo.jpg" alt="Vega Logo" className="h-8 w-8 rounded-full" />
          Vega Delivery
        </div>

        {/* Right side navigation */}
        <div className="flex items-center gap-4">
          {user || isAdmin ? (
            <div className="flex items-center gap-4">
              <span className="text-sm">Welcome{isAdmin ? ' Admin' : ''}!</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/create-account')}
                className="text-primary bg-primary-foreground hover:bg-primary-foreground/90"
              >
                Signup
              </Button>

              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowLoginDropdown(!showLoginDropdown)}
                  className="text-primary bg-primary-foreground hover:bg-primary-foreground/90"
                >
                  Login
                </Button>

                {showLoginDropdown && (
                  <div className="absolute top-full mt-2 right-0 bg-white border border-border rounded-lg shadow-lg z-50 min-w-32">
                    <Button
                      variant="ghost"
                      className="w-full text-left px-3 py-2 text-sm hover:bg-secondary rounded-t-lg text-foreground"
                      onClick={() => {
                        setShowLoginDropdown(false)
                        navigate('/user-login')
                      }}
                    >
                      User Login
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full text-left px-3 py-2 text-sm hover:bg-secondary rounded-b-lg text-foreground"
                      onClick={() => {
                        setShowLoginDropdown(false)
                        navigate('/admin-login')
                      }}
                    >
                      Admin Login
                    </Button>
                  </div>
                )}
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-primary bg-primary-foreground hover:bg-primary-foreground/90"
                  >
                    Sign Out
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Logout</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to sign out? You will be redirected to the home page.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSignOut}>
                      Sign Out
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ) : (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/create-account')}
                className="text-primary bg-primary-foreground hover:bg-primary-foreground/90"
              >
                Signup
              </Button>

              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowLoginDropdown(!showLoginDropdown)}
                  className="text-primary bg-primary-foreground hover:bg-primary-foreground/90"
                >
                  Login
                </Button>

                {showLoginDropdown && (
                  <div className="absolute top-full mt-2 right-0 bg-white border border-border rounded-lg shadow-lg z-50 min-w-32">
                    <Button
                      variant="ghost"
                      className="w-full text-left px-3 py-2 text-sm hover:bg-secondary rounded-t-lg text-foreground"
                      onClick={() => {
                        setShowLoginDropdown(false)
                        navigate('/user-login')
                      }}
                    >
                      User Login
                    </Button>
                    <Button
                      variant="ghost"
                      className="w-full text-left px-3 py-2 text-sm hover:bg-secondary rounded-b-lg text-foreground"
                      onClick={() => {
                        setShowLoginDropdown(false)
                        navigate('/admin-login')
                      }}
                    >
                      Admin Login
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}