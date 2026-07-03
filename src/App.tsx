import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import SplashScreen from "./components/screens/SplashScreen";
import CreateAccountScreen from "./components/screens/CreateAccountScreen";
import SignInScreen from "./components/screens/SignInScreen";
import UserSignupScreen from "./components/screens/UserSignupScreen";
import UserLoginScreen from "./components/screens/UserLoginScreen";
import AdminLoginScreen from "./components/screens/AdminLoginScreen";
import AdminDashboard from "./components/admin/AdminDashboard";
import LocationPermissionScreen from "./components/screens/LocationPermissionScreen";
import HomeScreen from "./components/screens/HomeScreen";
import SearchScreen from "./components/screens/SearchScreen";
import CategoriesScreen from "./components/screens/CategoriesScreen";
import BestDealsScreen from "./components/screens/BestDealsScreen";
import ProductDetailScreen from "./components/screens/ProductDetailScreen";
import CartScreen from "./components/screens/CartScreen";
import PaymentScreen from "./components/screens/PaymentScreen";
import ReceiptScreen from "./components/screens/ReceiptScreen";
import TrackingScreen from "./components/screens/TrackingScreen";
import FavoritesScreen from "./components/screens/FavoritesScreen";
import OrdersScreen from "./components/screens/OrdersScreen";
import ProfileScreen from "./components/screens/ProfileScreen";
import EditProfileScreen from "./components/screens/EditProfileScreen";
import RestaurantsScreen from "./components/screens/RestaurantsScreen";
import RestaurantDetailScreen from "./components/screens/RestaurantDetailScreen";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/create-account" element={<CreateAccountScreen />} />
            <Route path="/signin" element={<SignInScreen />} />
            <Route path="/signup" element={<UserSignupScreen />} />
            <Route path="/user-login" element={<UserLoginScreen />} />
            <Route path="/admin-login" element={<AdminLoginScreen />} />
            <Route path="/admin/dashboard" element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/location-permission" element={
              <ProtectedRoute>
                <LocationPermissionScreen />
              </ProtectedRoute>
            } />
            <Route path="/home" element={
              <ProtectedRoute>
                <HomeScreen />
              </ProtectedRoute>
            } />
            <Route path="/categories" element={
              <ProtectedRoute>
                <CategoriesScreen />
              </ProtectedRoute>
            } />
            <Route path="/category/:categoryId" element={
              <ProtectedRoute>
                <CategoriesScreen />
              </ProtectedRoute>
            } />
            <Route path="/best-deals" element={
              <ProtectedRoute>
                <BestDealsScreen />
              </ProtectedRoute>
            } />
            <Route path="/product/:id" element={
              <ProtectedRoute>
                <ProductDetailScreen />
              </ProtectedRoute>
            } />
            <Route path="/cart" element={
              <ProtectedRoute>
                <CartScreen />
              </ProtectedRoute>
            } />
            <Route path="/payment" element={
              <ProtectedRoute>
                <PaymentScreen />
              </ProtectedRoute>
            } />
            <Route path="/receipt" element={
              <ProtectedRoute>
                <ReceiptScreen />
              </ProtectedRoute>
            } />
            <Route path="/tracking" element={
              <ProtectedRoute>
                <TrackingScreen />
              </ProtectedRoute>
            } />
            <Route path="/orders" element={
              <ProtectedRoute>
                <OrdersScreen />
              </ProtectedRoute>
            } />
            <Route path="/favorites" element={
              <ProtectedRoute>
                <FavoritesScreen />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfileScreen />
              </ProtectedRoute>
            } />
            <Route path="/edit-profile" element={
              <ProtectedRoute>
                <EditProfileScreen />
              </ProtectedRoute>
            } />
            <Route path="/restaurants" element={
              <ProtectedRoute>
                <RestaurantsScreen />
              </ProtectedRoute>
            } />
            <Route path="/search" element={
              <ProtectedRoute>
                <SearchScreen />
              </ProtectedRoute>
            } />
            <Route path="/restaurant/:id" element={
              <ProtectedRoute>
                <RestaurantDetailScreen />
              </ProtectedRoute>
            } />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
