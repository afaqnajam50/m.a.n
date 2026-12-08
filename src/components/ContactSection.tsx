import { useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MessageSquare, Paperclip, RefreshCw, Send, Trash2 } from 'lucide-react';
import { MEDIA_ASSETS, SOCIAL_LINKS } from '../data/portfolioData';
import { useScrollStage } from '../hooks/useScrollStage';
import { validateAttachmentFile, validateAuthInput } from '../utils/portfolioLogic';
import { SectionVideoBackground } from './SectionVideoBackground';

export interface ConversationRecord {
  id: string;
  visitor_id: string;
  subject: string;
  created_at: string;
}

export interface MessageRecord {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
  attachment_name?: string | null;
  attachment_path?: string | null;
}

interface ContactSectionProps {
  videosEnabled: boolean;
  configured: boolean;
  currentUserId: string | null;
  isAdmin: boolean;
  authStatus: string;
  inboxIntro: string;
  conversations: ConversationRecord[];
  selectedConversationId: string | null;
  selectedConversationSubject: string;
  messages: MessageRecord[];
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onRefreshInbox: () => Promise<void>;
  onOpenThread: (id: string) => Promise<void>;
  onStartConversation: (subject: string, body: string) => Promise<void>;
  onSendMessage: (body: string, file: File | null) => Promise<boolean>;
  onDownloadAttachment: (message: MessageRecord) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onDeleteConversation: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const TEXT_SHADOW = '[text-shadow:0_2px_12px_rgba(0,0,0,0.98),0_0_24px_rgba(4,8,18,0.92)]';

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return '';
  }
}

