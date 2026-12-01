import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
} from 'lucide-react';

interface ContactSectionProps {
  highlightedTargetId?: string | null;
  onSendMessage: (payload: { email: string; message: string }) => Promise<string>;
  onOpenWhatsApp?: () => void;
}

export function ContactSection({
  highlightedTargetId,
  onSendMessage,
  onOpenWhatsApp,
}: ContactSectionProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<{
    id: string;
    email: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    if (!cleanEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address (e.g. name@example.com).');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }
    if (!cleanMessage) {
      setErrorMsg('Please enter your message.');
      return;
    }

    setSending(true);
    setErrorMsg(null);
    try {
      const id = await onSendMessage({
        email: cleanEmail,
        message: cleanMessage,
      });
      setSentResult({ id, email: cleanEmail, message: cleanMessage });
      setPassword('');
      setMessage('');
    } catch (err) {
      console.error('Failed to send contact message:', err);
      setErrorMsg('Message could not be sent right now. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact-section"
      className={`bg-[#F6F4EF] py-10 sm:py-14 border-b border-stone-200 scroll-mt-40 transition-all ${
        highlightedTargetId === 'contact-section' ? 'ring-4 ring-[#E5C143] ring-inset' : ''
      }`}
    >
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-[#064E2B] text-white flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-[#E5C143]" />
            <h1 className="text-lg font-bold tracking-tight">Contact Us</h1>
          </div>

          {sentResult ? (
            <div className="p-6 sm:p-8 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#DCEEE1] text-[#064E2B] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#064E2B]">
                  Reference #{sentResult.id}
                </p>
                <h2 className="text-lg font-bold text-stone-900 mt-0.5">Message Sent Successfully</h2>
              </div>
              <p className="text-sm text-stone-600">
                Your message from{' '}
                <span className="font-semibold text-[#064E2B]">{sentResult.email}</span> has been saved and delivered to our team.
              </p>
              <div className="p-3 rounded-xl bg-[#FAF4DF]/60 border border-[#E5CE8B] text-left text-xs text-stone-700">
                {sentResult.message}
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSentResult(null);
                    setEmail('');
                  }}
                  className="flex-1 py-2.5 rounded-lg bg-[#064E2B] hover:bg-[#054424] text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
                {onOpenWhatsApp && (
                  <button
                    type="button"
                    onClick={onOpenWhatsApp}
                    className="flex-1 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Desk</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {errorMsg}
                </div>
              )}

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5 text-[#064E2B]" />
                  <span>Email</span>
                </label>
                <input
                  id="contact-email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B] focus:ring-2 focus:ring-[#064E2B]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-password"
                  className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-[#064E2B]" />
                  <span>Password</span>
                </label>
                <div className="relative">
                  <input
                    id="contact-password"
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-11 pl-3.5 pr-10 rounded-lg border border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B] focus:ring-2 focus:ring-[#064E2B]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-[#064E2B] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#064E2B]" />
                  <span>Message</span>
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full p-3.5 rounded-lg border border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#064E2B] focus:ring-2 focus:ring-[#064E2B]/15"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full py-3 rounded-lg bg-[#064E2B] hover:bg-[#054424] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{sending ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
