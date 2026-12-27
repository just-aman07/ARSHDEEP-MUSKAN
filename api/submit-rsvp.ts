import { submitRsvp } from '../server/submit-rsvp.js'

type Request = { method?: string; body?: unknown }
type Response = {
  status(code: number): Response
  json(body: unknown): void
}

export default async function handler(request: Request, response: Response) {
  if (request.method !== 'POST') {
    response.status(405).json({ error: 'Use POST to send an RSVP.' })
    return
  }
  let payload = request.body
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload)
    } catch {
      response.status(400).json({ error: 'Please check your RSVP details and try again.' })
      return
    }
  }
  try {
    const result = await submitRsvp(payload)
    response.status(result.status).json(result.body)
  } catch (error) {
    console.error('Unexpected RSVP API error:', error)
    response.status(500).json({ error: 'We could not save your reply just now. Please try again.' })
  }
}
