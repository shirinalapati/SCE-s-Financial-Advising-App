import './StockTable.css'

function StockTable({ rows, symbol, formatNumber }) {
  const getChangeClass = (value) => {
    if (value > 0) return 'positive'
    if (value < 0) return 'negative'
    return 'neutral'
  }

  const formatChange = (value) => {
    if (value === undefined || value === null) return '—'
    const prefix = value > 0 ? '+' : ''
    return `${prefix}$${Number(value).toFixed(2)}`
  }

  const formatChangePercent = (value) => {
    if (value === undefined || value === null) return '—'
    const prefix = value > 0 ? '+' : ''
    return `${prefix}${Number(value).toFixed(2)}%`
  }

  return (
    <div className="table-card">
      <div className="table-header">
        <h2>
          <span className="ticker-badge">{symbol}</span>
          Stock Data
        </h2>
        <span className="row-count">{rows.length} snapshot{rows.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="table-wrapper">
        <table className="stock-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Time</th>
              <th>Open</th>
              <th>High</th>
              <th>Low</th>
              <th>Current Price</th>
              <th>Prev. Close</th>
              <th>Change</th>
              <th>Change %</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className={index === rows.length - 1 ? 'latest-row' : ''}>
                <td className="row-num">{index + 1}</td>
                <td className="time-cell">{row.time}</td>
                <td>{formatNumber(row.open)}</td>
                <td className="high-cell">{formatNumber(row.high)}</td>
                <td className="low-cell">{formatNumber(row.low)}</td>
                <td className="current-cell"><strong>{formatNumber(row.current)}</strong></td>
                <td>{formatNumber(row.prevClose)}</td>
                <td className={getChangeClass(row.change)}>{formatChange(row.change)}</td>
                <td className={getChangeClass(row.changePercent)}>{formatChangePercent(row.changePercent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default StockTable
