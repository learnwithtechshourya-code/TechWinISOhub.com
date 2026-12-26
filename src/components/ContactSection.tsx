import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Send } from 'lucide-react';
import { submitContactMessage } from '../lib/firestoreCatalog';
import { extractFriendlyErrorMessage, LIMITS } from '../lib/validation';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Windows ISO Inquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < LIMITS.contactMessage.min) {
      setError(`Please include a brief message (at least ${LIMITS.contactMessage.min} characters).`);
      return;
    }
    if (message.trim().length > LIMITS.contactMessage.max) {
      setError(`Message must be under ${LIMITS.contactMessage.max} characters.`);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        topic,
        message: message.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(extractFriendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setTopic('Windows ISO Inquiry');
    setMessage('');
    setError('');
    setSubmitted(false);
  };

  return (
    <section id="contact" className="scroll-mt-24 py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p
                className="text-sm font-medium mb-2"
                style={{ color: 'var(--accent-secondary)' }}
              >
                Get in Touch
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance"
                style={{ color: 'var(--text-primary)' }}
              >
                Questions, broken links, or tutorial requests
              </h2>
              <p
                className="mt-4 text-base leading-relaxed max-w-md"
                style={{ color: 'var(--text-secondary)' }}
              >
                Spot an outdated official download link or want a walkthrough on a Windows utility? Send us a note and our editorial team will review it.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <div
                  className="w-10 h-10 rounded-xl border inline-flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--glass-bg)',
                    borderColor: 'var(--glass-border)',
                    color: 'var(--accent-secondary)',
                  }}
                >
                  <Mail className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Editorial Support
                  </p>
                  <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    hello@techwinisohub.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div
                  className="w-10 h-10 rounded-xl border inline-flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--glass-bg)',
                    borderColor: 'var(--glass-border)',
                    color: 'var(--accent-secondary)',
                  }}
                >
                  <MapPin className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Response Window
                  </p>
                  <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Monday to Friday · Typically within 24 hours
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="glass-surface rounded-2xl p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#1677FF]/15 text-[#00D4FF] inline-flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3
                    className="font-display text-2xl font-bold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Message received
                  </h3>
                  <p
                    className="text-sm max-w-sm mx-auto leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Thanks for reaching out, {name}. We logged your inquiry about {topic.toLowerCase()} and will reply to {email}.
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="btn-glass-secondary px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer mt-2"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-[#00D4FF]"
                        style={{
                          backgroundColor: 'var(--input-bg)',
                          borderColor: 'var(--glass-border)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-[#00D4FF]"
                        style={{
                          backgroundColor: 'var(--input-bg)',
                          borderColor: 'var(--glass-border)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-topic"
                      className="block text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors focus:border-[#00D4FF]"
                      style={{
                        backgroundColor: 'var(--input-bg)',
                        borderColor: 'var(--glass-border)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <option value="Windows ISO Inquiry">Windows ISO Inquiry</option>
                      <option value="Software Suggestion">Software Suggestion</option>
                      <option value="Tutorial Request">Tutorial Request</option>
                      <option value="Report Broken Link">Report Broken Link</option>
                      <option value="General Feedback">General Feedback</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us what you need help with or suggest a new guide..."
                      className="w-full px-4 py-3 rounded-xl border text-sm outline-none resize-y transition-colors focus:border-[#00D4FF]"
                      style={{
                        backgroundColor: 'var(--input-bg)',
                        borderColor: 'var(--glass-border)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  {error && (
                    <p className="text-sm text-red-400" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="flex items-center justify-end">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-electric inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
