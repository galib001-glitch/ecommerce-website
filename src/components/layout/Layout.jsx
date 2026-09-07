import { Outlet } from 'react-router-dom'
import AnnouncementBar from './AnnouncementBar'
import TopBar from './TopBar'
import Header from './Header'
import CategoryNav from './CategoryNav'
import Footer from './Footer'

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <AnnouncementBar />
      <TopBar />
      <Header />
      <CategoryNav />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
