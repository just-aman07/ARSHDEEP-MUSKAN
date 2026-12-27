import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  ArrowDownToLine,
  ArrowLeft,
  Check,
  ChevronDown,
  CircleHelp,
  Download,
  Headphones,
  LogOut,
  Mail,
  Search,
  Users,
  Utensils,
  X,
} from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { Link } from 'react-router-dom'
import { hasSupabaseConfig, supabase } from './lib/supabase'
import { wedding } from './config'

type Attendance = 'yes' | 'no' | 'maybe'
type RSVP = {
  id: string
  name: string
  phone: string | null
  attendance: Attendance
  attendee_count: number
  companions: string[]
  dietary: string | null
  requests: string | null
  message: string | null
  audio_path: string | null
  created_at: string
}
type Filter = 'all' | Attendance
type EditDraft = { name: string; attendance: Attendance }

async function fetchRsvps() {
  if (!supabase) return { rows: null, error: 'Supabase is not configured.' }
  const { data, error } = await supabase
    .from('rsvps')
    .select('id,name,phone,attendance,attendee_count,companions,dietary,requests,message,audio_path,created_at')
    .order('created_at', { ascending: false })
  return {
    rows: data ? data as RSVP[] : null,
    error: error ? `Could not load the guest list. Check the organizer access policy and Supabase setup. ${error.message}` : null,
  }
}

