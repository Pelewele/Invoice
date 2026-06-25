import express from 'express'
import sqlite3 from 'sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 5000

app.use(express.json())

// Initialize SQLite database connection
const sqlite = sqlite3.verbose()
const db = new sqlite.Database(path.join(__dirname, 'invoices.db'), (err) => {
  if (err) {
    console.error('Error opening database:', err.message)
  } else {
    console.log('Connected to local SQLite database: invoices.db')
    createTables()
  }
})

function createTables() {
  db.run(`
    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      invoiceNumber TEXT UNIQUE,
      date TEXT,
      customerName TEXT,
      vehicleName TEXT,
      vehicleRegistration TEXT,
      currency TEXT,
      discountRate REAL,
      subtotal REAL,
      discountAmount REAL,
      total REAL,
      savedAt TEXT,
      items TEXT
    )
  `, (err) => {
    if (err) {
      console.error('Error initializing tables:', err.message)
    } else {
      console.log('Database tables verified successfully.')
    }
  })
}

// REST API Endpoints

// 1. GET: Fetch all invoices sorted by saved date
app.get('/api/invoices', (req, res) => {
  db.all('SELECT * FROM invoices ORDER BY savedAt DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message })
    }
    
    // Parse the items column back to original JSON objects
    try {
      const parsedInvoices = rows.map(row => ({
        ...row,
        items: JSON.parse(row.items)
      }))
      res.json(parsedInvoices)
    } catch (parseErr) {
      res.status(500).json({ error: 'Failed to parse line items JSON' })
    }
  })
})

// 2. POST: Create a new invoice
app.post('/api/invoices', (req, res) => {
  const { 
    id, 
    invoiceNumber, 
    date, 
    customerName, 
    vehicleName, 
    vehicleRegistration, 
    currency, 
    discountRate, 
    subtotal, 
    discountAmount, 
    total, 
    savedAt, 
    items 
  } = req.body

  if (!customerName || !vehicleName) {
    return res.status(400).json({ error: 'Missing required customer or vehicle details' })
  }

  const query = `
    INSERT INTO invoices (
      id, invoiceNumber, date, customerName, vehicleName, 
      vehicleRegistration, currency, discountRate, subtotal, 
      discountAmount, total, savedAt, items
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `
  
  db.run(
    query, 
    [
      id, invoiceNumber, date, customerName, vehicleName, 
      vehicleRegistration || '', currency, discountRate, subtotal, 
      discountAmount, total, savedAt, JSON.stringify(items)
    ], 
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message })
      }
      res.json({ success: true, id: this.lastID })
    }
  )
})

// 3. PUT: Update an existing invoice
app.put('/api/invoices/:id', (req, res) => {
  const { id } = req.params
  const { 
    invoiceNumber, 
    date, 
    customerName, 
    vehicleName, 
    vehicleRegistration, 
    currency, 
    discountRate, 
    subtotal, 
    discountAmount, 
    total, 
    savedAt, 
    items 
  } = req.body

  const query = `
    UPDATE invoices SET 
      invoiceNumber = ?, 
      date = ?, 
      customerName = ?, 
      vehicleName = ?, 
      vehicleRegistration = ?, 
      currency = ?, 
      discountRate = ?, 
      subtotal = ?, 
      discountAmount = ?, 
      total = ?, 
      savedAt = ?, 
      items = ? 
    WHERE id = ?
  `

  db.run(
    query,
    [
      invoiceNumber, date, customerName, vehicleName, 
      vehicleRegistration || '', currency, discountRate, subtotal, 
      discountAmount, total, savedAt, JSON.stringify(items), 
      id
    ],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message })
      }
      res.json({ success: true, changes: this.changes })
    }
  )
})

// 4. DELETE: Delete an invoice by ID
app.delete('/api/invoices/:id', (req, res) => {
  const { id } = req.params
  db.run('DELETE FROM invoices WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message })
    }
    res.json({ success: true, deleted: this.changes })
  })
})

app.listen(PORT, () => {
  console.log(`Backend API Server running on port ${PORT}`)
})
