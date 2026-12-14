import { useState } from 'react';
import { Mail, MapPin, Loader2 } from '../components/Icons';
import { useStore } from '../context/FirebaseStoreContext';
import { notify } from '../utils/notify';
export default function Contact() {
  const { db, createMessage } = useStore();
  const content = db.siteContent || {};
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: 'Product enquiry',
    message: '',
  });
  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    const result = await createMessage({
      ...form,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: new Date().toISOString(),
    });
    if (result.ok) {
      setSent(true);
      setForm({ name: '', email: '', subject: 'Product enquiry', message: '' });
    } else {
      notify(result.message || 'Failed to send message.', 'error');
    }
    setSubmitting(false);
  }
  return (
    <div className="contact-page">
      <section className="contact-intro">
        <p className="eyebrow">WE'RE HERE TO HELP</p>
        <h1>
          Contact the
          <br />
          <em>Shoemakers.</em>
        </h1>
        <p>
          Questions about fit, sizing, an order or a particular style? Send our team a note and
          we'll be glad to help.
        </p>
      </section>
      <div className="wrap contact-layout">
        <div className="contact-details">
          <article>
            <Mail />
            <div>
              <b>Email</b>
              <a href={`mailto:${content.contactEmail || 'shoemakers@gulmuhammad.pk'}`}>
                {content.contactEmail || 'shoemakers@gulmuhammad.pk'}
              </a>
            </div>
          </article>
          <article>
            <MapPin />
            <div>
              <b>Shoemakers</b>
              <span>{content.contactPhone || 'Pakistan · Online customer support'}</span>
            </div>
          </article>
          <div className="contact-note">
            <h3>Personal service, considered carefully.</h3>
            <p>
              For sizing guidance, include the style name and your usual shoe size in your message.
            </p>
          </div>
        </div>
        <form className="contact-form" onSubmit={submit}>
          <h2>Send us a message</h2>
          {sent && (
            <p className="contact-success">
              Thank you. Your message has been saved for the store team.
            </p>
          )}
          <label>
            Your name
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            Email address
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Subject
            <select
              value={form.subject}
              onChange={e => setForm({ ...form, subject: e.target.value })}
            >
              <option>Product enquiry</option>
              <option>Order support</option>
              <option>Size and fitting</option>
              <option>Returns and exchanges</option>
              <option>Other</option>
            </select>
          </label>
          <label>
            How can we help?
            <textarea
              rows="6"
              required
              value={form.message}
              onChange={e => setForm({ ...form, message: e.target.value })}
            />
          </label>
          <button className="btn btn-dark" type="submit" disabled={submitting}>
            {submitting && <Loader2 size={16} className="spin" />}
            {submitting ? 'Sending…' : 'Send message ↗'}
          </button>
          <small>Your message has been saved for the store team.</small>
        </form>
      </div>
    </div>
  );
}