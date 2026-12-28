import { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Flower2,
  Heart,
  MapPin,
  Menu,
  Sparkles,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { gallery, events, wedding } from './config'

const eventIcons = [Flower2, Sparkles]
const eventIds = ['sehrabandi', 'baraat']

function useCountdown() {
  const [remaining, setRemaining] = useState(() => Date.parse(wedding.date) - Date.now())

  useEffect(() => {
    const timer = window.setInterval(
      () => setRemaining(Date.parse(wedding.date) - Date.now()),
      1000,
    )
    return () => window.clearInterval(timer)
  }, [])

  const total = Math.max(0, Math.floor(remaining / 1000))
  return [
    { value: Math.floor(total / 86400), label: 'days' },
    { value: Math.floor((total % 86400) / 3600), label: 'hours' },
    { value: Math.floor((total % 3600) / 60), label: 'minutes' },
    { value: total % 60, label: 'seconds' },
  ]
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const nav = [
    ['Our day', '#events'],
    ['Our story', '#story'],
    ['Gallery', '#gallery'],
    ['The venue', '#venue'],
  ]

  return (
    <header className="site-header">
      <a className="wordmark" href="#home" aria-label={`${wedding.names} wedding home`}>
        <span className="wordmark-monogram">A<span>&</span>M</span>
        <span className="wordmark-caption">A day to remember</span>
      </a>
      <button
        className="menu-toggle"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>
      <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'}>
        {nav.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setMenuOpen(false)}>
            {label}
          </a>
        ))}
        <a className="nav-rsvp" href="#rsvp" onClick={() => setMenuOpen(false)}>
          RSVP <ArrowUpRight size={14} />
        </a>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="home">
      <img
        className="hero-photo"
        src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2400&q=90"
        alt="A candlelit garden wedding surrounded by flowers"
        fetchPriority="high"
      />
      <div className="hero-overlay" />
      <div className="hero-ornament hero-ornament-top" aria-hidden="true">
        ✳
      </div>
      <div className="hero-ornament hero-ornament-bottom" aria-hidden="true">
        ✳
      </div>
      <motion.div
        className="hero-content"
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: 'easeOut' }}
      >
        <p className="eyebrow hero-eyebrow">{wedding.invocation}</p>
        <div className="hero-divider"><span>❧</span></div>
        <p className="hero-invite">{wedding.blessing}</p>
        <h1>
          {wedding.firstName}
          <span className="ampersand">WEDS</span>
          {wedding.secondName}
        </h1>
        <p className="hero-date">{wedding.displayDate}<span>·</span> {wedding.city}</p>
        <a className="button button-outline" href="#story">
          Discover our day <ArrowDown size={15} />
        </a>
      </motion.div>
      <div className="hero-side-note">A CELEBRATION OF LOVE · 2027</div>
      <div className="hero-bottom">
        <span>Scroll to discover</span>
        <span className="hero-bottom-line" />
      </div>
    </section>
  )
}

function Intro() {
  return (
    <section className="intro-section section-pad" id="story">
      <div className="intro-left">
        <p className="eyebrow">{wedding.grandparentsHeading}</p>
        <h2>{wedding.grandparents}</h2>
        <span className="small-flourish">✳</span>
      </div>
      <div className="intro-right">
        <p className="intro-quote">{wedding.blessing}</p>
        <p className="body-copy">{wedding.invitation}</p>
        <p className="body-copy"><strong>{wedding.firstName}</strong><br />{wedding.firstParents}</p>
        <p className="body-copy"><strong>{wedding.secondName}</strong><br />{wedding.secondParents}</p>
        <a className="text-link" href="#rsvp">We hope you can make it <ArrowRight size={15} /></a>
      </div>
      <div className="intro-stamp" aria-hidden="true">
        <span>WITH LOVE</span><Heart size={20} /><span>ALWAYS</span>
      </div>
    </section>
  )
}

function Countdown() {
  const units = useCountdown()
  return (
    <section className="countdown-band">
      <div className="countdown-inner">
        <div className="countdown-label">
          <p className="eyebrow">Until we say “I do”</p>
          <h2>The countdown is on</h2>
        </div>
        <div className="countdown-units" aria-label="Time remaining until the wedding">
          {units.map(({ value, label }) => (
            <div className="countdown-unit" key={label}>
              <span className="countdown-value">{String(value).padStart(2, '0')}</span>
              <span className="countdown-name">{label}</span>
            </div>
          ))}
        </div>
        <span className="countdown-flower" aria-hidden="true">✳</span>
      </div>
    </section>
  )
}

