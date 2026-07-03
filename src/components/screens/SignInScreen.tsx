import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/hooks/useAuth"
import { ArrowLeft, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"

const SignInScreen = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { signIn } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSigningIn(true)
    const { error } = await signIn(formData.username, formData.password)
    setIsSigningIn(false)

    if (error) {
      toast.error(error.message || "Invalid credentials")
    } else {
      // Redirect to the page they were trying to access or home
      const from = location.state?.from?.pathname || '/home'
      navigate(from, { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">Sign In</h2>
          <p className="text-muted-foreground">
            Hi Welcome back, you've been missed
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              type="text"
              placeholder="Enter username"
              value={formData.username}
              onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
              required
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                required
                className="h-12 pr-12"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-12 w-12"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="text-right">
            <button type="button" className="text-primary text-sm font-medium">
              Forgot Password?
            </button>
          </div>

          <Button type="submit" variant="greens" size="xl" className="w-full" disabled={isSigningIn}>
            {isSigningIn ? 'Signing In...' : 'Sign In'}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full mt-4 border-primary text-primary hover:bg-primary/10"
            onClick={async () => {
              const { error } = await signIn('demo@demo.com', 'demo123')
              if (!error) {
                const from = location.state?.from?.pathname || '/home'
                navigate(from, { replace: true })
              }
            }}
          >
            Demo Login (Preview App)
          </Button>
        </form>

        <div className="text-center mt-6">
          <p className="text-muted-foreground">
            Don't have an account?
            <button
              onClick={() => navigate('/create-account')}
              className="text-primary font-semibold ml-1"
            >
              Sign Up
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default SignInScreen