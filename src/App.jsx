import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import { RequireAdmin, RequireAuth, RequireStaff } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ProjectCartProvider } from './context/ProjectCartContext'
import { SettingsProvider } from './context/SettingsContext'
import Account from './pages/Account'
import AdminBanners from './pages/admin/AdminBanners'
import AdminCategories from './pages/admin/AdminCategories'
import AdminCustomOrders from './pages/admin/AdminCustomOrders'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminFinance from './pages/admin/AdminFinance'
import AdminLayout from './pages/admin/AdminLayout'
import AdminOrders from './pages/admin/AdminOrders'
import AdminProductForm from './pages/admin/AdminProductForm'
import AdminProducts from './pages/admin/AdminProducts'
import AdminProjects from './pages/admin/AdminProjects'
import AdminRestock from './pages/admin/AdminRestock'
import AdminSection from './pages/admin/AdminSection'
import AdminSettings from './pages/admin/AdminSettings'
import AdminUsers from './pages/admin/AdminUsers'
import AdminWorkshops from './pages/admin/AdminWorkshops'
import BookWorkshop from './pages/BookWorkshop'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import CustomOrder from './pages/CustomOrder'
import CustomOrderConfirmation from './pages/CustomOrderConfirmation'
import ForgotPassword from './pages/ForgotPassword'
import Home from './pages/Home'
import Login from './pages/Login'
import MakeProject from './pages/MakeProject'
import OrderConfirmation from './pages/OrderConfirmation'
import ProductDetail from './pages/ProductDetail'
import Products from './pages/Products'
import ProjectConfirmation from './pages/ProjectConfirmation'
import Register from './pages/Register'
import WorkshopConfirmation from './pages/WorkshopConfirmation'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <CartProvider>
            <ProjectCartProvider>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route
                    path="/order-confirmation/:id"
                    element={<OrderConfirmation />}
                  />
                  <Route path="/make-project" element={<MakeProject />} />
                  <Route
                    path="/project-confirmation/:id"
                    element={<ProjectConfirmation />}
                  />
                  <Route path="/custom-order" element={<CustomOrder />} />
                  <Route
                    path="/custom-order-confirmation/:id"
                    element={<CustomOrderConfirmation />}
                  />
                  <Route path="/book-workshop" element={<BookWorkshop />} />
                  <Route
                    path="/workshop-confirmation/:id"
                    element={<WorkshopConfirmation />}
                  />
                  <Route path="/login" element={<Login />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/register" element={<Register />} />
                  <Route
                    path="/account"
                    element={
                      <RequireAuth>
                        <Account />
                      </RequireAuth>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <RequireStaff>
                        <AdminLayout />
                      </RequireStaff>
                    }
                  >
                    <Route index element={<AdminDashboard />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="products/:id" element={<AdminProductForm />} />
                    <Route path="section" element={<AdminSection />} />
                    <Route path="restock" element={<AdminRestock />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="projects" element={<AdminProjects />} />
                    <Route path="custom-orders" element={<AdminCustomOrders />} />
                    <Route path="workshops" element={<AdminWorkshops />} />
                    <Route path="finance" element={<AdminFinance />} />
                    <Route
                      path="banners"
                      element={
                        <RequireAdmin>
                          <AdminBanners />
                        </RequireAdmin>
                      }
                    />
                    <Route
                      path="settings"
                      element={
                        <RequireAdmin>
                          <AdminSettings />
                        </RequireAdmin>
                      }
                    />
                    <Route
                      path="team"
                      element={
                        <RequireAdmin>
                          <AdminUsers />
                        </RequireAdmin>
                      }
                    />
                  </Route>
                </Route>
              </Routes>
            </ProjectCartProvider>
          </CartProvider>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
