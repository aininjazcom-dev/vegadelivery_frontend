import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAppStore } from "@/lib/store"
import vegaLogo from "@/assets/vega-logo.jpg"
import { Navbar } from "@/components/common/Navbar"

const SplashScreen = () => {
  const navigate = useNavigate()
  const setCurrentScreen = useAppStore(state => state.setCurrentScreen)

  useEffect(() => {
    setCurrentScreen('splash')
  }, [setCurrentScreen])

  const handleGetStarted = () => {
    navigate('/create-account')
  }

  return (
    <div className="min-h-screen bg-gradient-splash">
      <Navbar />
      <div className="flex flex-col items-center justify-center p-6 text-white min-h-[calc(100vh-80px)]">
        <div className="text-center mb-8">
          <div className="bg-white/20 rounded-full p-6 mb-6 inline-block">
            <img src={vegaLogo} alt="Vega Logo" className="w-24 h-24 rounded-full object-cover" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Vega Delivery</h1>
          <p className="text-white/90 text-lg">Fresh groceries delivered to your door</p>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">Let's find the Best & Healthy Grocery</h2>
          <p className="text-white/80 text-sm">
            Get your groceries in as little as one hour
          </p>
        </div>

        <Button
          onClick={handleGetStarted}
          variant="default"
          size="xl"
          className="w-full max-w-sm bg-white text-primary hover:bg-white/90 font-semibold"
        >
          Let's Get Started
        </Button>

        <p className="text-white/70 text-sm mt-4">
          Already have an account?
          <button
            onClick={() => navigate('/signin')}
            className="text-white font-semibold ml-1 underline"
          >
            Sign In
          </button>
        </p>
      </div>
    </div>
  )
}

export default SplashScreen