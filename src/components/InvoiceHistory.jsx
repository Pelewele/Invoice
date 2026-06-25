import { useState, useEffect } from 'react'
import { Search, Edit, Trash2, Calendar, User, Car, FileText, ArrowLeft, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { formatDate, formatCurrency } from '../utils/invoiceUtils'

export default function InvoiceHistory() {
  const navigate = useNavigate()
  const [invoices, setInvoices] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [showDeleteModal, setShowDeleteModal] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  // Fetch all invoices from the database
  const fetchInvoices = async () => {
    try {
      const res = await fetch('/api/invoices')
      if (res.ok) {
        const data = await res.json()
        setInvoices(data)
      }
    } catch (err) {
      console.error('Failed to load invoices:', err)
    }
  }

  useEffect(() => {
    fetchInvoices()
  }, [])

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: 'DELETE'
      })
      
      if (res.ok) {
        setInvoices(prev => prev.filter(inv => inv.id !== id))
        setShowDeleteModal(null)
        showToast('Invoice deleted successfully!', 'success')
      } else {
        showToast('Failed to delete invoice from database.', 'error')
      }
    } catch (err) {
      showToast('Network error: server connection lost.', 'error')
    }
  }

  const handleEdit = (invoice) => {
    sessionStorage.setItem('editingInvoice', JSON.stringify(invoice))
    navigate('/')
  }

  // Filter invoices by search term
  const filteredInvoices = invoices.filter(invoice => {
    return (
      invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.vehicleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (invoice.vehicleRegistration && invoice.vehicleRegistration.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  })

  const sortedInvoices = [...filteredInvoices].sort((a, b) => 
    new Date(b.savedAt) - new Date(a.savedAt)
  )

  // Calculate currency-specific revenues
  const totalInvoices = invoices.length
  const revenueSums = invoices.reduce((acc, inv) => {
    const curr = inv.currency || 'GHC'
    acc[curr] = (acc[curr] || 0) + inv.total
    return acc
  }, { GHC: 0, USD: 0, EUR: 0 })

  return (
    <div className="animate-fade-in relative">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center space-x-3 px-5 py-3.5 rounded-xl shadow-2xl animate-toast-in border bg-navy-light/95 border-emerald-500/40 text-emerald-400`}>
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="font-medium text-sm tracking-wide text-white">{toast.message}</span>
        </div>
      )}

      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight mb-1">Invoice History</h1>
            <p className="text-gray-400">View, search, edit, and analyze your generated invoices</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center space-x-2 bg-navy-light/50 hover:bg-navy-light border border-gray-800 text-white font-semibold py-2.5 px-4.5 rounded-xl btn-premium transition-all"
          >
            <ArrowLeft size={16} />
            <span>Create Invoice</span>
          </button>
        </div>

        {/* Filters and Search Panel */}
        <div className="glass-panel rounded-xl p-5">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Search by customer name, vehicle model, registration number, or invoice number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-navy/60 border border-gray-800 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-brand/40 focus:bg-navy/85 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <div className="glass-panel rounded-xl p-5">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">Total Invoices</p>
          <div className="flex items-baseline space-x-3">
            <p className="text-3xl font-extrabold text-white">{totalInvoices}</p>
            <span className="text-xs text-gray-450 flex items-center gap-1">
              <TrendingUp size={12} className="text-brand" /> generated records
            </span>
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">Aggregate Revenue</p>
          <div className="space-y-1">
            <p className="text-xl font-extrabold text-green-400">
              {formatCurrency(revenueSums.GHC, 'GHC')}
            </p>
            {(revenueSums.USD > 0 || revenueSums.EUR > 0) && (
              <div className="flex gap-3 text-xs text-gray-450 pt-1 border-t border-gray-800/40">
                {revenueSums.USD > 0 && <span>USD: {formatCurrency(revenueSums.USD, 'USD')}</span>}
                {revenueSums.EUR > 0 && <span>EUR: {formatCurrency(revenueSums.EUR, 'EUR')}</span>}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Invoice List */}
      {sortedInvoices.length === 0 ? (
        <div className="glass-panel rounded-xl p-16 text-center">
          <FileText size={48} className="text-gray-600 mx-auto mb-4" />
          <p className="text-gray-300 text-lg font-semibold mb-1">No invoices found</p>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            {searchTerm 
              ? 'Try modifying your search query' 
              : 'Start by creating your first vehicle service invoice on the dashboard'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedInvoices.map((invoice, index) => (
            <div
              key={invoice.id}
              className="glass-panel rounded-xl p-6 hover:glass-panel-active hover:-translate-y-0.5 transition-all duration-300 animate-slide-in cursor-pointer"
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => handleEdit(invoice)}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3.5 mb-4">
                    <span className="bg-brand/10 text-brand px-3 py-1 rounded-lg text-xs font-bold tracking-wide border border-brand/20">
                      #{invoice.invoiceNumber}
                    </span>
                    <span className="text-gray-400 text-xs flex items-center font-medium">
                      <Calendar size={14} className="mr-1.5 text-gray-500" />
                      {formatDate(invoice.date)}
                    </span>
                  </div>
                  
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3 bg-navy/20 px-3.5 py-2.5 rounded-lg border border-gray-850/40">
                      <User size={16} className="text-gray-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Customer</p>
                        <p className="text-white font-bold text-sm truncate">{invoice.customerName}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 bg-navy/20 px-3.5 py-2.5 rounded-lg border border-gray-850/40">
                      <Car size={16} className="text-gray-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Vehicle</p>
                        <p className="text-white font-bold text-sm truncate">{invoice.vehicleName}</p>
                      </div>
                    </div>
                  </div>
                  
                  {invoice.vehicleRegistration && (
                    <p className="text-xs text-gray-400 font-mono mt-3 pl-3.5">
                      Registration: {invoice.vehicleRegistration}
                    </p>
                  )}
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 shrink-0 border-t border-gray-800/40 md:border-t-0 pt-4 md:pt-0">
                  <div className="text-left md:text-right">
                    <p className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Total Value</p>
                    <p className="text-2xl font-extrabold text-green-400">{formatCurrency(invoice.total, invoice.currency)}</p>
                  </div>
                  <div className="flex space-x-2" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => handleEdit(invoice)}
                      className="p-2.5 bg-brand/10 hover:bg-brand/20 text-brand rounded-xl border border-brand/20 transition-all btn-premium"
                      title="Edit Invoice"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => setShowDeleteModal(invoice.id)}
                      className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl border border-red-500/25 transition-all btn-premium"
                      title="Delete Invoice"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Items Preview */}
              <div className="mt-5 pt-4 border-t border-gray-800/40">
                <div className="flex flex-wrap gap-2">
                  {invoice.items.map((item, i) => (
                    <span key={i} className="bg-navy/50 px-2.5 py-1 rounded-lg text-xs text-gray-300 font-semibold border border-gray-850/60">
                      {item.quantity}x {item.description || 'Untitled Service'}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-navy-light/95 border border-gray-700/80 rounded-2xl p-6.5 max-w-sm w-full shadow-2xl animate-toast-in">
            <h3 className="text-lg font-extrabold text-white mb-2">Delete Invoice?</h3>
            <p className="text-gray-400 text-sm mb-6 leading-relaxed">Are you sure you want to delete this invoice? This action is permanent and cannot be undone.</p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteModal(null)}
                className="flex-1 bg-navy/60 hover:bg-navy border border-gray-800 text-white font-semibold py-3 px-4 rounded-xl transition-all btn-premium"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(showDeleteModal)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-red-600/20 transition-all btn-premium"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
