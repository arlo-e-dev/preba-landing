import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Nav from '../components/Nav'
import Logo from '../components/Logo'
import styles from './Home.module.css'

export default function Home() {
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setActiveStep(s => (s + 1) % 4), 2200)
    return () => clearInterval(t)
  }, [])

  return (
    <>
      <Nav />

      {/* HERO */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroBadge}>
            <span className={styles.dot} />
            Now live in San Francisco · Bay Area
          </div>
          <h1 className={styles.heroH1}>
            Clean restrooms,<br />
            <span className="gradient-teal">wherever you go.</span>
          </h1>
          <p className={styles.heroSub}>
            Preba gives you instant access to verified, rated public restrooms near you.
            Business owners earn revenue. You get peace of mind.
          </p>
          <div className={styles.heroCTAs}>
            <Link to="/coming-soon?type=user" className="btn btn-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
              Get Access
            </Link>
            <Link to="/coming-soon?type=business" className="btn btn-outline hero-outline">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              List My Restroom
            </Link>
            <Link to="/coming-soon?type=investor" className="btn btn-outline hero-outline">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
              Investor Info
            </Link>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.stat}>
              <span className={styles.statNum}>$4.99</span>
              <span className={styles.statLabel}>per month</span>
            </div>
            <div className={styles.statDiv} />
            <div className={styles.stat}>
              <span className={styles.statNum}>⭐ 4.8+</span>
              <span className={styles.statLabel}>projected cleanliness rating</span>
            </div>
            <div className={styles.statDiv} />
            <div className={styles.stat}>
              <span className={styles.statNum}>0.3 mi</span>
              <span className={styles.statLabel}>target avg distance to nearest</span>
            </div>
          </div>
        </div>
        <div className={styles.heroBg} />
      </section>

      {/* PROBLEM */}
      <section id="problem" className={styles.problem}>
        <div className="container">
          <div className={styles.problemGrid}>
            <div className={styles.problemLeft}>
              <p className="section-label">The Problem</p>
              <h2>Public restrooms in America are <span className="gradient-orange">a crisis.</span></h2>
              <p style={{ marginTop: '1.25rem', fontSize: '1.1rem' }}>
                San Francisco has just 26 public restrooms per 100,000 residents — 1 per 3,800 people. New York City fares even worse, with 1 per 7,800 residents.
                The ones that exist? Often locked, vandalized, or just disgusting.
              </p>
              <p style={{ marginTop: '1rem' }}>
                Every day, millions of people — tourists, parents with kids, elderly adults, people with
                medical conditions — can't find a safe, clean place to go when they need it most.
                Some businesses lock their restrooms. Others let anyone walk in off the street.
                There's no standard, no accountability, and no real solution.
              </p>
              <div className={styles.problemStats}>
                <div className={styles.pStat}>
                  <span>84%</span>
                  <p>of Americans say a dirty or poorly stocked restroom damages a business's image — and many won't return (Bradley Corp)</p>
                </div>
                <div className={styles.pStat}>
                  <span>1 in 3</span>
                  <p>consumers have cut shopping trips short specifically to avoid having to use a public restroom</p>
                </div>
              </div>
            </div>
            <div className={styles.problemRight}>
              <div className={styles.sceneCard}>
                <div className={styles.sceneEmoji}>😰</div>
                <h3>Sound familiar?</h3>
                <ul className={styles.sceneList}>
                  <li>Out with your family, nobody knows where the nearest bathroom is</li>
                  <li>You find one — but it's locked or requires a purchase</li>
                  <li>Finally find one that's open — and immediately regret it</li>
                  <li>Your elderly parent or kid can't wait any longer</li>
                </ul>
                <div className={styles.sceneTagline}>Preba ends this.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className={styles.howSection}>
        <div className="container">
          <p className="section-label" style={{ textAlign: 'center' }}>How It Works</p>
          <h2 style={{ textAlign: 'center', marginBottom: '12px' }}>Simple as 1, 2, 3.</h2>
          <p style={{ textAlign: 'center', maxWidth: '500px', margin: '0 auto 60px' }}>
            Preba connects people who need clean restrooms with businesses that have them.
          </p>
          <div className={styles.stepsGrid}>
            {[
              { num: '01', icon: '📱', title: 'Open the app', desc: 'Preba shows you a live map of clean, verified restrooms near you — rated by real users.' },
              { num: '02', icon: '🔑', title: 'Unlock instantly', desc: 'Tap to unlock. Your subscription sends the door code or QR code to your phone in seconds.' },
              { num: '03', icon: '🚻', title: 'Use & rate', desc: 'Use the restroom, then leave a quick cleanliness rating. Takes 5 seconds. Keeps everyone accountable.' },
              { num: '04', icon: '✅', title: 'Business earns', desc: "The business owner earns per unlock. Clean bathrooms = more revenue. It's a closed loop." },
            ].map((step, i) => (
              <div key={i} className={`${styles.stepCard} ${activeStep === i ? styles.stepActive : ''}`}>
                <div className={styles.stepNum}>{step.num}</div>
                <div className={styles.stepIcon}>{step.icon}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOR USERS */}
      <section id="for-users" className={styles.forUsers}>
        <div className="container">
          <div className={styles.splitGrid}>
            <div className={styles.splitText}>
              <p className="section-label">For Users</p>
              <h2>Never panic about a restroom again.</h2>
              <p style={{ marginTop: '1rem' }}>
                For less than a coffee a month, get guaranteed access to clean,
                rated restrooms anywhere in supported cities.
              </p>
              <div className={styles.featureList}>
                {[
                  ['🗺️', 'Live map', 'Real-time availability. See which restrooms are open, occupied, or closed.'],
                  ['⭐', 'Community-rated', 'Every restroom rated for cleanliness, safety, and accessibility.'],
                  ['🔔', 'Smart alerts', 'We notify you of restrooms near your route as you walk or drive.'],
                  ['♿', 'Accessibility info', 'Know before you go — ADA access, baby changing tables, and more.'],
                  ['📍', 'Saved spots', 'Save your go-to spots in neighborhoods you frequent.'],
                  ['🆘', 'Emergency mode', 'Tap once for the single nearest verified restroom, immediately.'],
                ].map(([icon, title, desc]) => (
                  <div key={title} className={styles.featureRow}>
                    <span className={styles.featureIcon}>{icon}</span>
                    <div>
                      <strong>{title}</strong>
                      <p>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/coming-soon?type=user" className="btn btn-primary" style={{ marginTop: '2rem' }}>
                Get Early Access — Free Trial
              </Link>
            </div>
            <div className={styles.splitVisual}>
              <div className={styles.phoneCard}>
                <div className={styles.phoneBrow} />
                <div className={styles.phoneContent}>
                  <div className={styles.mapMock}>
                    <div className={styles.mapLabel}>📍 Near you · 0.2 mi</div>
                    {[
                      { name: 'Blue Bottle Coffee', rating: '4.9', tag: '🟢 Open', dist: '0.2 mi' },
                      { name: 'Union Square Park', rating: '4.1', tag: '🟢 Open', dist: '0.4 mi' },
                      { name: 'Whole Foods Market', rating: '4.7', tag: '🟡 Busy', dist: '0.5 mi' },
                    ].map(r => (
                      <div key={r.name} className={styles.mapRow}>
                        <div>
                          <strong>{r.name}</strong>
                          <p>⭐ {r.rating} · {r.dist}</p>
                        </div>
                        <span className={styles.mapTag}>{r.tag}</span>
                      </div>
                    ))}
                  </div>
                  <button className={styles.unlockBtn}>🔑 Unlock Nearest</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOR BUSINESS */}
      <section id="for-business" className={styles.forBusiness}>
        <div className="container">
          <div className={`${styles.splitGrid} ${styles.reversed}`}>
            <div className={styles.splitVisual}>
              <div className={styles.businessCard}>
                <div className={styles.bizHeader}>
                  <Logo size={32} />
                  <div>
                    <strong>Blue Bottle Coffee — Hayes St</strong>
                    <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Your Preba dashboard</p>
                  </div>
                </div>
                <div className={styles.bizStats}>
                  {[
                    { label: 'Unlocks this month', val: '1,247' },
                    { label: 'Revenue earned', val: '$498.00' },
                    { label: 'Avg rating', val: '⭐ 4.8' },
                    { label: 'New customers walked in', val: '~312' },
                  ].map(s => (
                    <div key={s.label} className={styles.bizStat}>
                      <span className={styles.bizStatVal}>{s.val}</span>
                      <span className={styles.bizStatLabel}>{s.label}</span>
                    </div>
                  ))}
                </div>
                <div className={styles.bizNote}>
                  💡 Estimated 25% of unlock users made a purchase at your location.
                </div>
              </div>
            </div>
            <div className={styles.splitText}>
              <p className="section-label">For Business Owners</p>
              <h2>Turn your restroom into a <span className="gradient-teal">revenue stream.</span></h2>
              <p style={{ marginTop: '1rem' }}>
                List your restroom on Preba for free. Earn $0.40 per unlock, drive foot traffic,
                and let your cleanliness reputation attract more customers.
              </p>
              <div className={styles.bizBenefits}>
                {[
                  ['💰', 'Earn per unlock', 'Every time a Preba user unlocks your restroom, you earn. 1,000 unlocks/month = ~$400.'],
                  ['🚶', 'Drive foot traffic', 'Users walk into your business. 20–30% make a purchase. Turn a cost center into a marketing channel.'],
                  ['🧼', 'Cleanliness incentive', 'Higher ratings = more unlocks = more revenue. Your staff has a real reason to keep it clean.'],
                  ['📊', 'Business dashboard', 'Track unlocks, revenue, ratings, and issues — all in one clean dashboard.'],
                  ['🔧', 'Issue reports', 'Users report problems instantly. You know before a Yelp review does.'],
                  ['📣', 'Free listing', 'No upfront cost. Free to join. We only make money when you do.'],
                ].map(([icon, title, desc]) => (
                  <div key={title} className={styles.featureRow}>
                    <span className={styles.featureIcon}>{icon}</span>
                    <div>
                      <strong>{title}</strong>
                      <p>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/coming-soon?type=business" className="btn btn-orange" style={{ marginTop: '2rem' }}>
                List My Business — It's Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST & RATINGS */}
      <section id="trust" className={styles.trustSection}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <p className="section-label">Trust & Accountability</p>
            <h2>Cleanliness you can count on.</h2>
            <p style={{ maxWidth: '560px', margin: '1rem auto 0' }}>
              Every restroom on Preba is rated after every use. Bad ratings trigger automatic
              alerts to business owners. Chronic offenders get delisted.
            </p>
          </div>
          <div className={styles.trustGrid}>
            {[
              { icon: '⭐', title: 'Real-time ratings', desc: 'Every user rates cleanliness, safety, and supplies after each visit. Ratings update in real-time.' },
              { icon: '🚨', title: 'Instant issue reports', desc: 'Users can flag issues — no soap, broken lock, paper out — with one tap. Owners are notified immediately.' },
              { icon: '🏆', title: 'Preba Certified', desc: 'Businesses that maintain 4.5+ ratings get a "Preba Certified Clean" badge that appears on Google Maps and Yelp.' },
              { icon: '🚫', title: 'Zero-tolerance policy', desc: 'Drop below 3.0 for 30 days and your listing is suspended until issues are resolved.' },
              { icon: '📸', title: 'Photo verification', desc: 'Monthly photo audits confirm restrooms look as advertised. No bait-and-switch.' },
              { icon: '🔒', title: 'Access control', desc: 'Time-limited codes prevent loitering and abuse. Each code expires after a single use.' },
            ].map(t => (
              <div key={t.title} className={styles.trustCard}>
                <span className={styles.trustIcon}>{t.icon}</span>
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className={styles.pricingSection}>
        <div className="container">
          <p className="section-label" style={{ textAlign: 'center' }}>Pricing</p>
          <h2 style={{ textAlign: 'center', marginBottom: '12px' }}>Less than one bad coffee.</h2>
          <p style={{ textAlign: 'center', maxWidth: '480px', margin: '0 auto 56px' }}>
            Preba costs less per month than a single Starbucks drink. And it'll save you from far worse situations.
          </p>
          <div className={styles.pricingGrid}>
            <div className={styles.pricingCard}>
              <div className={styles.pricingTier}>Free</div>
              <div className={styles.pricingPrice}>$0</div>
              <p className={styles.pricingDesc}>See the map. Browse ratings. No unlock access.</p>
              <ul className={styles.pricingFeatures}>
                <li>✅ Browse restroom map</li>
                <li>✅ Read community ratings</li>
                <li>✅ View accessibility info</li>
                <li>❌ Unlock access</li>
                <li>❌ Emergency mode</li>
                <li>❌ Saved spots</li>
              </ul>
              <Link to="/coming-soon?type=user" className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', marginTop: '24px' }}>
                Get the App
              </Link>
            </div>

            <div className={`${styles.pricingCard} ${styles.pricingFeatured}`}>
              <div className={styles.pricingBadge}>Most Popular</div>
              <div className={styles.pricingTier}>Preba+</div>
              <div className={styles.pricingPrice}>$4.99<span>/mo</span></div>
              <p className={styles.pricingDesc}>Unlimited access to clean restrooms in all supported cities.</p>
              <ul className={styles.pricingFeatures}>
                <li>✅ Everything in Free</li>
                <li>✅ Unlimited restroom unlocks</li>
                <li>✅ Emergency one-tap mode</li>
                <li>✅ Smart route alerts</li>
                <li>✅ Saved favorite spots</li>
                <li>✅ Family sharing (up to 4)</li>
              </ul>
              <Link to="/coming-soon?type=user" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '24px' }}>
                Start Free Trial
              </Link>
            </div>

            <div className={styles.pricingCard}>
              <div className={styles.pricingTier}>Business</div>
              <div className={styles.pricingPrice}>Free<span> to list</span></div>
              <p className={styles.pricingDesc}>List your restroom and earn. We take 20% of each unlock.</p>
              <ul className={styles.pricingFeatures}>
                <li>✅ Free listing on Preba map</li>
                <li>✅ Earn ~$0.40 per unlock</li>
                <li>✅ Business dashboard</li>
                <li>✅ Issue alert notifications</li>
                <li>✅ Preba Certified badge eligible</li>
                <li>✅ Monthly revenue payouts</li>
              </ul>
              <Link to="/coming-soon?type=business" className="btn btn-orange" style={{ width: '100%', justifyContent: 'center', marginTop: '24px' }}>
                List My Business
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* WHY NOW */}
      <section className={styles.whyNow}>
        <div className="container">
          <div className={styles.whyInner}>
            <div>
              <p className="section-label">The Opportunity</p>
              <h2>The timing has never been better.</h2>
            </div>
            <div className={styles.whyCards}>
              {[
                { icon: '🏙️', title: 'Cities are failing', desc: 'Major US cities have stalled or cut public restroom programs since 2020 while demand for clean, accessible facilities keeps growing.' },
                { icon: '📱', title: 'Behavior is there', desc: 'Post-COVID, 80% of Americans say they are now more conscious of germs in public restrooms — a trust problem Preba solves. (Bradley Corp)' },
                { icon: '💼', title: 'Businesses need traffic', desc: 'Foot traffic in urban retail is down significantly since 2019. A reason to walk in — even just for a restroom — is a real lever.' },
                { icon: '🤖', title: 'AI-driven ops', desc: 'Preba uses AI for route optimization, cleanliness prediction, and demand forecasting. Near-zero marginal overhead.' },
              ].map(w => (
                <div key={w.title} className={styles.whyCard}>
                  <span>{w.icon}</span>
                  <div>
                    <h3>{w.title}</h3>
                    <p>{w.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER / CTA */}
      <section className={styles.footerCTA}>
        <div className="container">
          <div className={styles.footerCTAInner}>
            <Logo size={52} />
            <h2>Be first. Be Preba.</h2>
            <p>
              We're launching in the Bay Area. Sign up early to get 3 months free, lock in founding member pricing,
              and help us build the cleanest city in America.
            </p>
            <div className={styles.heroCTAs} style={{ justifyContent: 'center' }}>
              <Link to="/coming-soon?type=user" className="btn btn-primary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
                I Want Access
              </Link>
              <Link to="/coming-soon?type=business" className="btn btn-orange">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                List My Business
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerRow}>
            <div className={styles.footerBrand}>
              <Logo size={30} />
              <span>Preba</span>
            </div>
            <p className={styles.footerMeta}>
              Launching Bay Area, CA · AI-dispatched access · Community-rated cleanliness
            </p>
            <p className={styles.footerCopy}>© 2025 Preba. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  )
}
