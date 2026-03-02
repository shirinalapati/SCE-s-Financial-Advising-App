import { useState, useEffect, useRef, useCallback } from 'react'
import StockTable from './StockTable'
import './StockTracker.css'

const API_KEY = import.meta.env.VITE_FINNHUB_API_KEY

function StockTracker() {
  const [symbol, setSymbol] = useState('')
  const [minutes, setMinutes] = useState('1')
  const [seconds, setSeconds] = useState('0')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeSymbol, setActiveSymbol] = useState('')
  const [countdown, setCountdown] = useState(null)
  const [isTracking, setIsTracking] = useState(false)

  const intervalRef = useRef(null)
  const countdownRef = useRef(null)
  const countdownValueRef = useRef(null)

  const fetchStockData = useCallback(async (sym) => {
    if (!sym) return

    setLoading(true)
    setError('')

    try {
      const quoteRes = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${sym.toUpperCase()}&token=${API_KEY}`
      )

      if (!quoteRes.ok) throw new Error('Failed to fetch stock data')

      const quote = await quoteRes.json()

      if (quote.c === 0 && quote.o === 0) {
        setError(`No data found for symbol "${sym.toUpperCase()}". Please check the symbol and try again.`)
        setLoading(false)
        return
      }

      const now = new Date()
      const newRow = {
        id: Date.now(),
        time: now.toLocaleTimeString(),
        open: quote.o,
        high: quote.h,
        low: quote.l,
        current: quote.c,
        prevClose: quote.pc,
        change: quote.d,
        changePercent: quote.dp,
      }

      setRows(prev => [...prev, newRow])
    } catch (err) {
      setError('Error fetching stock data. Please check your API key and symbol.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  const startCountdown = useCallback((totalSeconds) => {
    if (countdownRef.current) clearInterval(countdownRef.current)
    countdownValueRef.current = totalSeconds
    setCountdown(totalSeconds)

    countdownRef.current = setInterval(() => {
      countdownValueRef.current -= 1
      setCountdown(countdownValueRef.current)
      if (countdownValueRef.current <= 0) {
        countdownValueRef.current = totalSeconds
        setCountdown(totalSeconds)
      }
    }, 1000)
  }, [])

  const stopTracking = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (countdownRef.current) clearInterval(countdownRef.current)
    intervalRef.current = null
    countdownRef.current = null
    setIsTracking(false)
    setCountdown(null)
    setActiveSymbol('')
  }, [])

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()

    const sym = symbol.trim()
    if (!sym) {
      setError('Please enter a stock symbol.')
      return
    }

    const mins = parseInt(minutes) || 0
    const secs = parseInt(seconds) || 0
    const totalSeconds = mins * 60 + secs

    if (totalSeconds < 1) {
      setError('Please set a refresh interval of at least 1 second.')
      return
    }

    stopTracking()
    setRows([])
    setActiveSymbol(sym.toUpperCase())
    setIsTracking(true)

    await fetchStockData(sym)

    startCountdown(totalSeconds)

    intervalRef.current = setInterval(() => {
      fetchStockData(sym)
    }, totalSeconds * 1000)
  }, [symbol, minutes, seconds, fetchStockData, startCountdown, stopTracking])

  const handleRefresh = useCallback(() => {
    if (activeSymbol) {
      fetchStockData(activeSymbol)
      if (intervalRef.current) {
        const mins = parseInt(minutes) || 0
        const secs = parseInt(seconds) || 0
        const totalSeconds = mins * 60 + secs
        startCountdown(totalSeconds)
      }
    }
  }, [activeSymbol, fetchStockData, minutes, seconds, startCountdown])

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  }, [])

  const formatNumber = (num) => {
    if (num === undefined || num === null) return '—'
    return `$${Number(num).toFixed(2)}`
  }

  return (
    <div className="stock-tracker">
      <div className="search-card">
        <h2>Track a Stock</h2>
        <form onSubmit={handleSubmit} className="search-form">
          <div className="form-group">
            <label htmlFor="symbol">Stock Symbol</label>
            <input
              id="symbol"
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              placeholder="e.g. AAPL, GOOGL, TSLA"
              maxLength={10}
              className="input-field symbol-input"
            />
          </div>

          <div className="timer-group">
            <div className="form-group">
              <label htmlFor="minutes">Minutes</label>
              <input
                id="minutes"
                type="number"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                min="0"
                max="60"
                className="input-field timer-input"
              />
            </div>
            <div className="timer-separator">:</div>
            <div className="form-group">
              <label htmlFor="seconds">Seconds</label>
              <input
                id="seconds"
                type="number"
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
                min="0"
                max="59"
                className="input-field timer-input"
              />
            </div>
          </div>

          <div className="button-group">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Fetching...' : 'Start Tracking'}
            </button>
            {isTracking && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleRefresh}
                  disabled={loading}
                >
                  ↻ Refresh Now
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={stopTracking}
                >
                  ■ Stop
                </button>
              </>
            )}
          </div>
        </form>

        {error && <div className="error-message">{error}</div>}
      </div>

      {isTracking && activeSymbol && (
        <div className="status-bar">
          <div className="status-left">
            <span className="tracking-dot" />
            <span>Tracking <strong>{activeSymbol}</strong></span>
          </div>
          {countdown !== null && (
            <div className="countdown">
              Next refresh in <span className="countdown-value">{countdown}s</span>
            </div>
          )}
        </div>
      )}

      {rows.length > 0 && (
        <StockTable rows={rows} symbol={activeSymbol} formatNumber={formatNumber} />
      )}
    </div>
  )
}

export default StockTracker
