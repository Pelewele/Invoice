# AUTORIDE ZONE - Invoice Generator

A modern, professional invoice generator website for AUTORIDE ZONE automotive business. Built with React, Tailwind CSS, and featuring PDF export capabilities.

## Features

- **Professional Invoice Creation**: Create beautiful invoices with customer details, vehicle information, and multiple line items
- **PDF Export**: Download invoices as high-quality PDF files using html2pdf.js
- **Print Support**: Print invoices directly from the browser
- **Invoice History**: Save and manage all your invoices locally
- **Search & Edit**: Search through saved invoices and edit existing ones
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Premium UI**: Clean, luxury automotive theme with dark navy (#0B1026) and brand blue (#2F8CFF) colors
- **Auto-calculations**: Automatic total calculations and invoice number generation
- **Local Storage**: All invoices are saved locally in your browser

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **html2pdf.js** - PDF generation
- **Lucide React** - Icons
- **date-fns** - Date formatting

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

## Usage

### Creating an Invoice

1. Navigate to the "Create Invoice" page
2. Fill in the customer details:
   - Customer Name (required)
   - Vehicle Name (required)
   - Vehicle Registration Number (optional)
3. Add invoice items:
   - Quantity
   - Description
   - Amount (GHC)
4. Click "Preview Invoice" to see the invoice preview
5. Click "Download PDF" to save as PDF or "Print" to print directly
6. Click "Save" to store the invoice in your history

### Managing Invoice History

1. Navigate to the "History" page
2. View all saved invoices with search functionality
3. Click the edit button to modify an existing invoice
4. Click the delete button to remove an invoice
5. View statistics: total invoices, revenue, monthly count, and average invoice value

## Invoice Design

The invoice includes:
- AUTORIDE ZONE branding and logo
- Auto-generated invoice number
- Current date
- Customer and vehicle information
- Itemized table with quantity, description, and amount
- Total calculation in Ghanaian Cedis (GHC)
- Professional footer with business contact details

## Customization

### Brand Colors

Edit `tailwind.config.js` to customize brand colors:
```javascript
colors: {
  navy: {
    DEFAULT: '#0B1026',  // Dark navy
    light: '#1a2040',
  },
  brand: {
    DEFAULT: '#2F8CFF',  // Brand blue
    dark: '#1a6fd4',
    light: '#5aa9ff',
  }
}
```

### Business Details

Update business information in `src/components/InvoicePreview.jsx`:
- Business name
- Address
- Phone number

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## License

This project is proprietary to AUTORIDE ZONE.

## Support

For support, contact AUTORIDE ZONE at:
- Phone: 0544070866
- Location: MATAHEKO, FLAMINGO
