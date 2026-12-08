import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Terminal,
} from 'lucide-react';
import type { SocialChannel } from '../types/siteContent';
import {
  INQUIRY_MAX_EMAIL,
  INQUIRY_MAX_MESSAGE,
  INQUIRY_MAX_NAME,
  INVESTMENT_OPTIONS,
  SERVICE_OPTIONS,
  submitInquiry,
  validateInquiryInput,
} from '../services/inquiriesService';

interface ContactInquiryProps {
  emailAddress: string;
  phoneNumber: string;
  location: string;
  socialChannels: SocialChannel[];
  preselectedService?: string;
  selectionTick?: number;
}

export function ContactInquiry({
  emailAddress,
  phoneNumber,
  location,
  socialChannels,
  preselectedService,
  selectionTick,
}: ContactInquiryProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedHandle, setCopiedHandle] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceNeeded, setServiceNeeded] = useState<string>(SERVICE_OPTIONS[0]);
  const [estimatedInvestment, setEstimatedInvestment] = useState<string>(
    INVESTMENT_OPTIONS[0],
  );
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (preselectedService) {
      setServiceNeeded(preselectedService);
      setComposerOpen(true);
      setSubmitted(false);
    }
  }, [preselectedService, selectionTick]);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  }

  async function handleCopyPhone() {
    try {
      await navigator.clipboard.writeText(phoneNumber);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2200);
    } catch {
      setCopiedPhone(false);
    }
  }

  async function handleSocialClick(channelName: string, handle: string) {
    try {
      await navigator.clipboard.writeText(handle);
      setCopiedHandle(channelName);
      setTimeout(() => setCopiedHandle(null), 2200);
    } catch {
      setComposerOpen(true);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErr = validateInquiryInput({
      name,
      email,
      serviceNeeded,
      estimatedInvestment,
      message,
    });
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setError('');
    setSending(true);
    try {
      await submitInquiry({
        name,
        email,
        serviceNeeded,
        estimatedInvestment,
        message,
      });
      setSubmitted(true);
    } catch {
      setError(
        'Unable to deliver your message right now. Please try again or use your mail app.',
      );
    } finally {
      setSending(false);
    }
  }

  function handleReset() {
    setName('');
    setEmail('');
    setServiceNeeded(preselectedService || SERVICE_OPTIONS[0]);
    setEstimatedInvestment(INVESTMENT_OPTIONS[0]);
    setMessage('');
    setSubmitted(false);
    setError('');
  }

  return (
    <div className="mt-10 flex flex-col items-center">
      {/* Direct Contact Details in order: 01 Email -> 02 Phone No. -> 03 Place */}
      <div className="grid w-full max-w-4xl gap-4 text-left sm:grid-cols-2 lg:grid-cols-3">
        {/* 01 // Email */}
        <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl border border-cyber/25 bg-[#060B08]/90 p-5">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-cyber">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>01 // Email</span>
            </p>
            <a
              href={`mailto:${emailAddress}`}
              className="mt-2.5 block break-all font-mono text-sm font-medium text-foreground transition-colors hover:text-cyber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber"
            >
              {emailAddress}
            </a>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Direct Mail
            </span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="btn-hacker-outline !min-h-[32px] !rounded-lg !px-3 !py-1 !text-[10px]"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3 w-3 text-cyber-soft" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 02 // Phone No. */}
        <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl border border-cyber/25 bg-[#060B08]/90 p-5">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-cyber">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>02 // Phone No.</span>
            </p>
            <a
              href={`tel:${phoneNumber}`}
              className="mt-2.5 block font-mono text-base font-medium tabular-nums text-foreground transition-colors hover:text-cyber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyber"
            >
              {phoneNumber}
            </a>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Voice / Direct
            </span>
            <button
              type="button"
              onClick={handleCopyPhone}
              className="btn-hacker-outline !min-h-[32px] !rounded-lg !px-3 !py-1 !text-[10px]"
            >
              {copiedPhone ? (
                <>
                  <Check className="h-3 w-3 text-cyber-soft" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>Copy No.</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 03 // Place */}
        <div className="glass-panel flex flex-col justify-between gap-4 rounded-2xl border border-cyber/25 bg-[#060B08]/90 p-5 sm:col-span-2 lg:col-span-1">
          <div>
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-cyber">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>03 // Place</span>
            </p>
            <p className="mt-2.5 font-mono text-sm font-medium leading-relaxed text-foreground">
              {location}
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Base Location
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyber">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-cyber shadow-[0_0_8px_#00FF88]"
              />
              IST · Remote Ready
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Inquiry Form */}
      {composerOpen && (
        <div className="glass-panel mt-8 w-full max-w-2xl rounded-3xl border border-cyber/30 bg-[#060B08]/92 p-6 text-left shadow-[0_0_54px_-16px_rgba(0,255,136,0.28)] md:p-8">
          {submitted ? (
            <div className="py-6 text-center">
              <p className="font-mono text-xl font-semibold uppercase tracking-[0.16em] text-cyber">
                Message Delivered
              </p>
              <p className="mt-3 text-sm font-light text-muted-foreground">
                Thank you, {name.trim()}. Your inquiry for{' '}
                <span className="text-foreground">{serviceNeeded}</span> (
                <span className="text-cyber">{estimatedInvestment}</span>) has
                been delivered to Athif&apos;s inbox.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={`mailto:${emailAddress}?subject=${encodeURIComponent(`[${serviceNeeded}] Inquiry from ${name}`)}&body=${encodeURIComponent(`Service Needed: ${serviceNeeded}\nEstimated Investment: ${estimatedInvestment}\n\n${message}\n\nReply to: ${email}`)}`}
                  className="btn-hacker-outline"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Also Open Mail App</span>
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn-hacker-primary"
                >
                  <span>Send Another</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-mono text-xs font-medium text-foreground/85"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    maxLength={INQUIRY_MAX_NAME}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    disabled={sending}
                    className="w-full rounded-xl border border-white/15 bg-[#040705] px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/55 focus:border-cyber focus:outline-none disabled:opacity-60"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block font-mono text-xs font-medium text-foreground/85"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    maxLength={INQUIRY_MAX_EMAIL}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    disabled={sending}
                    className="w-full rounded-xl border border-white/15 bg-[#040705] px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/55 focus:border-cyber focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-service"
                    className="mb-2 block font-mono text-xs font-medium text-foreground/85"
                  >
                    Service Needed
                  </label>
                  <select
                    id="contact-service"
                    value={serviceNeeded}
                    onChange={(e) => setServiceNeeded(e.target.value)}
                    disabled={sending}
                    className="w-full rounded-xl border border-white/15 bg-[#040705] px-4 py-3 font-mono text-sm text-foreground focus:border-cyber focus:outline-none disabled:opacity-60"
                  >
                    {SERVICE_OPTIONS.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-investment"
                    className="mb-2 block font-mono text-xs font-medium text-foreground/85"
                  >
                    Estimated Investment
                  </label>
                  <select
                    id="contact-investment"
                    value={estimatedInvestment}
                    onChange={(e) => setEstimatedInvestment(e.target.value)}
                    disabled={sending}
                    className="w-full rounded-xl border border-white/15 bg-[#040705] px-4 py-3 font-mono text-sm text-foreground focus:border-cyber focus:outline-none disabled:opacity-60"
                  >
                    {INVESTMENT_OPTIONS.map((amount) => (
                      <option key={amount} value={amount}>
                        {amount}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-xs font-medium text-foreground/85"
                  >
                    Project Details
                  </label>
                  <span className="font-mono text-[10px] tabular-nums text-muted-foreground/70">
                    {message.length}/{INQUIRY_MAX_MESSAGE}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  rows={4}
                  maxLength={INQUIRY_MAX_MESSAGE}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your timeline, goals, and what we're building or securing together..."
                  disabled={sending}
                  className="w-full resize-none rounded-xl border border-white/15 bg-[#040705] px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/55 focus:border-cyber focus:outline-none disabled:opacity-60"
                />
              </div>

              {error && (
                <p role="alert" className="font-mono text-xs text-rose-400">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <p className="font-mono text-xs text-muted-foreground">
                  Response time: within 24 hours
                </p>
                <button
                  type="submit"
                  disabled={sending}
                  className="btn-hacker-primary !rounded-full !px-6 disabled:opacity-60"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            setComposerOpen((prev) => !prev);
            if (submitted) handleReset();
          }}
          className="btn-hacker-outline !min-h-[42px]"
        >
          <Terminal className="h-4 w-4" aria-hidden="true" />
          <span>{composerOpen ? 'Hide Inquiry Form' : 'Open Inquiry Form'}</span>
        </button>
      </div>

      <div className="glass-toolbar mt-8 flex flex-wrap justify-center gap-3 rounded-2xl px-5 py-3.5">
        {socialChannels.map((channel) =>
          channel.url ? (
            <a
              key={`${channel.name}-${channel.url}`}
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hacker-outline !min-h-[40px] !px-4 !py-2 !text-[11px]"
            >
              <span>{channel.name}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : (
            <button
              key={`${channel.name}-${channel.handle}`}
              type="button"
              onClick={() => handleSocialClick(channel.name, channel.handle)}
              className="btn-hacker-outline !min-h-[40px] !px-4 !py-2 !text-[11px]"
            >
              <span>{channel.name}</span>
              {copiedHandle === channel.name && (
                <span className="font-mono text-[10px] tracking-normal text-cyber-soft">
                  {channel.handle} copied
                </span>
              )}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