export function ContactSection({
  videosEnabled,
  configured,
  currentUserId,
  isAdmin,
  authStatus,
  inboxIntro,
  conversations,
  selectedConversationId,
  selectedConversationSubject,
  messages,
  onSignIn,
  onSignUp,
  onSignOut,
  onRefreshInbox,
  onOpenThread,
  onStartConversation,
  onSendMessage,
  onDownloadAttachment,
  onDeleteMessage,
  onDeleteConversation,
  onNotify,
}: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useScrollStage(sectionRef);
  const [copiedRepo, setCopiedRepo] = useState(false);

  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [localAuthError, setLocalAuthError] = useState('');

  const [subjectText, setSubjectText] = useState('');
  const [firstMessage, setFirstMessage] = useState('');
  const [replyText, setReplyText] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmConvDelete, setConfirmConvDelete] = useState(false);
  const [confirmMsgId, setConfirmMsgId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Quick Inquiry / Email Notification Form state
  const [quickName, setQuickName] = useState('');
  const [quickEmail, setQuickEmail] = useState('');
  const [quickSubject, setQuickSubject] = useState('');
  const [quickMessage, setQuickMessage] = useState('');
  const [quickStatus, setQuickStatus] = useState('');

  const handleCopyRepo = () => {
    navigator.clipboard?.writeText(SOCIAL_LINKS.githubRepo).catch(() => {});
    setCopiedRepo(true);
    window.setTimeout(() => setCopiedRepo(false), 1800);
  };

  const handleAuthSubmit = async (mode: 'signin' | 'signup') => {
    const check = validateAuthInput(authEmail, authPassword, mode === 'signup');
    if (!check.valid) {
      setLocalAuthError(check.error || 'Invalid credentials.');
      return;
    }
    setLocalAuthError('');
    setBusy(true);
    try {
      if (mode === 'signin') {
        await onSignIn(authEmail.trim(), authPassword);
      } else {
        await onSignUp(authEmail.trim(), authPassword);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleStartConversation = async (e: FormEvent) => {
    e.preventDefault();
    if (!firstMessage.trim()) {
      onNotify('Write your first message.');
      return;
    }
    setBusy(true);
    try {
      await onStartConversation(subjectText.trim() || 'New conversation', firstMessage.trim());
      setSubjectText('');
      setFirstMessage('');
    } finally {
      setBusy(false);
    }
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() && !attachmentFile) {
      onNotify('Write a message or attach a file first.');
      return;
    }
    const fileCheck = validateAttachmentFile(attachmentFile);
    if (!fileCheck.valid) {
      onNotify(fileCheck.error || 'Attachment too large.');
      return;
    }
    setBusy(true);
    try {
      const ok = await onSendMessage(replyText.trim(), attachmentFile);
      if (ok) {
        setReplyText('');
        setAttachmentFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } finally {
      setBusy(false);
    }
  };

  const handleQuickInquiry = (e: FormEvent) => {
    e.preventDefault();
    if (!quickName.trim() || !quickEmail.trim() || !quickMessage.trim()) {
      setQuickStatus('Please complete your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quickEmail.trim())) {
      setQuickStatus('Please enter a valid email address.');
      return;
    }
    if (currentUserId && !isAdmin) {
      setQuickStatus(
        'Inquiry copied into Start a new conversation below — click Start conversation to send it.'
      );
    } else if (isAdmin) {
      setQuickStatus('Inquiry copied below. Admin accounts reply to visitor conversations in Your Inbox.');
    } else {
      setQuickStatus(
        'Inquiry prepared. Sign in below to send it directly to the Private Message Centre for persistent replies.'
      );
      setAuthEmail(quickEmail.trim());
    }
    setSubjectText(quickSubject.trim() || `Project inquiry from ${quickName.trim()}`);
    setFirstMessage(`From: ${quickName.trim()} (${quickEmail.trim()})\n\n${quickMessage.trim()}`);
    onNotify('Inquiry copied to the Private Message Centre below.');
    document.getElementById('live-messages')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      data-scroll-progress={progress.toFixed(2)}
      className="relative overflow-x-clip border-b border-slate-200 py-16 sm:py-24"
    >
      <SectionVideoBackground
        sectionId="contact"
        src={MEDIA_ASSETS.videos.contact}
        enabled={videosEnabled}
        scrollProgress={progress}
      />

      <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6">
        <div
          className="max-w-2xl mb-10 will-change-transform"
          style={{ transform: `translate3d(0, ${(-progress * 16).toFixed(1)}px, 0)` }}
        >
          <p className={`text-xs font-semibold text-[#FACC15] ${TEXT_SHADOW}`}>
            Get in touch
          </p>
          <h2 className={`mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance ${TEXT_SHADOW}`}>
            Have an idea? Let&apos;s talk.
          </h2>
          <p className={`mt-3 text-base text-slate-100 ${TEXT_SHADOW}`}>
            Prepare an inquiry or use the secure Private Message Centre below to sign in, start a conversation, and return later to read replies.
          </p>
        </div>

        {/* Top Contact Details + Quick Inquiry Composer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 sm:p-7 shadow-md backdrop-blur-md flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
                Contact details
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-200">
                Message me through the Private Message Centre or visit my GitHub profile.
              </p>

              <dl className="mt-6 divide-y divide-slate-200 dark:divide-white/15 text-sm">
                <div className="py-3.5">
                  <dt className="font-semibold text-[#0F172A] dark:text-white">Email &amp; Replies</dt>
                  <dd className="mt-0.5 text-slate-600 dark:text-slate-200">
                    Use the private message centre below
                  </dd>
                </div>
                <div className="py-3.5">
                  <dt className="font-semibold text-[#0F172A] dark:text-white">GitHub Repository</dt>
                  <dd className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-white/20 bg-slate-50 dark:bg-black/30 px-3 py-2">
                    <a
                      href={SOCIAL_LINKS.githubRepo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#0055FF] dark:text-[#93C5FD] hover:underline truncate"
                    >
                      <span className="truncate">github.com/afaqnajam50/Build-with-M.A.N</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyRepo}
                      aria-label="Copy GitHub repository link"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 dark:border-white/20 bg-white dark:bg-[#07101F] text-slate-700 dark:text-slate-200 hover:border-[#0055FF] hover:text-[#0055FF] shrink-0 cursor-pointer"
                    >
                      {copiedRepo ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </dd>
                </div>
                <div className="py-3.5">
                  <dt className="font-semibold text-[#0F172A] dark:text-white">Availability</dt>
                  <dd className="mt-0.5 text-slate-600 dark:text-slate-200">
                    Open to learning and suitable projects
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6">
              <a
                href="#live-messages"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                <MessageSquare className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                <span>Open Message Centre</span>
              </a>
            </div>
          </div>

          <form
            onSubmit={handleQuickInquiry}
            noValidate
            className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 sm:p-7 shadow-md backdrop-blur-md"
          >
            <h3 className="font-display text-xl font-bold text-[#0F172A] dark:text-white">
              Quick project inquiry
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-200">
              Draft your inquiry here and route it straight into your persistent Supabase thread.
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="quickName" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Your name
                </label>
                <input
                  id="quickName"
                  type="text"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#0055FF] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="quickEmail" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Your email
                </label>
                <input
                  id="quickEmail"
                  type="email"
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#0055FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="quickSubject" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Subject
              </label>
              <input
                id="quickSubject"
                type="text"
                value={quickSubject}
                onChange={(e) => setQuickSubject(e.target.value)}
                placeholder="Website development or software tool"
                className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#0055FF] focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="quickMessage" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1.5">
                Project details
              </label>
              <textarea
                id="quickMessage"
                rows={3}
                value={quickMessage}
                onChange={(e) => setQuickMessage(e.target.value)}
                placeholder="Tell me about your website or software idea..."
                className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#0055FF] focus:outline-none"
              />
            </div>

            {quickStatus && (
              <p role="status" className="mt-3 text-xs font-semibold text-[#0055FF] dark:text-[#FACC15]">
                {quickStatus}
              </p>
            )}

            <div className="mt-5">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                <Mail className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                <span>Send via Message Centre</span>
              </button>
            </div>
          </form>
        </div>

        {/* PRIVATE MESSAGE CENTRE */}
        <div id="live-messages" className="pt-8 border-t border-white/25">
          <div className="max-w-2xl mb-6">
            <p className={`text-xs font-semibold text-[#FACC15] ${TEXT_SHADOW}`}>
              Private message centre
            </p>
            <h3 className={`mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white ${TEXT_SHADOW}`}>
              Messages &amp; replies
            </h3>
            <p className={`mt-2 text-sm text-slate-100 ${TEXT_SHADOW}`}>
              Sign in with your email to keep your conversation available when you return.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Visitor Auth Column */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 shadow-md backdrop-blur-md">
              <h4 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                Secure sign in
              </h4>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="authEmail" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Email address
                  </label>
                  <input
                    id="authEmail"
                    type="email"
                    autoComplete="email"
                    maxLength={150}
                    disabled={!configured || Boolean(currentUserId)}
                    value={authEmail}
                    onChange={(e) => {
                      setAuthEmail(e.target.value);
                      if (localAuthError) setLocalAuthError('');
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 disabled:opacity-60 focus:border-[#0055FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="authPassword" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1.5">
                    Password
                  </label>
                  <input
                    id="authPassword"
                    type="password"
                    autoComplete="current-password"
                    minLength={8}
                    disabled={!configured || Boolean(currentUserId)}
                    value={authPassword}
                    onChange={(e) => {
                      setAuthPassword(e.target.value);
                      if (localAuthError) setLocalAuthError('');
                    }}
                    placeholder="At least 8 characters"
                    className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 disabled:opacity-60 focus:border-[#0055FF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {!currentUserId ? (
                  <>
                    <button
                      type="button"
                      disabled={!configured || busy}
                      onClick={() => handleAuthSubmit('signin')}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-4 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      Sign in
                    </button>
                    <button
                      type="button"
                      disabled={!configured || busy}
                      onClick={() => handleAuthSubmit('signup')}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#FACC15] hover:bg-[#EAB308] px-4 py-2 text-xs font-bold text-[#0F172A] transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      Create visitor account
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-semibold text-[#0F172A] cursor-pointer"
                  >
                    Sign out
                  </button>
                )}
              </div>

              {localAuthError && (
                <p role="alert" className="mt-3 text-xs font-medium text-rose-600">
                  {localAuthError}
                </p>
              )}

              <p role="status" className="mt-3 text-xs text-slate-600 dark:text-slate-300">
                {authStatus}
              </p>

              <div className="mt-4 rounded-xl border border-[#FACC15] bg-[#FEF9C3] p-3.5 text-xs font-medium text-[#0F172A]">
                Use your own email and password. Never share them with anyone. Admin access is controlled by Supabase, not by a password written in this page.
              </div>
            </div>

            {/* Inbox & Thread Column */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 shadow-md backdrop-blur-md">
              <div className="flex items-center justify-between gap-4">
                <h4 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                  Your inbox
                </h4>
                <button
                  type="button"
                  disabled={!configured || !currentUserId}
                  onClick={onRefreshInbox}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/20 bg-slate-50 dark:bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#0F172A] dark:text-white disabled:opacity-40 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-[#0055FF] dark:text-[#FACC15]" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
              </div>

              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{inboxIntro}</p>

              {currentUserId && (
                <div className="mt-4 space-y-2.5">
                  {conversations.length === 0 ? (
                    <p className="text-xs text-slate-600 dark:text-slate-300">No conversations yet.</p>
                  ) : (
                    conversations.map((c) => (
                      <div
                        key={c.id}
                        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${
                          selectedConversationId === c.id
                            ? 'border-[#0055FF] bg-blue-50/70 dark:bg-black/35'
                            : 'border-slate-200 bg-slate-50/80 dark:border-white/20 dark:bg-black/20'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                            {c.subject || 'Conversation'}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {isAdmin
                              ? `Visitor: ${c.visitor_id}`
                              : `Started: ${formatTime(c.created_at)}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenThread(c.id)}
                          className="rounded-lg bg-[#0055FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0044CC] cursor-pointer"
                        >
                          Open conversation
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {currentUserId && selectedConversationId && (
                <div className="mt-6 pt-5 border-t border-slate-200 dark:border-white/15">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h5 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                      {selectedConversationSubject || 'Conversation'}
                    </h5>
                    {confirmConvDelete ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            setConfirmConvDelete(false);
                            await onDeleteConversation();
                          }}
                          className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                        >
                          Confirm delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmConvDelete(false)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmConvDelete(true)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete conversation</span>
                      </button>
                    )}
                  </div>

                  <div
                    aria-live="polite"
                    className="max-h-72 overflow-y-auto space-y-2.5 rounded-xl border border-slate-200 dark:border-white/20 bg-slate-50 dark:bg-black/35 p-3.5"
                  >
                    {messages.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-300">No messages yet.</p>
                    ) : (
                      messages.map((m) => {
                        const isMine = m.sender_id === currentUserId;
                        return (
                          <div
                            key={m.id}
                            className={`rounded-xl p-3 text-sm ${
                              isMine
                                ? 'ml-6 bg-[#0055FF] text-white'
                                : 'mr-6 bg-white dark:bg-[#0B172C] border border-slate-200 dark:border-white/15 text-[#0F172A] dark:text-white'
                            }`}
                          >
                            {m.body && <p className="whitespace-pre-wrap">{m.body}</p>}
                            {m.attachment_path && (
                              <button
                                type="button"
                                onClick={() => onDownloadAttachment(m)}
                                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#FACC15] px-2.5 py-1 text-xs font-bold text-[#0F172A] cursor-pointer"
                              >
                                <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Download {m.attachment_name || 'attachment'}</span>
                              </button>
                            )}
                            <div
                              className={`mt-1.5 flex items-center justify-between gap-2 text-[11px] ${
                                isMine ? 'text-blue-100' : 'text-slate-500 dark:text-slate-300'
                              }`}
                            >
                              <span>
                                {isMine ? 'You' : isAdmin ? 'Visitor' : 'Build with M.A.N'} ·{' '}
                                {formatTime(m.created_at)}
                              </span>
                              {isAdmin && (
                                confirmMsgId === m.id ? (
                                  <span className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        setConfirmMsgId(null);
                                        await onDeleteMessage(m.id);
                                      }}
                                      className="font-semibold text-rose-500 hover:underline cursor-pointer"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmMsgId(null)}
                                      className="hover:underline cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmMsgId(m.id)}
                                    className="text-rose-500 hover:underline cursor-pointer"
                                  >
                                    Delete message
                                  </button>
                                )
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form onSubmit={handleSendReply} className="mt-4 space-y-3">
                    <div>
                      <label htmlFor="replyText" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1">
                        Write a message
                      </label>
                      <textarea
                        id="replyText"
                        rows={3}
                        maxLength={4000}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type your message..."
                        className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#0055FF] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="messageFile" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1">
                        Attach a file (optional, max 10 MB)
                      </label>
                      <input
                        ref={fileInputRef}
                        id="messageFile"
                        type="file"
                        onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
                        className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border file:border-slate-300 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#0F172A]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-5 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
                      <span>Send message / file</span>
                    </button>
                  </form>
                </div>
              )}

              {currentUserId && !isAdmin && (
                <form
                  onSubmit={handleStartConversation}
                  className="mt-6 pt-5 border-t border-slate-200 dark:border-white/15 space-y-3"
                >
                  <h5 className="font-display text-base font-bold text-[#0F172A] dark:text-white">
                    Start a new conversation
                  </h5>
                  <div>
                    <label htmlFor="subjectText" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1">
                      Message subject
                    </label>
                    <input
                      id="subjectText"
                      maxLength={120}
                      value={subjectText}
                      onChange={(e) => setSubjectText(e.target.value)}
                      placeholder="e.g. Website project"
                      className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#0055FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="firstMessage" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1">
                      Your message
                    </label>
                    <textarea
                      id="firstMessage"
                      rows={3}
                      maxLength={4000}
                      value={firstMessage}
                      onChange={(e) => setFirstMessage(e.target.value)}
                      placeholder="Tell me what you need..."
                      className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#0055FF] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-5 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    <span>Start conversation</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          <details className="mt-6 rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-5 text-sm text-slate-600 dark:text-slate-100 shadow-sm backdrop-blur-md">
            <summary className="cursor-pointer font-display font-semibold text-[#0F172A] dark:text-white">
              Admin inbox / setup notes (site owner)
            </summary>
            <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-200">
              <p>
                Visitors cannot upload or change profile photos, gallery images or projects. Only the Supabase admin account can use the Admin Panel to publish images and projects.
              </p>
              <p>
                Two-way conversations use Supabase Auth + Database + Row Level Security (RLS), using only the Supabase project URL and publishable key in browser code.
              </p>
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
