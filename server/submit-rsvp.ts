type Attendance = 'yes' | 'no' | 'maybe'
type Submission = {
  name: string
  phone: string
  attendance: Attendance
  attendeeCount: number
  companions: string[]
  dietary: string
  requests: string
  message: string
  audio: { base64: string; mimeType: string } | null
}

type Reply = { status: number; body: { ok?: true; error?: string } }

const maxAudioBytes = 3 * 1024 * 1024
const audioTypes: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'mp4',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
}

function text(value: unknown, maxLength: number, field: string): string {
  if (typeof value !== 'string' || value.length > maxLength) {
    throw new Error(`Please check the ${field} field and try again.`)
  }
  return value.trim()
}

function parseSubmission(value: unknown): Submission {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Please check your RSVP details and try again.')
  }
  const body = value as Record<string, unknown>
  const name = text(body.name, 120, 'name')
  if (!name) throw new Error('Please enter your name.')
  const phone = text(body.phone, 40, 'phone number')
  const attendance = body.attendance
  if (attendance !== 'yes' && attendance !== 'no' && attendance !== 'maybe') {
    throw new Error('Please choose an attendance option.')
  }
  const attendeeCount = body.attendeeCount
  const rawCompanions = body.companions
  if (!Array.isArray(rawCompanions) || rawCompanions.length > 11) {
    throw new Error('Please check the accompanying guest names and try again.')
  }
  const companions = rawCompanions.map((guest) => text(guest, 120, 'guest name'))
  if (attendance === 'yes') {
    if (!Number.isInteger(attendeeCount) || (attendeeCount as number) < 1 || (attendeeCount as number) > 12) {
      throw new Error('Please choose an attendee count between 1 and 12.')
    }
    if (companions.length !== (attendeeCount as number) - 1 || companions.some((guest) => !guest)) {
      throw new Error('Please add the full name of each accompanying guest.')
    }
  } else if (attendeeCount !== 0 || companions.length) {
    throw new Error('Only attending guests can be included in the attendee count.')
  }

  let audio: Submission['audio'] = null
  if (body.audio !== null && body.audio !== undefined) {
    if (!body.audio || typeof body.audio !== 'object' || Array.isArray(body.audio)) {
      throw new Error('The voice message could not be uploaded. Please try recording it again.')
    }
    const audioPayload = body.audio as Record<string, unknown>
    const base64 = audioPayload.base64
    const mimeType = audioPayload.mimeType
    if (
      typeof base64 !== 'string' ||
      base64.length > Math.ceil(maxAudioBytes / 3) * 4 + 8 ||
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64) ||
      typeof mimeType !== 'string' ||
      !audioTypes[mimeType.split(';', 1)[0].toLowerCase()]
    ) {
      throw new Error('The voice message must be a supported audio file under 3 MB.')
    }
    const decoded = Buffer.from(base64, 'base64')
    if (!decoded.length || decoded.length > maxAudioBytes) {
      throw new Error('The voice message must be a supported audio file under 3 MB.')
    }
    audio = { base64, mimeType: mimeType.split(';', 1)[0].toLowerCase() }
  }

  return {
    name,
    phone,
    attendance,
    attendeeCount: attendance === 'yes' ? attendeeCount as number : 0,
    companions: attendance === 'yes' ? companions : [],
    dietary: attendance === 'yes' ? text(body.dietary, 300, 'dietary preferences') : '',
    requests: text(body.requests, 1000, 'special requests'),
    message: text(body.message, 2000, 'message'),
    audio,
  }
}

function failure(status: number, error: string): Reply {
  return { status, body: { error } }
}

export async function submitRsvp(value: unknown): Promise<Reply> {
  let submission: Submission
  try {
    submission = parseSubmission(value)
  } catch (error) {
    return failure(400, error instanceof Error ? error.message : 'Please check your RSVP details.')
  }

  const url = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    console.error('RSVP submission is unavailable: server-side Supabase environment variables are missing.')
    return failure(503, 'RSVPs are not set up just yet. Please try again later or contact the hosts.')
  }

  const baseUrl = url.replace(/\/+$/, '')
  const bucket = process.env.SUPABASE_AUDIO_BUCKET || 'voice-messages'
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  }
  let audioPath: string | null = null

  try {
    if (submission.audio) {
      audioPath = `${crypto.randomUUID()}.${audioTypes[submission.audio.mimeType]}`
      const upload = await fetch(
        `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${audioPath}`,
        {
          method: 'POST',
          headers: {
            ...headers,
            'Content-Type': submission.audio.mimeType,
            'x-upsert': 'false',
          },
          body: Buffer.from(submission.audio.base64, 'base64'),
        },
      )
      if (!upload.ok) {
        console.error('Private RSVP audio upload failed:', upload.status)
        return failure(502, 'We could not upload your voice message. Please try again.')
      }
    }

    const insert = await fetch(`${baseUrl}/rest/v1/rsvps`, {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        name: submission.name,
        phone: submission.phone || null,
        attendance: submission.attendance,
        attendee_count: submission.attendeeCount,
        companions: submission.companions,
        dietary: submission.dietary || null,
        requests: submission.requests || null,
        message: submission.message || null,
        audio_path: audioPath,
      }),
    })
    if (!insert.ok) {
      console.error('RSVP database insert failed:', insert.status, await insert.text())
      if (audioPath) {
        const cleanup = await fetch(`${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}`, {
          method: 'DELETE',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prefixes: [audioPath] }),
        })
        if (!cleanup.ok) console.error('Could not remove orphaned RSVP audio:', cleanup.status)
      }
      return failure(502, 'We could not save your reply just now. Please try again.')
    }
    return { status: 201, body: { ok: true } }
  } catch (error) {
    console.error('Unexpected RSVP submission error:', error)
    if (audioPath) {
      try {
        await fetch(`${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}`, {
          method: 'DELETE',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prefixes: [audioPath] }),
        })
      } catch (cleanupError) {
        console.error('Could not remove orphaned RSVP audio:', cleanupError)
      }
    }
    return failure(502, 'We could not save your reply just now. Please try again.')
  }
}
