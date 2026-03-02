import { useState, useEffect, useRef } from 'react'
import StockTracker from './components/StockTracker'
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">📈</span>
            <div>
              <h1>Stock Exchange</h1>
              <p>SCE Financial Advising App</p>
            </div>
          </div>
        </div>
      </header>
      <main>
        <StockTracker />
      </main>
    </div>
  )
}

export default App
