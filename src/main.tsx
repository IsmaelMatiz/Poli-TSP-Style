import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import './index.css'
import App from './App.tsx'
import Layout from './components/Layout.tsx'
import AuthProvider from './features/auth/AuthProvider.tsx'
import Login from './features/auth/Login.tsx'
import ProtectedRoute from './features/auth/ProtectedRoute.tsx'
import Register from './features/auth/Register.tsx'
import Cart from './features/cart/Cart.tsx'
import CartProvider from './features/cart/CartProvider.tsx'
import Product from './features/catalog/Product.tsx'
import MisPedidos from './features/orders/MisPedidos.tsx'
import Checkout from './features/checkout/Checkout.tsx'
import OrderConfirmation from './features/checkout/OrderConfirmation.tsx'
import Browser from './features/search/Browser.tsx'
import NotFoundPage from './NotFoundPage.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<App />} />
              <Route path="/producto/:id" element={<Product />} />
              <Route path="/buscar" element={<Browser />} />
              <Route path="/carrito" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
              <Route path="/mis-pedidos" element={<ProtectedRoute><MisPedidos /></ProtectedRoute>} />
              <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
              <Route path="/pedido/:id" element={<ProtectedRoute><OrderConfirmation /></ProtectedRoute>} />
              <Route path="/ingresar" element={<Login />} />
              <Route path="/registro" element={<Register />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  </StrictMode>
)
