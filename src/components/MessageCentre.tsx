import { useEffect, useRef, useState } from 'react';
import { useAuth, useMessaging, useToast } from '../lib/context';
import { configured, sb, timeLabel } from '../lib/supabase';
import { Reveal, SectionHead } from './ui';

export default function MessageCentre() {
  const { user, isAdmin, signOut } = useAuth();
  const m = useMessaging();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState(
    configured
      ? 'First time here? Create an account. You may need to confirm your email.'
      : 'Setup needed: add your Supabase Project URL and Publishable key in this HTML file, then publish it again.',
  );
  const [reply, setReply] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [subject, setSubject] = useState('');
  const [first, setFirst] = useState('');
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) setStatus(isAdmin ? 'Signed in as admin.' : 'Signed in.');
  }, [user, isAdmin]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [m.messages]);

  const login = async () => {
    if (!sb) return;
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setStatus(error ? error.message : 'Signed in. Loading inbox...');
  };
  const signup = async () => {
    if (!sb) return;
    if (password.length < 8) return setStatus('Choose a password with at least 8 characters.');
    const { data, error } = await sb.auth.signUp({ email: email.trim(), password });
    setStatus(error ? error.message : data.session ? 'Account created. You are signed in.' : 'Account created. Check your email to confirm, then sign in.');
  };
  const logout = async () => {
    await signOut();
    setPassword('');
    setStatus('Signed out.');
  };
  const sendReply = async () => {
    if (await m.send(reply, file)) {
      setReply('');
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  };
  const startConv = async () => {
    if (!first.trim()) return toast('Write your first message.');
    if (await m.start(subject.trim(), first.trim())) {
      setSubject('');
      setFirst('');
    }
  };

  return (
    <div id="live-messages">
      <SectionHead eyebrow="Private message centre" title="Messages & replies">
        Sign in with your email to keep your conversation available when you return.
      </SectionHead>
      <div className="contact-layout msg-layout">
        <Reveal className="card contact-panel">
          <h3>Secure sign in</h3>
          <div className="field">
            <label htmlFor="authEmail">Email address</label>
            <input id="authEmail" type="email" autoComplete="email" placeholder="you@example.com" maxLength={150} value={email} disabled={!!user}
              onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="authPassword">Password</label>
            <input id="authPassword" type="password" autoComplete="current-password" placeholder="At least 8 characters" minLength={8} value={password} disabled={!!user}
              onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !user && login()} />
          </div>
          <div className="actions">
            {!user && <button className="btn" type="button" disabled={!configured} onClick={login}>Sign in</button>}
            {!user && <button className="btn secondary" type="button" disabled={!configured} onClick={signup}>Create visitor account</button>}
            {user && <button className="btn secondary" type="button" onClick={logout}>Sign out</button>}
          </div>
          <p className="hint" role="status">{status}</p>
          <div className="notice">
            Use your own email and password. Never share them with anyone. Admin access is controlled by Supabase, not by a password written in this page.
          </div>
        </Reveal>

        <Reveal className="card form-panel inbox" delay={0.08}>
          <div className="inbox-head">
            <h3>Your inbox</h3>
            <button className="btn secondary" type="button" disabled={!user} onClick={m.refresh}>Refresh</button>
          </div>
          <p className="hint" id="inboxIntro">{m.intro}</p>

          <div className="messenger">
            <div className="conv-col">
              <div id="conversationList">
                {user && !m.conversations.length && <p className="hint">No conversations yet.</p>}
                {m.conversations.map((c) => (
                  <button key={c.id} type="button" className={`inbox-item${m.selectedId === c.id ? ' active' : ''}`} onClick={() => m.open(c.id)}>
                    <b>{c.subject || 'Conversation'}</b>
                    <small>{isAdmin ? 'Visitor: ' + c.visitor_id : 'Started: ' + timeLabel(c.created_at)}</small>
                  </button>
                ))}
              </div>

              {user && !isAdmin && (
                <div id="newConversation" className="new-conv">
                  <div className="field">
                    <label htmlFor="subjectText">Message subject</label>
                    <input id="subjectText" maxLength={120} placeholder="e.g. Website project" value={subject} onChange={(e) => setSubject(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="firstMessage">Your message</label>
                    <textarea id="firstMessage" maxLength={4000} placeholder="Tell me what you need..." value={first} onChange={(e) => setFirst(e.target.value)} />
                  </div>
                  <button className="btn" type="button" onClick={startConv}>Start conversation</button>
                </div>
              )}
            </div>

            {m.selectedId && (
              <div id="threadPanel" className="thread">
                <div className="thread-head">
                  <h3 id="threadTitle">{m.subject}</h3>
                  <button className="btn secondary" type="button" onClick={m.removeConversation}>Delete conversation</button>
                </div>
                <div id="chatLog" className="chatlog" aria-live="polite" ref={logRef}>
                  {m.messages.length === 0 && <p className="hint">No messages yet.</p>}
                  {m.messages.map((x) => {
                    const mine = x.sender_id === user?.id;
                    return (
                      <div key={x.id} className={`bubble${mine ? ' me' : ''}`}>
                        <div>{x.body || ''}</div>
                        {x.attachment_path && (
                          <p><button type="button" className="btn secondary" onClick={() => m.download(x)}>Download {x.attachment_name || 'attachment'}</button></p>
                        )}
                        <div className="hint">{mine ? 'You' : isAdmin ? 'Visitor' : 'Build with M.A.N'} · {timeLabel(x.created_at)}</div>
                        {isAdmin && <button type="button" className="btn secondary tiny" onClick={() => m.removeMessage(x.id)}>Delete message</button>}
                      </div>
                    );
                  })}
                </div>
                <div className="field">
                  <label htmlFor="replyText">Write a message</label>
                  <textarea id="replyText" placeholder="Type your message..." maxLength={4000} value={reply} onChange={(e) => setReply(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="messageFile">Attach a file (optional, max 10 MB)</label>
                  <input id="messageFile" type="file" ref={fileRef} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                </div>
                <div className="actions"><button className="btn" type="button" onClick={sendReply}>Send message / file</button></div>
                <p className="hint">Messages are stored in Supabase. Refresh the inbox to see new replies.</p>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
