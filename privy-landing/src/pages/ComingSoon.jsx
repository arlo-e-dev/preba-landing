import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Logo from '../components/Logo'
import styles from './ComingSoon.module.css'

const configs = {
  user: {
    emoji: '🔑',
    headline: 'Get early access to Preba.',
    sub: 'Be among the first in the Bay Area to unlock clean restrooms on demand. Founding members get 3 months free.',
    cta: 'Reserve My Spot',
    note: 'No payment required. We\'ll reach out before launch.',
  },
  business: {
    emoji: '🏪',
    headline: 'List your business on Preba.',
    sub: 'Start earning revenue from your restroom and drive new foot traffic. Free to join — we only earn when you do.',
    cta: 'Join as a Business',
    note: 'We\'ll contact you with onboarding details.',
  },
  investor: {
    emoji: '📊',
    headline: 'Get the Preba investor brief.',
    sub: 'We\'re building the infrastructure for clean cities. See the market data, unit economics, and our roadmap.',
    cta: 'Request Investor Brief',
    note: 'We\'ll respond within 48 hours.',
  },
}

export default function ComingSoon() {
  const [params] = useSearchParams()
  const type = params.get('type') || 'user'
  const cfg = configs[type] || configs.user
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (email) setSubmitted(true)
  }

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <Link to="/" className={styles.back}>← Back to Preba</Link>
        <Logo size={52} />
        <div className={styles.emoji}>{cfg.emoji}</div>
        <h1>{cfg.headline}</h1>
        <p>{cfg.sub}</p>
        {!submitted ? (
          <form className={styles.form} onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary">{cfg.cta}</button>
          </form>
        ) : (
          <div className={styles.success}>
            <span>✅</span>
            <h3>You're on the list!</h3>
            <p>We'll reach out soon. Thanks for being early.</p>
          </div>
        )}
        <p className={styles.note}>{cfg.note}</p>
        <div className={styles.tags}>
          <span className="tag tag-teal">🚀 Bay Area Launch</span>
          <span className="tag tag-navy">🔐 Access Guaranteed</span>
          <span className="tag tag-orange">⭐ Early Perks</span>
        </div>
      </div>
      <footer className={styles.footer}>
        <span>© 2025 Preba · Bay Area, CA</span>
      </footer>
    </div>
  )
}