function Events() {
  return (
    <section className="events-section section-pad" id="events">
      <div className="section-heading">
        <p className="eyebrow">Wedding celebrations</p>
        <h2>Join us for the festivities</h2>
        <p className="section-subtitle">Your gracious presence and blessings will make our celebrations truly memorable and joyous.</p>
      </div>
      <div className="event-grid">
        {events.map((event, index) => {
          const Icon = eventIcons[index]
          return (
            <motion.article
              className="event-card"
              id={eventIds[index]}
              key={event.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: index * 0.09, duration: 0.55 }}
            >
              <span className="event-number">0{index + 1}</span>
              <div className="event-icon"><Icon size={20} strokeWidth={1.4} /></div>
              <p className="event-date">{event.date}</p>
              <h3>{event.name}</h3>
              {event.note && <p className="event-note">{event.note}</p>}
              <div className="event-meta"><Clock3 size={14} /><span>{event.time}</span></div>
              <div className="event-meta"><MapPin size={14} /><span>{event.venue}</span></div>
              <a className="event-add" href={wedding.mapUrl} target="_blank" rel="noreferrer">
                Plan your visit <ArrowUpRight size={14} />
              </a>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}

function Gallery() {
  const [selected, setSelected] = useState<number | null>(null)

  useEffect(() => {
    if (selected === null) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null)
      if (event.key === 'ArrowRight') setSelected((value) => value === null ? null : (value + 1) % gallery.length)
      if (event.key === 'ArrowLeft') setSelected((value) => value === null ? null : (value - 1 + gallery.length) % gallery.length)
    }
    window.addEventListener('keydown', closeOnEscape)
    document.body.classList.add('lightbox-open')
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      document.body.classList.remove('lightbox-open')
    }
  }, [selected])

  return (
    <section className="gallery-section section-pad" id="gallery">
      <div className="section-heading">
        <p className="eyebrow">Little glimpses</p>
        <h2>Moments worth keeping</h2>
        <p className="section-subtitle">A few favourite frames from our story so far.</p>
      </div>
      <div className="gallery-grid">
        {gallery.map((image, index) => (
          <button
            className={`gallery-tile gallery-${image.shape}`}
            onClick={() => setSelected(index)}
            key={image.src}
            aria-label={`View photo: ${image.alt}`}
          >
            <img src={image.src} alt={image.alt} loading="lazy" />
            <span className="gallery-caption">{image.label}<ArrowUpRight size={15} /></span>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {selected !== null && (
          <motion.div
            className="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Wedding photo viewer"
          >
            <button className="lightbox-close" onClick={() => setSelected(null)} aria-label="Close photo viewer"><X /></button>
            <button
              className="lightbox-arrow lightbox-prev"
              onClick={(event) => { event.stopPropagation(); setSelected((selected - 1 + gallery.length) % gallery.length) }}
              aria-label="Previous photo"
            ><ArrowLeft /></button>
            <motion.figure
              key={gallery[selected].src}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={(event) => event.stopPropagation()}
            >
              <img src={gallery[selected].src} alt={gallery[selected].alt} />
              <figcaption>{gallery[selected].label}</figcaption>
            </motion.figure>
            <button
              className="lightbox-arrow lightbox-next"
              onClick={(event) => { event.stopPropagation(); setSelected((selected + 1) % gallery.length) }}
              aria-label="Next photo"
            ><ArrowRight /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function Venue() {
  return (
    <section className="venue-section section-pad" id="venue">
      <div className="venue-photo-wrap">
        <img
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
          alt="An elegant palace courtyard ready for a celebration"
          loading="lazy"
        />
        <span className="venue-photo-caption">{wedding.city}</span>
      </div>
      <div className="venue-details">
        <p className="eyebrow">Where to find us</p>
        <h2>Our wedding<br />celebration.</h2>
        <div className="venue-rule" />
        <h3>{wedding.venue}</h3>
        <p className="venue-address">{wedding.address}</p>
        <div className="venue-info">
          <div><CalendarDays size={17} /><span>{wedding.displayDate}</span></div>
          {events.map((event) => <div key={event.name}><Clock3 size={17} /><span>{event.name} · {event.time}</span></div>)}
        </div>
        <a className="button button-dark" href={wedding.mapUrl} target="_blank" rel="noreferrer">
          Get directions <ArrowUpRight size={15} />
        </a>
        <p className="venue-kindly">We look forward to celebrating with you.</p>
      </div>
    </section>
  )
}

function RSVPForm() {
  return (
    <section className="rsvp-section section-pad" id="rsvp">
      <div className="rsvp-side">
        <p className="eyebrow">R.S.V.P.</p>
        <h2>Will you<br />be there?</h2>
        <span className="small-flourish">✳</span>
        <p className="rsvp-side-copy">Your presence is the loveliest present. Please let us know if you can celebrate with us.</p>
      </div>
      <div className="rsvp-card">
        <p className="eyebrow">A little note back</p>
        <h3>Kindly reply</h3>
        <p className="body-copy">Please let us know if you can celebrate with us by contacting:</p>
        <p className="rsvp-contact">{wedding.rsvpContacts.join(' · ')}</p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <a className="footer-monogram" href="#home">A<span>&</span>M</a>
      <p>WITH BEST COMPLIMENTS<br />{wedding.compliments}</p>
      <span>{wedding.displayDate} <i>·</i> {wedding.city}</span>
      <a className="back-top" href="#home">Back to top <ChevronDown size={14} /></a>
    </footer>
  )
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Intro />
        <Countdown />
        <Events />
        <Gallery />
        <Venue />
        <RSVPForm />
      </main>
      <Footer />
    </>
  )
}
