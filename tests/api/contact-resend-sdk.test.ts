// ABOUTME: Runs /api/contact through the real Resend SDK with only fetch stubbed (Issue #540)
// Pins the request the SDK sends and how an API error is handled, so an SDK upgrade cannot change either unnoticed

import { POST } from '@/app/api/contact/route'
import { pinnedRateLimitStore, rateLimitStore } from '@/lib/rateLimit'
import { createMockRequest } from './utils'

const SUBMISSION = {
  name: 'Test <User>',
  email: 'visitor@example.com',
  message: 'Hello, this message is long enough to pass validation.',
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('POST /api/contact with the real Resend SDK', () => {
  const originalEnv = process.env
  const originalFetch = global.fetch
  let fetchMock: jest.Mock

  beforeEach(() => {
    rateLimitStore.clear()
    pinnedRateLimitStore.clear()
    process.env = {
      ...originalEnv,
      RESEND_API_KEY: 're_test_key',
      CONTACT_EMAIL: 'owner@example.com',
    }
    fetchMock = jest.fn()
    global.fetch = fetchMock as unknown as typeof fetch
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    process.env = originalEnv
    global.fetch = originalFetch
    jest.restoreAllMocks()
  })

  it('sends one authenticated POST with the escaped html email', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { id: 'email_123' }))

    const response = await POST(createMockRequest({ body: SUBMISSION }))

    expect(response.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [input, init] = fetchMock.mock.calls[0] as [
      string | URL | Request,
      RequestInit,
    ]
    const request = new Request(input, init)
    expect(request.url).toBe('https://api.resend.com/emails')
    expect(request.method).toBe('POST')
    expect(request.headers.get('authorization')).toBe('Bearer re_test_key')

    const sent = await request.json()
    expect(sent).toMatchObject({
      from: 'contact@idaromme.dk',
      to: ['owner@example.com'],
      reply_to: 'visitor@example.com',
      subject: 'New Contact Form Message from Test <User>',
    })
    expect(sent.html).toContain('Test &lt;User&gt;')
    expect(sent.html).not.toContain('<User>')
    // A prebuilt html string: nothing for the SDK to render or convert to text
    expect(sent).not.toHaveProperty('react')
    expect(sent.text).toBeUndefined()
  })

  it('returns 500 when the Resend API answers with an error', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(422, {
        statusCode: 422,
        name: 'validation_error',
        message: 'Invalid `from` field.',
      })
    )

    const response = await POST(createMockRequest({ body: SUBMISSION }))

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({
      error: 'Failed to send message. Please try again.',
    })
  })
})
