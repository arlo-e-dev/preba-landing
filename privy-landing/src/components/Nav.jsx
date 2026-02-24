import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Logo from './Logo'
import styles from './Nav.module.css'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand}>
          <Logo size={38} />
          <span className={styles.brandName}>Preba</span>
        </Link>

        <div className={`${styles.links} ${menuOpen ? styles.open : ''}`}>
          <button className={styles.navBtn} onClick={() => scrollTo('how-it-works')}>How It Works</button>
          <button className={styles.navBtn} onClick={() => scrollTo('for-users')}>For Users</button>
          <button className={styles.navBtn} onClick={() => scrollTo('for-business')}>For Business</button>
          <button className={styles.navBtn} onClick={() => scrollTo('pricing')}>Pricing</button>
          <Link to="/coming-soon" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
            Get Early Access
          </Link>
        </div>

        <button className={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </nav>
  )
}
