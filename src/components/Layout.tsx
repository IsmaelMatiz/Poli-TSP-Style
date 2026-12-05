import { Outlet } from 'react-router'
import Header from './Header.tsx'
import Footer from './Footer.tsx'

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-main-bg text-verde">
      <Header />
      <main className="flex-1 px-4 py-6 sm:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default Layout
