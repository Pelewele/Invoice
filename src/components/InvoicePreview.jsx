import { useRef } from 'react'
import { Download, Printer } from 'lucide-react'
import html2pdf from 'html2pdf.js'
import { formatDate, formatCurrency } from '../utils/invoiceUtils'
import logo from '../logo.jpg'

export default function InvoicePreview({ invoiceData, subtotal, discountAmount, total, showPreview }) {
  const invoiceRef = useRef(null)

  const handleDownloadPDF = () => {
    const element = invoiceRef.current
    const opt = {
      margin: 0,
      filename: `Invoice-${invoiceData.invoiceNumber}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2,
        useCORS: true,
        letterRendering: true
      },
      pagebreak: { mode: ['avoid'] },
    }

    html2pdf().set(opt).from(element).save()
  }

  const handlePrint = () => {
    const content = invoiceRef.current.innerHTML
    const printWindow = window.open('', '', 'width=800,height=600')
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <base href="${window.location.origin}/">
        <title>Invoice ${invoiceData.invoiceNumber}</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Inter', sans-serif;
            background: white;
            color: #111827;
          }
          .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px 60px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          th, td {
            padding: 14px 10px;
            text-align: left;
            border-bottom: 1px solid #e5e7eb;
          }
          th {
            font-weight: 400;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.2em;
            color: #9ca3af;
          }
          td {
            font-weight: 300;
            color: #374151;
            font-size: 14px;
          }
          .text-right {
            text-align: right;
          }
          .text-center {
            text-align: center;
          }
          .font-light {
            font-weight: 300;
          }
          .font-bold {
            font-weight: 700;
          }
          .font-semibold {
            font-weight: 600;
          }
          .text-gray-400 {
            color: #9ca3af;
          }
          .text-gray-500 {
            color: #6b7280;
          }
          .text-gray-650 {
            color: #4b5563;
          }
          .text-gray-700 {
            color: #374151;
          }
          .text-gray-900 {
            color: #111827;
          }
          .text-brand {
            color: #2F8CFF;
          }
          .bg-brand {
            background: #2F8CFF;
          }
          .text-white {
            color: white;
          }
          .mb-2 {
            margin-bottom: 8px;
          }
          .mb-3 {
            margin-bottom: 12px;
          }
          .mb-4 {
            margin-bottom: 16px;
          }
          .mb-8 {
            margin-bottom: 32px;
          }
          .mb-10 {
            margin-bottom: 40px;
          }
          .mb-12 {
            margin-bottom: 48px;
          }
          .mt-1 {
            margin-top: 4px;
          }
          .mt-2 {
            margin-top: 8px;
          }
          .mt-4 {
            margin-top: 16px;
          }
          .py-3 {
            padding-top: 12px;
            padding-bottom: 12px;
          }
          .py-4 {
            padding-top: 16px;
            padding-bottom: 16px;
          }
          .text-xs {
            font-size: 11px;
          }
          .text-sm {
            font-size: 13px;
          }
          .text-base {
            font-size: 15px;
          }
          .text-lg {
            font-size: 17px;
          }
          .text-2xl {
            font-size: 22px;
          }
          .text-3xl {
            font-size: 28px;
          }
          .text-5xl {
            font-size: 42px;
          }
          .uppercase {
            text-transform: uppercase;
          }
          .tracking-wide {
            letter-spacing: 0.025em;
          }
          .tracking-wider {
            letter-spacing: 0.05em;
          }
          .tracking-0-3em {
            letter-spacing: 0.3em;
          }
          .w-12 {
            width: 48px;
          }
          .h-12 {
            height: 48px;
          }
          .w-72 {
            width: 288px;
          }
          .h-px {
            height: 1px;
          }
          .flex {
            display: flex;
          }
          .flex-col {
            flex-direction: column;
          }
          .items-center {
            align-items: center;
          }
          .justify-between {
            justify-content: space-between;
          }
          .border-t {
            border-top: 1px solid #e5e7eb;
          }
          .border-t-2-dark {
            border-top: 2px solid #111827;
          }
          .mx-auto {
            margin-left: auto;
            margin-right: auto;
          }
          @media print {
            @page {
              size: A4;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
            }
            .invoice-container {
              padding: 40px 60px;
            }
          }
        </style>
      </head>
      <body>
        ${content}
      </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  if (!showPreview) {
    return (
      <div className="bg-navy-light/45 backdrop-blur-xl rounded-xl p-8 border border-gray-800/80 flex items-center justify-center min-h-[450px] shadow-2xl">
        <div className="text-center">
          <div className="w-16 h-16 bg-navy rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-800 shadow-inner">
            <Printer size={28} className="text-gray-500" />
          </div>
          <p className="text-gray-400 max-w-xs text-sm">Fill in the invoice details and click "Preview Document" to display the worksheet preview</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex gap-3 no-print">
        <button
          onClick={handleDownloadPDF}
          className="flex-1 bg-brand hover:bg-brand-dark text-white font-semibold py-3.5 px-6 rounded-xl btn-premium transition-all flex items-center justify-center space-x-2 shadow-lg shadow-brand/20"
        >
          <Download size={18} />
          <span>Download PDF</span>
        </button>
        
        <button
          onClick={handlePrint}
          className="flex-1 bg-navy-light/50 hover:bg-navy-light border border-gray-800 text-white font-semibold py-3.5 px-6 rounded-xl btn-premium transition-all flex items-center justify-center space-x-2"
        >
          <Printer size={18} />
          <span>Print Document</span>
        </button>
      </div>

      <div 
        ref={invoiceRef}
        className="bg-white shadow-2xl text-gray-900 border border-gray-200 overflow-hidden"
        data-printable="true"
        style={{ aspectRatio: '210/297' }}
      >
        <div className="invoice-container p-12 md:p-16 max-w-[800px] mx-auto" style={{ pageBreakInside: 'avoid' }}>
          {/* Header - Logo and status */}
          <div className="flex justify-between items-start mb-12">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center shadow-md shadow-brand/10">
                <img src={logo} alt="Autoride Zone Logo" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 tracking-wide">AUTORIDE ZONE</h1>
                <p className="text-[10px] text-gray-400 tracking-widest uppercase">Premium Garage & Detailing</p>
              </div>
            </div>
          </div>

          {/* Invoice Title */}
          <div className="text-center mb-10">
            <h2 className="text-4xl font-light text-gray-900 tracking-[0.25em] mb-2 uppercase">INVOICE</h2>
            <p className="text-xs text-gray-400 mt-2.5 tracking-wider font-semibold">{invoiceData.invoiceNumber}</p>
          </div>

          {/* Customer Section */}
          <div className="grid grid-cols-2 gap-12 mb-10">
            <div>
              <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em] mb-2 font-semibold">DATE</p>
              <p className="text-sm text-gray-900 font-light">{formatDate(invoiceData.date)}</p>
            </div>
            
            <div className="text-right">
              <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em] mb-2 font-semibold">INVOICE TO</p>
              <p className="text-sm text-gray-900 font-semibold">{invoiceData.customerName || 'N/A'}</p>
              <p className="text-sm text-gray-900 font-semibold mt-1">{invoiceData.vehicleName || 'N/A'}</p>
              {invoiceData.vehicleRegistration && (
                <p className="text-sm text-gray-900 font-semibold mt-1">{invoiceData.vehicleRegistration}</p>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-10">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="pb-3 text-left text-[10px] text-gray-400 uppercase tracking-[0.2em] font-semibold w-16">QTY</th>
                  <th className="pb-3 text-left text-[10px] text-gray-400 uppercase tracking-[0.2em] font-semibold">Description</th>
                  <th className="pb-3 text-right text-[10px] text-gray-400 uppercase tracking-[0.2em] font-semibold w-32">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoiceData.items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-250">
                    <td className="py-3.5 text-gray-900 font-light">{item.quantity}</td>
                    <td className="py-3.5 text-gray-700 font-light">{item.description || 'Untitled Service'}</td>
                    <td className="py-3.5 text-right text-gray-900 font-medium">
                      {formatCurrency(item.amount, invoiceData.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Detailed Financial Breakdown */}
          <div className="flex justify-end mb-12">
            <div className="w-72">
              <div className="space-y-2 pb-3.5">
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span><u>Subtotal</u></span>
                  <span className="font-medium text-gray-900"><u>{formatCurrency(subtotal, invoiceData.currency)}</u></span>
                </div>
                {invoiceData.discountRate > 0 && (
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>Discount ({invoiceData.discountRate}%)</span>
                    <span className="text-red-500 font-medium">-{formatCurrency(discountAmount, invoiceData.currency)}</span>
                  </div>
                )}
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-xs text-gray-900 font-bold uppercase tracking-wider"><u>TOTAL DUE</u></span>
                <span className="text-2xl font-bold text-gray-900"><u>{formatCurrency(total, invoiceData.currency)}</u></span>
              </div>
            </div>
          </div>

          {/* Thank You Message */}
          <div className="text-center mb-10">
            <p className="text-gray-500 font-light text-base tracking-wide">Thank you</p>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 text-center" style={{ paddingTop: '32px', marginTop: '48px' }}>
            <p className="text-gray-400 text-[9px] tracking-wider uppercase font-medium">
              AUTORIDE ZONE | MATAHEKO, FLAMINGO | PHONE: 0544070866
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
