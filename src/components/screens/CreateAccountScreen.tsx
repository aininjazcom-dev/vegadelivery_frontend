import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/hooks/useAuth"
import { ArrowLeft, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"

const CreateAccountScreen = () => {
  const navigate = useNavigate()
  const { signUpWithUsernameAndPassword } = useAuth()
  
  const [username, setUsername] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isRegistering, setIsRegistering] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!username.trim()) {
      toast.error("Please enter a username")
      return
    }
    if (!phoneNumber || phoneNumber.trim().length < 10) {
      toast.error("Please enter a valid 10-digit phone number")
      return
    }
    if (!password || password.length < 6) {
      toast.error("Password must be at least 6 characters long")
      return
    }

    setIsRegistering(true)
    let formattedPhone = phoneNumber.trim()
    if (!formattedPhone.startsWith("+")) {
      formattedPhone = "+91" + formattedPhone
    }

    const { error } = await signUpWithUsernameAndPassword(username.trim(), password, formattedPhone)
    setIsRegistering(false)

    if (error) {
      toast.error(error.message || "Failed to create account")
    } else {
      toast.success("Account created successfully!")
      navigate("/location-permission")
    }
  }

  return (
    <div className="min-h-screen bg-background p-6 flex flex-col justify-between">
      <div className="max-w-md w-full mx-auto my-auto">
        <div className="flex items-center mb-8">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate(-1)}
            className="hover:bg-accent/50"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold ml-4">Register</h1>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">Create Account</h2>
          <p className="text-muted-foreground text-sm px-4">
            Enter your details below to create your account and start ordering.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              type="text"
              placeholder="prashanth_ps"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isRegistering}
              className="h-12"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                +91
              </span>
              <Input
                id="phone"
                type="tel"
                placeholder="9345262822"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                disabled={isRegistering}
                className="h-12 pl-12 font-medium tracking-wide"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isRegistering}
                className="h-12 pr-12"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-12 w-12"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isRegistering}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <Button 
            type="submit" 
            variant="greens" 
            size="xl" 
            className="w-full mt-4" 
            disabled={isRegistering}
          >
            {isRegistering ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <div className="text-center mt-8">
          <p className="text-muted-foreground text-sm">
            Already have an account?
            <button
              onClick={() => navigate('/signin')}
              className="text-primary font-semibold ml-1 hover:underline"
              disabled={isRegistering}
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default CreateAccountScreen