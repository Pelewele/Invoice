import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { FileText, History, Plus } from 'lucide-react'
import InvoiceForm from './components/InvoiceForm'
import InvoiceHistory from './components/InvoiceHistory'
import logo from './logo.jpg'

function Navigation() {
  const location = useLocation()
  
  return (
    <nav className="bg-navy-light/60 backdrop-blur-md border-b border-gray-800/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center shadow-lg shadow-brand/20 group-hover:scale-105 transition-all duration-200">
              <img src={logo} alt="Autoride Zone Logo" className="w-full h-full object-cover" />
            </div>
            <span className="text-white font-bold text-xl tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              AUTORIDE ZONE
            </span>
          </div>
          
          <div className="flex space-x-2">
            <Link
              to="/"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg btn-premium transition-all duration-200 ${
                location.pathname === '/' 
                  ? 'bg-brand text-white shadow-lg shadow-brand/25' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Plus size={18} />
              <span className="hidden sm:inline font-medium">Create Invoice</span>
            </Link>
            <Link
              to="/history"
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg btn-premium transition-all duration-200 ${
                location.pathname === '/history' 
                  ? 'bg-brand text-white shadow-lg shadow-brand/25' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <History size={18} />
              <span className="hidden sm:inline font-medium">History</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

function App() {
  return (
    <Router basename="/Invoice">
      <div className="min-h-screen bg-mesh relative overflow-x-hidden">
        {/* Glow Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-brand/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-brand-light/5 blur-[120px] pointer-events-none" />
        
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
          <Routes>
            <Route path="/" element={<InvoiceForm />} />
            <Route path="/history" element={<InvoiceHistory />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
