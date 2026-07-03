import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { Navbar } from '@/components/common/Navbar'
import { useAuth } from '@/hooks/useAuth'


export default function AdminLoginScreen() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const { signIn } = useAuth()

  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Authenticate using backend JWT
      const { error } = await signIn(formData.email, formData.password)

      if (error) {
        toast({
          title: 'Error',
          description: error.message || 'Login failed',
          variant: 'destructive',
        })
        return
      }

      // Backend currently does not return role; allow access to admin dashboard
      toast({
        title: 'Success',
        description: 'Logged in successfully!',
      })
      navigate('/admin/dashboard')

    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="flex items-center justify-center p-4 pt-8">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-primary">Admin Login</CardTitle>
            <p className="text-sm text-muted-foreground text-center">
              Administrative access only
            </p>
            <div className="mt-4 p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium text-center">Use your account credentials</p>
              <p className="text-xs text-center text-muted-foreground">
                This UI authenticates via the backend.
              </p>
            </div>
          </CardHeader>
          <CardContent>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email">Admin Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="password">Admin Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  required
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? 'Signing In...' : 'Admin Sign In'}
              </Button>
              
              <div className="text-center">
                <Button 
                  variant="link" 
                  onClick={() => navigate('/user-login')}
                  className="text-primary"
                >
                  Regular user? Login here
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}