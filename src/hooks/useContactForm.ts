import { useEffect, useRef, useState, type FormEvent } from 'react'
import { personalInfo } from '../content/profile'

const REQUEST_TIMEOUT_MS = 15_000
const CONFIRMATION_MS = 4_000
const SEND_ERROR = 'Your message could not be sent. Please try again or email me directly.'

type Submission = { status: 'idle' | 'sending' | 'sent' } | { status: 'error'; message: string }

async function sendMessage(fields: FormData, signal: AbortSignal): Promise<Submission> {
  const payload = {
    name: String(fields.get('name') ?? '').trim(),
    email: String(fields.get('email') ?? '').trim(),
    message: String(fields.get('message') ?? '').trim(),
  }
  if (!payload.name || !payload.email || !payload.message) {
    return { status: 'error', message: 'Please fill in all fields with valid text.' }
  }

  const response = await fetch(`https://formsubmit.co/ajax/${personalInfo.email}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
    signal,
  })
  if (response.status === 429) {
    return { status: 'error', message: 'Too many requests. Please wait before retrying or email me directly.' }
  }
  // WebKit and Chromium reject malformed response bodies with different error types.
  const result: unknown = await response.json().catch(() => null)
  if (!result || typeof result !== 'object') return { status: 'error', message: SEND_ERROR }

  // FormSubmit can return a string flag even on a successful HTTP response.
  if (response.ok && 'success' in result && (result.success === true || result.success === 'true')) {
    return { status: 'sent' }
  }
  if ('message' in result && typeof result.message === 'string' && result.message.trim()) {
    return { status: 'error', message: result.message.trim() }
  }
  return { status: 'error', message: SEND_ERROR }
}

export function useContactForm() {
  const [submission, setSubmission] = useState<Submission>({ status: 'idle' })
  const request = useRef<AbortController | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  useEffect(() => {
    if (submission.status !== 'sent') return
    const timer = window.setTimeout(() => setSubmission({ status: 'idle' }), CONFIRMATION_MS)
    return () => window.clearTimeout(timer)
  }, [submission.status])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return

    const form = event.currentTarget
    const fields = new FormData(form)
    if (String(fields.get('_honey') ?? '').trim()) return

    const controller = new AbortController()
    request.current = controller
    setSubmission({ status: 'sending' })
    const timeout = window.setTimeout(() => {
      request.current = null
      controller.abort()
      setSubmission({
        status: 'error',
        message: 'The request timed out. Please try again or email me directly.',
      })
    }, REQUEST_TIMEOUT_MS)
    const cancelTimeout = () => window.clearTimeout(timeout)
    controller.signal.addEventListener('abort', cancelTimeout, { once: true })

    try {
      const result = await sendMessage(fields, controller.signal)
      if (controller.signal.aborted) return
      if (result.status === 'sent') form.reset()
      setSubmission(result)
    } catch {
      if (controller.signal.aborted) return
      setSubmission({
        status: 'error',
        message: 'Failed to send message. Please verify your network connection and try again.',
      })
    } finally {
      cancelTimeout()
      if (request.current === controller) request.current = null
    }
  }

  function handleInput() {
    if (submission.status === 'error' || submission.status === 'sent') setSubmission({ status: 'idle' })
  }

  return { submission, handleSubmit, handleInput }
}
