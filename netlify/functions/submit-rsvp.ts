import { submitRsvp } from '../../server/submit-rsvp.js'

type Event = {
  httpMethod: string
  body: string | null
  isBase64Encoded?: boolean
}

export async function handler(event: Event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: { Allow: 'POST' }, body: JSON.stringify({ error: 'Use POST to send an RSVP.' }) }
  }
  let payload: unknown
  try {
    const body = event.body || ''
    payload = JSON.parse(event.isBase64Encoded ? Buffer.from(body, 'base64').toString('utf8') : body)
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Please check your RSVP details and try again.' }) }
  }
  try {
    const result = await submitRsvp(payload)
    return { statusCode: result.status, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(result.body) }
  } catch (error) {
    console.error('Unexpected RSVP API error:', error)
    return { statusCode: 500, body: JSON.stringify({ error: 'We could not save your reply just now. Please try again.' }) }
  }
}
