import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, Send } from 'lucide-react'
import { contactInfo, personalInfo } from '../data/data'
import './contact.css'

type Submission = { status: 'idle' | 'sending' | 'sent' } | { status: 'error'; message: string }

interface FormSubmitResponse {
  success?: boolean | string
  message?: string
}

function useContactForm(recipient: string) {
  const [submission, setSubmission] = useState<Submission>({ status: 'idle' })
  const request = useRef<AbortController | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  useEffect(() => {
    if (submission.status !== 'sent') return
    const timer = window.setTimeout(() => setSubmission({ status: 'idle' }), 4000)
    return () => window.clearTimeout(timer)
  }, [submission.status])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return

    const form = event.currentTarget
    const fields = new FormData(form)
    if (String(fields.get('_honey') ?? '').trim()) return

    const payload = {
      name: String(fields.get('name') ?? '').trim(),
      email: String(fields.get('email') ?? '').trim(),
      message: String(fields.get('message') ?? '').trim(),
    }
    if (!payload.name || !payload.email || !payload.message) {
      setSubmission({ status: 'error', message: 'Please fill in all fields with valid text.' })
      return
    }

    const controller = new AbortController()
    let timedOut = false
    request.current = controller
    setSubmission({ status: 'sending' })
    const timeoutId = window.setTimeout(() => {
      timedOut = true
      controller.abort()
    }, 15000)

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })
      const result: FormSubmitResponse | null = await response.json().catch(() => null)
      if (controller.signal.aborted) return

      if (response.ok && (result?.success === true || result?.success === 'true')) {
        form.reset()
        setSubmission({ status: 'sent' })
      } else {
        setSubmission({
          status: 'error',
          message:
            typeof result?.message === 'string' && result.message.trim()
              ? result.message
              : 'Your message could not be sent. Please try again or email me directly.',
        })
      }
    } catch {
      if (timedOut) {
        setSubmission({
          status: 'error',
          message: 'The request timed out. Please try again or email me directly.',
        })
      } else if (!controller.signal.aborted) {
        setSubmission({
          status: 'error',
          message: 'Failed to send message. Please verify your network connection and try again.',
        })
      }
    } finally {
      window.clearTimeout(timeoutId)
      request.current = null
    }
  }

  function clearError() {
    setSubmission((prev) => (prev.status === 'error' ? { status: 'idle' } : prev))
  }

  return { submission, handleSubmit, clearError }
}

function ContactForm({ recipient }: { recipient: string }) {
  const { submission, handleSubmit, clearError } = useContactForm(recipient)
  const sending = submission.status === 'sending'
  const sent = submission.status === 'sent'

  return (
    <form
      className="contact-form"
      aria-label="Send a message"
      onSubmit={handleSubmit}
      onInput={clearError}
      data-reveal
    >
      <input
        type="text"
        name="_honey"
        className="contact-honey"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <div>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          required
          readOnly={sending}
        />
      </div>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="your@email.com"
          required
          readOnly={sending}
        />
      </div>
      <div>
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          rows={4}
          placeholder="Tell me about the role or project…"
          required
          readOnly={sending}
          data-lenis-prevent
        />
      </div>
      {submission.status === 'error' && <p role="alert">{submission.message}</p>}
      <button type="submit" disabled={sending}>
        <span aria-live="polite">{sending ? 'Sending…' : sent ? 'Message sent!' : 'Send message'}</span>
        {sent ? <Check size={17} aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
      </button>
    </form>
  )
}

function ContactDetails() {
  return (
    <dl className="contact-details">
      {contactInfo.map(({ label, href, value }) => {
        const external = href?.startsWith('https://')
        return (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {href ? (
                <a
                  href={href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                >
                  {value}
                </a>
              ) : (
                value
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

export default function Contact() {
  return (
    <section id="contact" className="chapter contact" aria-labelledby="contact-title">
      <div className="wrap contact-layout">
        <div data-reveal>
          <p className="label">07 / Contact</p>
          <h2 id="contact-title">
            Let’s <em>talk.</em>
          </h2>
          <p className="copy">{personalInfo.availability}</p>
          <ContactDetails />
        </div>
        <ContactForm recipient={personalInfo.email} />
      </div>
    </section>
  )
}
