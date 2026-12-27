import { Check, Send } from 'lucide-react'
import { contactInfo, personalInfo } from '../content/profile'
import { useContactForm } from '../hooks/useContactForm'
import { Link } from '../ui/Links'
import './contact.css'

function ContactForm() {
  const { submission, handleSubmit, handleInput } = useContactForm()
  const sending = submission.status === 'sending'
  const sent = submission.status === 'sent'

  return (
    <form
      className="contact-form"
      aria-label="Send a message"
      onSubmit={handleSubmit}
      onInput={handleInput}
      data-reveal
    >
      <input
        type="text"
        name="_honey"
        aria-label="Leave this field empty"
        className="contact-honey"
        tabIndex={-1}
        autoComplete="off"
        inert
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
      {contactInfo.map(({ label, href, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{href ? <Link href={href}>{value}</Link> : value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function Contact() {
  return (
    <section id="contact" className="chapter contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="wrap contact-layout">
        <div data-reveal>
          <p className="label">07 / Contact</p>
          <h2 id="contact-title">
            Let’s <em>talk.</em>
          </h2>
          <p className="copy">{personalInfo.availability}</p>
          <ContactDetails />
        </div>
        <ContactForm />
      </div>
    </section>
  )
}
