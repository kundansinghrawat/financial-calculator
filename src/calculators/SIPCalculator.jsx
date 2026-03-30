import { useState, useMemo } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { fmt } from '../utils/format'

export default function SIPCalculator() {
  const [monthly,  setMonthly]  = useState(10000)
  const [rate,     setRate]     = useState(12)
  const [years,    setYears]    = useState(10)
  const [lumpsum,  setLumpsum]  = useState(0)

  const { maturity, invested, returns, chartData } = useMemo(() => {
    const r = rate / 100 / 12
    const n = years * 12

    // SIP future value
    const sipFV = r === 0
      ? monthly * n
      : monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r)

    // Lumpsum future value
    const lumpsumFV = lumpsum * Math.pow(1 + rate / 100, years)

    const maturity  = sipFV + lumpsumFV
    const invested  = monthly * n + lumpsum
    const returns   = maturity - invested

    // Build year-by-year
    const chartData = []
    for (let y = 1; y <= years; y++) {
      const months = y * 12
      const sip = r === 0
        ? monthly * months
        : monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r)
      const ls = lumpsum * Math.pow(1 + rate / 100, y)
      const total = sip + ls
      chartData.push({
        year:     `Y${y}`,
        Invested: Math.round(monthly * months + lumpsum),
        Returns:  Math.round(total - (monthly * months + lumpsum)),
      })
    }

    return { maturity, invested, returns, chartData }
  }, [monthly, rate, years, lumpsum])

  return (
    <div className="calc-grid">
      <div className="card">
        <h2>SIP / Investment Calculator</h2>

        <div className="field">
          <label>Monthly SIP Amount (₹)</label>
          <input type="number" value={monthly} onChange={e => setMonthly(+e.target.value)} min={100} />
          <div className="slider-row" style={{ marginTop: '0.5rem' }}>
            <input type="range" min={500} max={500000} step={500}
              value={monthly} onChange={e => setMonthly(+e.target.value)} />
            <span>{fmt(monthly)}</span>
          </div>
        </div>

        <div className="field">
          <label>Lumpsum Investment (₹)</label>
          <input type="number" value={lumpsum} onChange={e => setLumpsum(+e.target.value)} min={0} />
          <div className="slider-row" style={{ marginTop: '0.5rem' }}>
            <input type="range" min={0} max={5000000} step={10000}
              value={lumpsum} onChange={e => setLumpsum(+e.target.value)} />
            <span>{fmt(lumpsum)}</span>
          </div>
        </div>

        <div className="field">
          <label>Expected Annual Return (%)</label>
          <div className="slider-row">
            <input type="range" min={1} max={40} step={0.5}
              value={rate} onChange={e => setRate(+e.target.value)} />
            <span>{rate}%</span>
          </div>
        </div>

        <div className="field">
          <label>Investment Period (Years)</label>
          <div className="slider-row">
            <input type="range" min={1} max={40} step={1}
              value={years} onChange={e => setYears(+e.target.value)} />
            <span>{years} yr</span>
          </div>
        </div>

        <div className="stats">
          <div className="stat">
            <div className="label">Total Invested</div>
            <div className="value">{fmt(invested)}</div>
          </div>
          <div className="stat">
            <div className="label">Maturity Value</div>
            <div className="value green">{fmt(maturity)}</div>
          </div>
          <div className="stat">
            <div className="label">Est. Returns</div>
            <div className="value green">{fmt(returns)}</div>
          </div>
          <div className="stat">
            <div className="label">Wealth Gain</div>
            <div className="value green">
              {invested > 0 ? ((returns / invested) * 100).toFixed(1) : 0}%
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Investment Growth</h2>
        <ResponsiveContainer width="100%" height={420}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="sipInvested" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#818cf8" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#818cf8" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="sipReturns" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#34d399" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#34d399" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tickFormatter={v => `${(v / 100000).toFixed(0)}L`} tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip formatter={v => fmt(v)} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
            <Legend />
            <Area type="monotone" dataKey="Invested" stackId="1"
              stroke="#818cf8" fill="url(#sipInvested)" />
            <Area type="monotone" dataKey="Returns" stackId="1"
              stroke="#34d399" fill="url(#sipReturns)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
