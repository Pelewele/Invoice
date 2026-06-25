import { useState, useEffect } from 'react'
import { Plus, Trash2, RefreshCw, Save, Coins } from 'lucide-react'
import InvoicePreview from './InvoicePreview'
import { generateInvoiceNumber, formatCurrency } from '../utils/invoiceUtils'

export default function InvoiceForm() {
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: generateInvoiceNumber(),
    date: new Date().toISOString().split('T')[0],
    customerName: '',
    vehicleName: '',
    vehicleRegistration: '',
    currency: 'GHC',
    discountRate: 0,
    items: [
      { id: 1, quantity: 0, description: '', amount: 0 }
    ]
  })

  const [savedInvoices, setSavedInvoices] = useState([])
  const [showPreview, setShowPreview] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  // Fetch recent invoices from the backend
  const fetchRecentInvoices = async () => {
    try {
      const res = await fetch('/api/invoices')
      if (res.ok) {
        const data = await res.json()
        setSavedInvoices(data)
      }
    } catch (err) {
      console.error('Failed to load recent invoices:', err)
    }
  }

  useEffect(() => {
    fetchRecentInvoices()
  }, [])

  // Load invoice from sessionStorage if editing from history
  useEffect(() => {
    const editingInvoice = sessionStorage.getItem('editingInvoice')
    if (editingInvoice) {
      const invoice = JSON.parse(editingInvoice)
      setInvoiceData({
        invoiceNumber: invoice.invoiceNumber,
        date: invoice.date,
        customerName: invoice.customerName,
        vehicleName: invoice.vehicleName,
        vehicleRegistration: invoice.vehicleRegistration || '',
        currency: invoice.currency || 'GHC',
        discountRate: invoice.discountRate !== undefined ? invoice.discountRate : 0,
        items: invoice.items
      })
      setEditingId(invoice.id)
      sessionStorage.removeItem('editingInvoice')
      showToast('Loaded invoice for editing', 'success')
    }
  }, [])

  const handleInputChange = (field, value) => {
    setInvoiceData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleItemChange = (id, field, value) => {
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    }))
  }

  const addItem = () => {
    const newId = Math.max(...invoiceData.items.map(i => i.id), 0) + 1
    setInvoiceData(prev => ({
      ...prev,
      items: [...prev.items, { id: newId, quantity: '', description: '', amount: '' }]
    }))
  }

  const removeItem = (id) => {
    if (invoiceData.items.length > 1) {
      setInvoiceData(prev => ({
        ...prev,
        items: prev.items.filter(item => item.id !== id)
      }))
    }
  }

  const calculateSubtotal = () => {
    return invoiceData.items.reduce((sum, item) => sum + (item.quantity * item.amount), 0)
  }

  const calculateDiscountAmount = () => {
    return calculateSubtotal() * (invoiceData.discountRate / 100)
  }

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscountAmount()
  }

  const handleSave = async () => {
    if (!invoiceData.customerName || !invoiceData.vehicleName) {
      showToast('Please fill in customer name and vehicle name', 'error')
      return
    }

    const subtotal = calculateSubtotal()
    const discountAmount = calculateDiscountAmount()
    const total = calculateTotal()

    const invoiceToSave = {
      ...invoiceData,
      id: editingId || String(Date.now()),
      subtotal,
      discountAmount,
      total,
      savedAt: new Date().toISOString()
    }

    try {
      let response
      if (editingId) {
        response = await fetch(`/api/invoices/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invoiceToSave)
        })
      } else {
        response = await fetch('/api/invoices', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invoiceToSave)
        })
      }

      if (response.ok) {
        showToast(editingId ? 'Invoice updated successfully!' : 'Invoice saved successfully!', 'success')
        resetForm()
        fetchRecentInvoices()
      } else {
        showToast('Failed to save invoice to server.', 'error')
      }
    } catch (err) {
      showToast('Network error: check backend server connection.', 'error')
    }
  }

  const resetForm = () => {
    setInvoiceData({
      invoiceNumber: generateInvoiceNumber(),
      date: new Date().toISOString().split('T')[0],
      customerName: '',
      vehicleName: '',
      vehicleRegistration: '',
      currency: 'GHC',
      discountRate: 0,
      items: [
        { id: 1, quantity: 0, description: '', amount: 0 }
      ]
    })
    setEditingId(null)
  }

  const loadInvoice = (invoice) => {
    setInvoiceData({
      invoiceNumber: invoice.invoiceNumber,
      date: invoice.date,
      customerName: invoice.customerName,
      vehicleName: invoice.vehicleName,
      vehicleRegistration: invoice.vehicleRegistration || '',
      currency: invoice.currency || 'GHC',
      discountRate: invoice.discountRate !== undefined ? invoice.discountRate : 0,
      items: invoice.items
    })
    setEditingId(invoice.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast('Loaded selected invoice', 'success')
  }

  return (
    <div className="animate-fade-in relative">
      {/* Custom Toast Portal Alert */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 flex items-center space-x-3 px-5 py-3.5 rounded-xl shadow-2xl animate-toast-in border ${
          toast.type === 'success' 
            ? 'bg-navy-light/95 border-emerald-500/40 text-emerald-400 shadow-emerald-500/10' 
            : 'bg-navy-light/95 border-red-500/40 text-red-400 shadow-red-500/10'
        }`}>
          <div className={`w-2 h-2 rounded-full ${toast.type === 'success' ? 'bg-emerald-400' : 'bg-red-400'}`} />
          <span className="font-medium text-sm tracking-wide text-white">{toast.message}</span>
        </div>
      )}

      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-1">
            {editingId ? 'Edit Invoice' : 'Create Invoice'}
          </h1>
          <p className="text-gray-400">Generate premium, professional invoices for AUTORIDE ZONE customers</p>
        </div>
        {editingId && (
          <span className="bg-brand/10 text-brand border border-brand/20 px-3.5 py-1.5 rounded-lg text-sm font-semibold tracking-wide">
            Editing: #{invoiceData.invoiceNumber}
          </span>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="space-y-6">
          {/* Customer Details */}
          <div className="glass-panel rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-5 flex items-center">
              <span className="w-8 h-8 bg-brand/10 border border-brand/20 text-brand rounded-lg flex items-center justify-center mr-3 text-sm font-bold">1</span>
              Customer & Settings
            </h2>
            
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Customer Name *</label>
                  <input
                    type="text"
                    value={invoiceData.customerName}
                    onChange={(e) => handleInputChange('customerName', e.target.value)}
                    className="input-premium"
                    placeholder="Enter customer name"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Invoice Date</label>
                  <input
                    type="date"
                    value={invoiceData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    className="input-premium"
                  />
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Vehicle Name *</label>
                  <input
                    type="text"
                    value={invoiceData.vehicleName}
                    onChange={(e) => handleInputChange('vehicleName', e.target.value)}
                    className="input-premium"
                    placeholder="Enter vehicle model"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Vehicle Registration</label>
                  <input
                    type="text"
                    value={invoiceData.vehicleRegistration}
                    onChange={(e) => handleInputChange('vehicleRegistration', e.target.value)}
                    className="input-premium"
                    placeholder="e.g. GR-589-22"
                  />
                </div>
              </div>

              {/* Advanced Invoice Fields */}
              <div className="pt-2 grid md:grid-cols-2 gap-4 border-t border-gray-800/60 mt-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Coins size={12} className="text-gray-500" /> Currency
                  </label>
                  <select
                    value={invoiceData.currency}
                    onChange={(e) => handleInputChange('currency', e.target.value)}
                    className="input-premium py-[11px]"
                  >
                    <option value="GHC">₵ GHC</option>
                    <option value="USD">$ USD</option>
                    <option value="EUR">€ EUR</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Items */}
          <div className="glass-panel rounded-xl p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-white flex items-center">
                <span className="w-8 h-8 bg-brand/10 border border-brand/20 text-brand rounded-lg flex items-center justify-center mr-3 text-sm font-bold">2</span>
                Invoice Items
              </h2>
              {/* Discount Percentage block */}
              <div className="flex items-center space-x-2 bg-navy/60 px-3 py-1.5 rounded-lg border border-gray-800">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Discount (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={invoiceData.discountRate}
                  onChange={(e) => handleInputChange('discountRate', parseFloat(e.target.value) || 0)}
                  className="w-14 bg-transparent text-right font-bold text-white text-sm focus:outline-none"
                  placeholder="0"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              {invoiceData.items.map((item, index) => (
                <div key={item.id} className="grid grid-cols-12 gap-3 items-center animate-slide-in" style={{ animationDelay: `${index * 0.05}s` }}>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">QTY</label>
                    <input
                      type="number"
                      min="0"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value ? parseInt(e.target.value) : '')}
                      className="w-full bg-navy/55 border border-gray-850 rounded-lg px-3 py-2 text-white font-medium focus:ring-2 focus:ring-brand/40 focus:outline-none transition-all"
                    />
                  </div>
                  
                  <div className="col-span-6">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Description</label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                      className="w-full bg-navy/55 border border-gray-850 rounded-lg px-3 py-2 text-white placeholder-gray-650 focus:ring-2 focus:ring-brand/40 focus:outline-none transition-all"
                      placeholder="Line item description"
                    />
                  </div>
                  
                  <div className="col-span-3">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Amount</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.amount}
                      onChange={(e) => handleItemChange(item.id, 'amount', e.target.value ? parseFloat(e.target.value) : '')}
                      className="w-full bg-navy/55 border border-gray-850 rounded-lg px-3 py-2 text-white text-right focus:ring-2 focus:ring-brand/40 focus:outline-none transition-all"
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div className="col-span-1 pt-4 text-center">
                    {invoiceData.items.length > 1 && (
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              
              <button
                onClick={addItem}
                className="w-full mt-4 py-3 border-2 border-dashed border-gray-800/80 rounded-xl text-gray-400 hover:border-brand/40 hover:text-brand bg-navy/20 hover:bg-brand/5 btn-premium flex items-center justify-center space-x-2"
              >
                <Plus size={18} />
                <span className="font-semibold text-sm">Add New Item</span>
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className={`flex-1 min-w-[140px] font-semibold py-3.5 px-6 rounded-xl btn-premium flex items-center justify-center space-x-2 border transition-all ${
                showPreview 
                  ? 'bg-navy border-gray-700 text-white hover:bg-navy-light' 
                  : 'bg-brand border-brand text-white shadow-lg shadow-brand/20 hover:bg-brand-dark'
              }`}
            >
              <span>{showPreview ? 'Edit Details' : 'Preview Document'}</span>
            </button>
            
            <button
              onClick={handleSave}
              className="flex-1 min-w-[140px] bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-6 rounded-xl btn-premium shadow-lg shadow-emerald-600/15 flex items-center justify-center space-x-2"
            >
              <Save size={18} />
              <span>{editingId ? 'Update Invoice' : 'Save Invoice'}</span>
            </button>
            
            <button
              onClick={resetForm}
              className="px-5 bg-navy-light/40 border border-gray-800 text-gray-300 hover:text-white hover:bg-navy-light/80 font-semibold py-3.5 rounded-xl btn-premium flex items-center justify-center"
              title="Reset Form"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* Preview Section */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <InvoicePreview 
            invoiceData={invoiceData}
            subtotal={calculateSubtotal()}
            discountAmount={calculateDiscountAmount()}
            total={calculateTotal()}
            showPreview={showPreview}
          />
        </div>
      </div>

      {/* Saved Invoices Quick Access */}
      {savedInvoices.length > 0 && (
        <div className="mt-12 glass-panel rounded-xl p-6">
          <h2 className="text-lg font-bold text-white mb-5">Recent Invoices</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedInvoices.slice(-6).reverse().map(invoice => (
              <div
                key={invoice.id}
                className="bg-navy/40 rounded-xl p-4.5 border border-gray-850 hover:border-brand/40 hover:bg-navy/70 transition-all duration-300 cursor-pointer shadow-md"
                onClick={() => loadInvoice(invoice)}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-brand font-bold text-xs tracking-wider">#{invoice.invoiceNumber}</span>
                </div>
                <p className="text-white font-bold truncate mb-1">{invoice.customerName}</p>
                <p className="text-gray-400 text-xs truncate mb-2">{invoice.vehicleName}</p>
                <div className="flex justify-between items-center pt-2.5 border-t border-gray-800/40">
                  <span className="text-gray-500 text-[10px]">{invoice.date}</span>
                  <p className="text-emerald-400 font-extrabold text-sm">
                    {formatCurrency(invoice.total, invoice.currency)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