function csvCell(value: unknown) {
  let text = String(value ?? '')
  if (/^[\s]*[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

function downloadCsv(rows: RSVP[]) {
  const columns = ['Guest', 'Phone', 'Attendance', 'Attendee count', 'Accompanying guests', 'Dietary preferences', 'Special requests', 'Message', 'Submitted']
  const data = rows.map((row) => [
    row.name,
    row.phone,
    row.attendance,
    row.attendee_count,
    row.companions.join(', '),
    row.dietary,
    row.requests,
    row.message,
    new Date(row.created_at).toISOString(),
  ])
  const csv = [columns, ...data].map((line) => line.map(csvCell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'wedding-guest-list.csv'
  anchor.click()
  URL.revokeObjectURL(url)
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(hasSupabaseConfig)
  const [rows, setRows] = useState<RSVP[]>([])
  const [dataLoading, setDataLoading] = useState(true)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState<EditDraft>({ name: '', attendance: 'yes' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!supabase) {
      return
    }
    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null)
    })
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return
      if (sessionError) setError(sessionError.message)
      setUser(data.session?.user ?? null)
      setAuthLoading(false)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!user || !supabase) return
    let active = true
    void fetchRsvps().then((result) => {
      if (!active) return
      setError(result.error || '')
      if (result.rows) setRows(result.rows)
      setDataLoading(false)
    })
    return () => { active = false }
  }, [user])

  async function loadRows() {
    if (!supabase || !user) return
    setDataLoading(true)
    const result = await fetchRsvps()
    setError(result.error || '')
    if (result.rows) setRows(result.rows)
    setDataLoading(false)
  }

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return
    setLoginLoading(true)
    setError('')
    const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (loginError) setError(loginError.message)
    setLoginLoading(false)
  }

  async function signOut() {
    if (!supabase) return
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) setError(signOutError.message)
    else setRows([])
  }

  async function deleteRsvp(row: RSVP) {
    if (!supabase || !window.confirm(`Permanently delete the RSVP from ${row.name}?`)) return
    setError('')
    const { error: deleteError } = await supabase.from('rsvps').delete().eq('id', row.id)
    if (deleteError) setError(`Could not delete the RSVP. ${deleteError.message}`)
    else setRows((current) => current.filter((item) => item.id !== row.id))
  }

  async function saveEdit(id: string) {
    if (!supabase || !draft.name.trim()) return
    setSaving(true)
    setError('')
    const count = draft.attendance === 'yes' ? rows.find((row) => row.id === id)?.attendee_count ?? 1 : 0
    const { error: updateError } = await supabase
      .from('rsvps')
      .update({ name: draft.name.trim(), attendance: draft.attendance, attendee_count: count })
      .eq('id', id)
    if (updateError) setError(`Could not update the RSVP. ${updateError.message}`)
    else {
      setEditing(null)
      await loadRows()
    }
    setSaving(false)
  }

  const visibleRows = useMemo(() => rows.filter((row) => {
    const matchesStatus = filter === 'all' || row.attendance === filter
    const searchable = [row.name, row.phone, ...row.companions].join(' ').toLowerCase()
    return matchesStatus && searchable.includes(search.toLowerCase())
  }), [filter, rows, search])

  const totalAttendees = rows.reduce((total, row) => total + (row.attendance === 'yes' ? row.attendee_count : 0), 0)
  const confirmedFamilies = rows.filter((row) => row.attendance === 'yes').length
  const declined = rows.filter((row) => row.attendance === 'no').length
  const uncertain = rows.filter((row) => row.attendance === 'maybe').length

  if (!hasSupabaseConfig) {
    return <SetupNotice />
  }

  if (authLoading) {
    return <div className="admin-loading"><span className="spinner" /> Securing the organizers’ room…</div>
  }

  if (!user) {
    return (
      <main className="admin-login-page">
        <Link className="admin-back-link" to="/"><ArrowLeft size={15} /> Back to the invitation</Link>
        <div className="login-card">
          <div className="login-monogram">A<span>&</span>M</div>
          <p className="eyebrow">A private space for our hosts</p>
          <h1>Welcome back.</h1>
          <p className="login-copy">Sign in with your organizer account to view and manage guest replies.</p>
          <form onSubmit={signIn}>
            <label className="field-label" htmlFor="admin-email">Email address</label>
            <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
            <label className="field-label" htmlFor="admin-password">Password</label>
            <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="button button-dark admin-login-button" disabled={loginLoading}>
              {loginLoading ? <><span className="spinner" /> Signing in…</> : <>Sign in securely <ArrowDownToLine size={15} /></>}
            </button>
          </form>
          <p className="login-footnote">Organizer accounts are created privately in Supabase.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-topbar">
        <Link to="/" className="dashboard-brand"><span>A<span>&</span>M</span> <i>·</i> Our wedding</Link>
        <div className="dashboard-user"><span>{user.email}</span><button onClick={() => void signOut()}><LogOut size={15} /> Sign out</button></div>
      </header>
      <div className="dashboard-content">
        <div className="dashboard-heading">
          <div><p className="eyebrow">The hosts’ room · {wedding.displayDate}</p><h1>Good to see you.</h1><p>Here’s the latest from your guests.</p></div>
          <button className="button button-dark export-button" onClick={() => downloadCsv(visibleRows)} disabled={!visibleRows.length}><Download size={15} /> Download guest list</button>
        </div>
        {error && <div className="dashboard-error" role="alert"><CircleHelp size={17} />{error}</div>}
        <section className="stat-grid" aria-label="RSVP summary">
          <StatCard label="Guest parties" value={rows.length} icon={<Users />} detail="Total replies" />
          <StatCard label="Confirmed guests" value={totalAttendees} icon={<Check />} detail={`${confirmedFamilies} confirmed parties`} />
          <StatCard label="Unable to attend" value={declined} icon={<Mail />} detail="Kindly declined" />
          <StatCard label="Awaiting an answer" value={uncertain} icon={<CircleHelp />} detail="Maybe / undecided" />
        </section>
        <section className="guest-panel">
          <div className="guest-panel-heading">
            <div><p className="eyebrow">Your people</p><h2>Guest replies <span>{rows.length}</span></h2></div>
            <button className="refresh-button" onClick={() => { setDataLoading(true); void loadRows() }} disabled={dataLoading}>{dataLoading ? <span className="spinner" /> : <ChevronDown size={16} />} Refresh</button>
          </div>
          <div className="guest-tools">
            <label className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a name or number" aria-label="Search a name or phone number" /></label>
            <div className="filter-tabs" aria-label="Filter guests">
              {(['all', 'yes', 'maybe', 'no'] as const).map((value) => (
                <button key={value} className={filter === value ? 'filter-tab active' : 'filter-tab'} onClick={() => setFilter(value)}>
                  {value === 'all' ? 'Everyone' : value === 'yes' ? 'Accepts' : value === 'maybe' ? 'Maybe' : 'Declines'}
                </button>
              ))}
            </div>
          </div>
          {dataLoading && rows.length === 0 ? (
            <div className="empty-guests"><span className="spinner" /> Gathering your replies…</div>
          ) : visibleRows.length === 0 ? (
            <div className="empty-guests">{rows.length ? 'No guests match this search.' : 'Your first reply will feel special. Guest responses will appear here.'}</div>
          ) : (
            <div className="guest-list">
              {visibleRows.map((row) => (
                <article className="guest-row" key={row.id}>
                  <div className="guest-main">
                    <button className="guest-expand" onClick={() => setExpanded(expanded === row.id ? null : row.id)} aria-expanded={expanded === row.id}>
                      <span className={`status-mark status-${row.attendance}`}>{row.attendance === 'yes' ? <Check size={14} /> : row.attendance === 'maybe' ? <CircleHelp size={14} /> : <X size={14} />}</span>
                      <span className="guest-name-block"><strong>{row.name}</strong><small>{row.phone || 'No phone number'} · {new Date(row.created_at).toLocaleDateString()}</small></span>
                      <span className="guest-count">{row.attendance === 'yes' ? `${row.attendee_count} attending` : row.attendance === 'no' ? 'Declined' : 'Maybe'}</span>
                      <ChevronDown size={16} className={expanded === row.id ? 'expand-chevron expanded' : 'expand-chevron'} />
                    </button>
                  </div>
                  {expanded === row.id && (
                    <div className="guest-details">
                      {editing === row.id ? (
                        <div className="edit-fields">
                          <label className="field-label">Guest name<input maxLength={120} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
                          <label className="field-label">Reply<select value={draft.attendance} onChange={(event) => setDraft({ ...draft, attendance: event.target.value as Attendance })}><option value="yes">Accepts</option><option value="maybe">Maybe</option><option value="no">Declines</option></select></label>
                          <button className="mini-action save-action" disabled={saving || !draft.name.trim()} onClick={() => void saveEdit(row.id)}><Check size={14} /> {saving ? 'Saving…' : 'Save changes'}</button>
                          <button className="mini-action" onClick={() => setEditing(null)}>Cancel</button>
                        </div>
                      ) : (
                        <>
                          {row.companions.length > 0 && <DetailRow icon={<Users size={15} />} label="Joining with" value={row.companions.join(', ')} />}
                          {row.dietary && <DetailRow icon={<Utensils size={15} />} label="Dietary" value={row.dietary} />}
                          {row.requests && <DetailRow icon={<CircleHelp size={15} />} label="Special request" value={row.requests} />}
                          {row.message && <DetailRow icon={<Mail size={15} />} label="A note for you" value={`“${row.message}”`} />}
                          {row.audio_path && <AudioLink path={row.audio_path} />}
                          {!row.companions.length && !row.dietary && !row.requests && !row.message && !row.audio_path && <p className="no-extra-details">No additional notes with this reply.</p>}
                          <div className="guest-actions">
                            <button className="mini-action" onClick={() => { setEditing(row.id); setDraft({ name: row.name, attendance: row.attendance }) }}>Edit reply</button>
                            <button className="mini-action delete-action" onClick={() => void deleteRsvp(row)}>Delete reply</button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
        <p className="dashboard-security-note"><Check size={14} /> This private guest list is protected by Supabase authentication and row-level access rules.</p>
      </div>
    </main>
  )
}

function StatCard({ label, value, icon, detail }: { label: string; value: number; icon: React.ReactNode; detail: string }) {
  return <article className="stat-card"><div className="stat-card-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><strong>{value}</strong><small>{detail}</small></article>
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="detail-row"><span className="detail-icon">{icon}</span><div><small>{label}</small><p>{value}</p></div></div>
}

function AudioLink({ path }: { path: string }) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    if (!supabase) return
    void supabase.storage.from('voice-messages').createSignedUrl(path, 60 * 10).then(({ data, error: signedError }) => {
      if (!active) return
      if (signedError) setError('Could not load the private audio message.')
      else if (data?.signedUrl) setUrl(data.signedUrl)
    })
    return () => { active = false }
  }, [path])
  if (error) return <p className="audio-link-error">{error}</p>
  if (!url) return <p className="audio-link-loading"><span className="spinner" /> Preparing private audio…</p>
  return <div className="detail-row audio-detail"><span className="detail-icon"><Headphones size={15} /></span><div><small>Voice message</small><audio controls src={url} aria-label="Guest voice message" /></div><a href={url} download="guest-voice-message" aria-label="Download voice message"><Download size={16} /></a></div>
}

function SetupNotice() {
  return (
    <main className="admin-login-page">
      <Link className="admin-back-link" to="/"><ArrowLeft size={15} /> Back to the invitation</Link>
      <div className="login-card">
        <div className="login-monogram">A<span>&</span>M</div>
        <p className="eyebrow">A private space for our hosts</p>
        <h1>One little step.</h1>
        <p className="login-copy">Organizer sign-in is ready once the public Supabase URL and anon key are added to the deployment environment.</p>
        <p className="login-footnote">See the README for setup instructions. Private service credentials are never needed in the browser.</p>
      </div>
    </main>
  )
}
