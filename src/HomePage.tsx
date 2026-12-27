import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Flower2,
  Heart,
  MapPin,
  Menu,
  Mic,
  Sparkles,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { gallery, events, wedding } from './config'

const eventIcons = [Flower2, Sparkles]
const eventIds = ['sehrabandi', 'baraat']
const attendanceOptions = [
  { value: 'yes', label: 'Joyfully accepts' },
  { value: 'no', label: 'Regretfully declines' },
  { value: 'maybe', label: 'Not quite sure yet' },
] as const
type Attendance = (typeof attendanceOptions)[number]['value']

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

function useVoiceRecorder() {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState('')
  const [error, setError] = useState('')
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const chunks = useRef<Blob[]>([])

  useEffect(() => {
    return () => {
      stream.current?.getTracks().forEach((track) => track.stop())
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  useEffect(() => {
    if (!recording) return
    const interval = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(interval)
  }, [recording])

  async function toggleRecording() {
    setError('')
    if (recording) {
      recorder.current?.stop()
      stream.current?.getTracks().forEach((track) => track.stop())
      setRecording(false)
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError('Audio recording is not supported in this browser.')
      return
    }
    try {
      const currentStream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.current = currentStream
      const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg']
      const mimeType = candidates.find((candidate) => MediaRecorder.isTypeSupported(candidate))
      const currentRecorder = new MediaRecorder(currentStream, mimeType ? { mimeType } : undefined)
      recorder.current = currentRecorder
      chunks.current = []
      currentRecorder.ondataavailable = (event) => {
        if (event.data.size) chunks.current.push(event.data)
      }
      currentRecorder.onstop = () => {
        const blob = new Blob(chunks.current, { type: currentRecorder.mimeType || 'audio/webm' })
        if (blob.size > 3 * 1024 * 1024) {
          setError('That recording is larger than 3 MB. Please record a shorter message.')
          return
        }
        if (audioUrl) URL.revokeObjectURL(audioUrl)
        setAudioBlob(blob)
        setAudioUrl(URL.createObjectURL(blob))
      }
      currentRecorder.start()
      setSeconds(0)
      setAudioBlob(null)
      setAudioUrl('')
      setRecording(true)
    } catch (error) {
      const message = error instanceof Error ? error.message : ''
      setError(
        message.toLowerCase().includes('permission') || message.toLowerCase().includes('denied')
          ? 'Microphone access was declined. Allow microphone access in your browser settings and try again.'
          : 'We could not access your microphone. Please check your device settings and try again.',
      )
    }
  }

  function removeRecording() {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioBlob(null)
    setAudioUrl('')
    setSeconds(0)
    setError('')
  }

  return { recording, seconds, audioBlob, audioUrl, error, toggleRecording, removeRecording }
}

function formatDuration(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

function RSVPForm() {
  const voice = useVoiceRecorder()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [attendance, setAttendance] = useState<Attendance | ''>('')
  const [attendeeCount, setAttendeeCount] = useState(1)
  const [companions, setCompanions] = useState<string[]>([])
  const [dietary, setDietary] = useState('')
  const [requests, setRequests] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function changeCount(value: number) {
    const next = Math.max(1, Math.min(12, value))
    setAttendeeCount(next)
    setCompanions((current) => Array.from({ length: Math.max(0, next - 1) }, (_, index) => current[index] || ''))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!attendance) {
      setError('Please let us know if you will be joining us.')
      return
    }
    if (attendance === 'yes' && companions.some((guest) => !guest.trim())) {
      setError('Please add the full name of each accompanying guest.')
      return
    }
    setSending(true)
    try {
      let audio: { base64: string; mimeType: string } | null = null
      if (voice.audioBlob) {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onerror = () => reject(new Error('We could not read your voice message. Please try recording it again.'))
          reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
          reader.readAsDataURL(voice.audioBlob as Blob)
        })
        audio = { base64, mimeType: voice.audioBlob.type || 'audio/webm' }
      }
      const response = await fetch('/api/submit-rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          attendance,
          attendeeCount: attendance === 'yes' ? attendeeCount : 0,
          companions: attendance === 'yes' ? companions.map((guest) => guest.trim()) : [],
          dietary: attendance === 'yes' ? dietary.trim() : '',
          requests: requests.trim(),
          message: message.trim(),
          audio,
        }),
      })
      const result = await response.json() as { error?: string }
      if (!response.ok) throw new Error(result.error || 'We could not save your response. Please try again.')
      setSubmitted(true)
      document.getElementById('rsvp')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="rsvp-section section-pad" id="rsvp">
      <div className="rsvp-side">
        <p className="eyebrow">R.S.V.P.</p>
        <h2>Will you<br />be there?</h2>
        <span className="small-flourish">✳</span>
        <p className="rsvp-side-copy">Your presence is the loveliest present. Please let us know if you can celebrate with us.</p>
        <p className="rsvp-side-note">Please reply to<br />{wedding.rsvpContacts.join(' · ')}</p>
      </div>
      <div className="rsvp-card">
        {submitted ? (
          <motion.div className="confirmation" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="confirmation-mark"><Check size={26} /></div>
            <p className="eyebrow">Your reply is with us</p>
            <h3>Thank you, {name.trim().split(' ')[0]}.</h3>
            <p className="body-copy">{attendance === 'yes'
              ? 'We cannot wait to celebrate with you. Save us a dance!'
              : attendance === 'maybe'
                ? 'Thank you for letting us know. We hope you can join us.'
                : 'We will miss you dearly and will be thinking of you on our special day.'}</p>
            {voice.audioBlob && <p className="upload-success"><Check size={15} /> Your voice message was safely delivered.</p>}
            <span className="signature">With love, {wedding.firstName} & {wedding.secondName}</span>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-heading">
              <p className="eyebrow">A little note back</p>
              <h3>Kindly reply</h3>
            </div>
            <label className="field-label" htmlFor="guest-name">Your name <span>*</span></label>
            <input id="guest-name" name="name" autoComplete="name" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} placeholder="The name on your invitation" />
            <label className="field-label" htmlFor="guest-phone">Phone number <span className="optional">(optional)</span></label>
            <input id="guest-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 00000 00000" />
            <fieldset className="attendance-fieldset">
              <legend className="field-label">Will you join us? <span>*</span></legend>
              <div className="attendance-options">
                {attendanceOptions.map((option) => (
                  <label className={attendance === option.value ? 'attendance-option selected' : 'attendance-option'} key={option.value}>
                    <input type="radio" name="attendance" value={option.value} checked={attendance === option.value} onChange={() => setAttendance(option.value)} />
                    <span className="radio-dot" />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            {attendance === 'yes' && (
              <div className="attendees-group">
                <label className="field-label" htmlFor="attendee-count">How many of you will be there? <span>*</span></label>
                <div className="count-control">
                  <button type="button" aria-label="Remove one attendee" onClick={() => changeCount(attendeeCount - 1)} disabled={attendeeCount <= 1}>−</button>
                  <input id="attendee-count" type="number" min={1} max={12} value={attendeeCount} onChange={(event) => changeCount(Number(event.target.value))} aria-describedby="attendee-hint" />
                  <button type="button" aria-label="Add one attendee" onClick={() => changeCount(attendeeCount + 1)} disabled={attendeeCount >= 12}>+</button>
                </div>
                <p className="field-hint" id="attendee-hint">Including you · Up to 12 guests per invitation</p>
                {companions.map((guest, index) => (
                  <div key={index}>
                    <label className="field-label" htmlFor={`companion-${index}`}>Guest {index + 1} full name <span>*</span></label>
                    <input id={`companion-${index}`} required maxLength={120} value={guest} onChange={(event) => setCompanions((current) => current.map((name, currentIndex) => currentIndex === index ? event.target.value : name))} placeholder="First and last name" />
                  </div>
                ))}
                <label className="field-label" htmlFor="dietary">Dietary preferences <span className="optional">(optional)</span></label>
                <input id="dietary" name="dietary" maxLength={300} value={dietary} onChange={(event) => setDietary(event.target.value)} placeholder="Vegetarian, allergies, or other requirements" />
              </div>
            )}
            {attendance === 'no' && <p className="decline-note">We will miss you. You are welcome to leave us a note below.</p>}
            {attendance === 'maybe' && <p className="decline-note">No worries at all. Share a note, and you can always update us later.</p>}
            <label className="field-label" htmlFor="requests">Special requests <span className="optional">(optional)</span></label>
            <textarea id="requests" name="requests" maxLength={1000} rows={2} value={requests} onChange={(event) => setRequests(event.target.value)} placeholder="Let us know how we can make you comfortable" />
            <label className="field-label" htmlFor="message">A message for us <span className="optional">(optional)</span></label>
            <textarea id="message" name="message" maxLength={2000} rows={3} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="A little note to the happy couple…" />
            <div className="voice-box">
              <div className="voice-heading">
                <div className="voice-icon"><Mic size={17} /></div>
                <div><strong>Leave us a little voice note</strong><span>Optional · Up to 3 minutes, 3 MB</span></div>
                <span className="voice-duration">{formatDuration(voice.seconds)}</span>
              </div>
              <div className="voice-controls">
                <button type="button" className={voice.recording ? 'record-button is-recording' : 'record-button'} onClick={() => void voice.toggleRecording()}>
                  <span className="record-dot" />{voice.recording ? 'Stop recording' : voice.audioBlob ? 'Record again' : 'Start recording'}
                </button>
                {voice.audioUrl && (
                  <>
                    <audio controls src={voice.audioUrl} aria-label="Play back your voice message" />
                    <button type="button" className="audio-remove" onClick={voice.removeRecording} aria-label="Delete voice message"><X size={16} /></button>
                  </>
                )}
              </div>
              {(voice.error || voice.recording) && <p className={voice.error ? 'voice-hint error-text' : 'voice-hint'} role="status">{voice.error || 'Recording in progress… Select stop recording when you are finished.'}</p>}
              {voice.audioBlob && !voice.error && <p className="voice-hint">Ready to send with your RSVP.</p>}
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-dark submit-button" type="submit" disabled={sending || voice.recording}>
              {sending ? <><span className="spinner" /> Sending your reply…</> : <>Send with love <ArrowRight size={16} /></>}
            </button>
            <p className="privacy-note"><Heart size={12} /> Your details are shared only with the wedding hosts.</p>
          </form>
        )}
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
