import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { sb, safeName, type Asset, type Conversation, type DbProject, type Message } from './supabase';

/* ---------- Toast ---------- */
type ToastFn = (s: string) => void;
const ToastCtx = createContext<ToastFn>(() => {});
export const useToast = () => useContext(ToastCtx);

/* ---------- Auth ---------- */
type AuthState = { user: User | null; isAdmin: boolean; ready: boolean; signOut: () => Promise<void> };
const AuthCtx = createContext<AuthState>({ user: null, isAdmin: false, ready: false, signOut: async () => {} });
export const useAuth = () => useContext(AuthCtx);

/* ---------- Portfolio data (profile photo, gallery, projects) ---------- */
type PortfolioState = {
  profileUrl: string | null;
  profileTitle: string | null;
  gallery: Asset[];
  projects: DbProject[];
  reload: () => Promise<void>;
};
const PortfolioCtx = createContext<PortfolioState>({ profileUrl: null, profileTitle: null, gallery: [], projects: [], reload: async () => {} });
export const usePortfolio = () => useContext(PortfolioCtx);

/* ---------- Messaging ---------- */
type MessagingState = {
  conversations: Conversation[];
  selectedId: string | null;
  subject: string;
  messages: Message[];
  intro: string;
  refresh: () => Promise<void>;
  open: (id: string) => Promise<void>;
  close: () => void;
  start: (subject: string, body: string) => Promise<boolean>;
  send: (text: string, file?: File | null) => Promise<boolean>;
  removeMessage: (id: string) => Promise<void>;
  removeConversation: () => Promise<void>;
  download: (m: Message) => Promise<void>;
};
const MsgCtx = createContext<MessagingState | null>(null);
export const useMessaging = () => {
  const c = useContext(MsgCtx);
  if (!c) throw new Error('MessagingProvider missing');
  return c;
};

export function AppProviders({ children }: { children: ReactNode }) {
  const [toastText, setToastText] = useState('');
  const toastTimer = useRef<number>(0);
  const toast = useCallback<ToastFn>((s) => {
    setToastText(s);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastText(''), 4200);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      <AuthProvider>
        <PortfolioProvider>
          <MessagingProvider>{children}</MessagingProvider>
        </PortfolioProvider>
      </AuthProvider>
      <div className={`toast${toastText ? ' show' : ''}`} id="toast" role="status">
        {toastText}
      </div>
    </ToastCtx.Provider>
  );
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!sb) {
      setReady(true);
      return;
    }
    let alive = true;
    sb.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    await sb?.auth.signOut();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isAdmin: user?.app_metadata?.role === 'admin', ready, signOut }),
    [user, ready, signOut],
  );
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

function PortfolioProvider({ children }: { children: ReactNode }) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [projects, setProjects] = useState<DbProject[]>([]);

  const reload = useCallback(async () => {
    if (!sb) return;
    const a = await sb.from('portfolio_assets').select('id,title,asset_type,public_url,created_at').order('created_at', { ascending: false });
    if (a.error) console.warn('Portfolio assets not loaded:', a.error.message);
    setAssets((a.data as Asset[]) || []);
    const p = await sb.from('portfolio_projects').select('id,title,description,live_url,image_url,tags,created_at').order('created_at', { ascending: false });
    if (p.error) console.warn('Projects not loaded. Run the project SQL setup:', p.error.message);
    else setProjects((p.data as DbProject[]) || []);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const profile = assets.find((a) => a.asset_type === 'profile');
  const profileUrl = profile?.public_url || null;

  // Keep the Person JSON-LD in sync with the uploaded profile photo.
  useEffect(() => {
    if (!profileUrl) return;
    const node = [...document.querySelectorAll('script[type="application/ld+json"]')].find((s) => {
      try {
        return JSON.parse(s.textContent || '')['@type'] === 'Person';
      } catch {
        return false;
      }
    });
    if (node) {
      try {
        const obj = JSON.parse(node.textContent || '');
        obj.image = profileUrl;
        node.textContent = JSON.stringify(obj);
      } catch {
        /* ignore */
      }
    }
  }, [profileUrl]);

  const value = useMemo(
    () => ({
      profileUrl,
      profileTitle: profile?.title ?? null,
      gallery: assets.filter((a) => a.asset_type === 'gallery'),
      projects,
      reload,
    }),
    [assets, projects, profileUrl, profile?.title, reload],
  );
  return <PortfolioCtx.Provider value={value}>{children}</PortfolioCtx.Provider>;
}

function MessagingProvider({ children }: { children: ReactNode }) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [subject, setSubject] = useState('Conversation');
  const [messages, setMessages] = useState<Message[]>([]);
  const knownConv = useRef<Set<string>>(new Set());
  const knownMsg = useRef<Set<string>>(new Set());
  const initialized = useRef(false);
  const busy = useRef(false);
  const selRef = useRef<string | null>(null);
  selRef.current = selectedId;

  const intro = !user ? 'Sign in to view your conversations.' : isAdmin ? 'Admin inbox — conversations from all visitors.' : 'Your saved conversations.';

  const loadMessages = useCallback(
    async (id: string | null = selRef.current) => {
      if (!sb || !user || !id) return;
      const { data: ownerCheck, error: ownerError } = await sb.from('conversations').select('id,visitor_id').eq('id', id).maybeSingle();
      if (ownerError || !ownerCheck || (!isAdmin && ownerCheck.visitor_id !== user.id)) {
        setSelectedId(null);
        return;
      }
      const { data, error } = await sb
        .from('messages')
        .select('id,sender_id,body,created_at,attachment_name,attachment_path')
        .eq('conversation_id', id)
        .order('created_at', { ascending: true });
      if (error) {
        toast('Could not load messages: ' + error.message);
        return;
      }
      const list = (data as Message[]) || [];
      if (initialized.current && list.some((m) => !knownMsg.current.has(m.id) && m.sender_id !== user.id)) {
        toast(isAdmin ? 'New message from a visitor.' : 'You have a new reply from Build with M.A.N.');
      }
      list.forEach((m) => knownMsg.current.add(m.id));
      setMessages(list);
    },
    [user, isAdmin, toast],
  );

  const refresh = useCallback(async () => {
    if (!sb || !user) return;
    let q = sb.from('conversations').select('id, visitor_id, subject, created_at');
    if (!isAdmin) q = q.eq('visitor_id', user.id);
    const { data, error } = await q.order('created_at', { ascending: false });
    if (error) {
      toast('Could not load inbox: ' + error.message);
      return;
    }
    const list = (data as Conversation[]) || [];
    if (initialized.current && isAdmin && list.some((c) => !knownConv.current.has(c.id))) {
      toast('New visitor message/conversation received. Inbox updated.');
    }
    knownConv.current = new Set(list.map((c) => c.id));
    initialized.current = true;
    setConversations(list);
    const sel = list.find((c) => c.id === selRef.current);
    if (sel) setSubject(sel.subject || 'Conversation');
  }, [user, isAdmin, toast]);

  const open = useCallback(
    async (id: string) => {
      if (!sb || !user) return;
      let q = sb.from('conversations').select('id,subject,visitor_id').eq('id', id);
      if (!isAdmin) q = q.eq('visitor_id', user.id);
      const { data: conv, error } = await q.single();
      if (error || !conv) {
        setSelectedId(null);
        toast('Conversation nahi mil saki ya access allowed nahi.');
        return;
      }
      selRef.current = id;
      setSelectedId(id);
      setSubject(conv.subject || 'Conversation');
      await loadMessages(id);
    },
    [user, isAdmin, toast, loadMessages],
  );

  const close = useCallback(() => {
    setSelectedId(null);
    setMessages([]);
  }, []);

  // Reset when the user changes; load inbox on sign-in.
  useEffect(() => {
    knownConv.current.clear();
    knownMsg.current.clear();
    initialized.current = false;
    setConversations([]);
    setSelectedId(null);
    setMessages([]);
    if (user) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, isAdmin]);

  // Poll the saved inbox so new conversations and replies appear without a manual refresh.
  useEffect(() => {
    if (!user) return;
    const t = window.setInterval(async () => {
      if (busy.current || document.hidden) return;
      busy.current = true;
      try {
        await refresh();
        if (selRef.current) await loadMessages();
      } finally {
        busy.current = false;
      }
    }, 12000);
    return () => window.clearInterval(t);
  }, [user, refresh, loadMessages]);

  const start = useCallback(
    async (subj: string, body: string) => {
      if (!sb || !user) return false;
      const { data: conv, error } = await sb.from('conversations').insert({ visitor_id: user.id, subject: subj || 'New conversation' }).select('id').single();
      if (error || !conv) {
        toast('Could not start conversation: ' + (error?.message ?? ''));
        return false;
      }
      const { error: me } = await sb.from('messages').insert({ conversation_id: conv.id, sender_id: user.id, body });
      if (me) {
        toast('Conversation created but message failed: ' + me.message);
        return false;
      }
      await refresh();
      await open(conv.id);
      toast('Conversation started.');
      return true;
    },
    [user, refresh, open, toast],
  );

  const send = useCallback(
    async (text: string, file?: File | null) => {
      if (!sb || !user || !selRef.current) return false;
      const id = selRef.current;
      text = text.trim();
      if (!text && !file) {
        toast('Message likho ya file select karo.');
        return false;
      }
      let attachment_name: string | null = null;
      let attachment_path: string | null = null;
      if (file) {
        if (file.size > 10 * 1024 * 1024) {
          toast('File 10 MB se chhoti honi chahiye.');
          return false;
        }
        attachment_name = file.name;
        attachment_path = `${id}/${user.id}/${Date.now()}-${safeName(file.name)}`;
        const { error } = await sb.storage.from('message-files').upload(attachment_path, file, { upsert: false });
        if (error) {
          toast('File upload failed: ' + error.message);
          return false;
        }
      }
      const { error } = await sb.from('messages').insert({ conversation_id: id, sender_id: user.id, body: text || '', attachment_name, attachment_path });
      if (error) {
        toast('Message send nahi hua: ' + error.message);
        return false;
      }
      await loadMessages(id);
      toast('Message sent.');
      return true;
    },
    [user, loadMessages, toast],
  );

  const removeMessage = useCallback(
    async (id: string) => {
      if (!sb || !confirm('Is message ko delete karna hai?')) return;
      const { error } = await sb.from('messages').delete().eq('id', id);
      if (error) {
        toast('Message delete nahi hua: ' + error.message);
        return;
      }
      await loadMessages();
      toast('Message deleted.');
    },
    [loadMessages, toast],
  );

  const removeConversation = useCallback(async () => {
    if (!sb || !selRef.current || !confirm('Puri conversation aur uske messages delete karne hain?')) return;
    const { error } = await sb.from('conversations').delete().eq('id', selRef.current);
    if (error) {
      toast('Conversation delete nahi hui: ' + error.message);
      return;
    }
    close();
    await refresh();
    toast('Conversation deleted.');
  }, [close, refresh, toast]);

  const download = useCallback(
    async (m: Message) => {
      if (!sb || !m.attachment_path) return;
      const { data, error } = await sb.storage.from('message-files').createSignedUrl(m.attachment_path, 60);
      if (error || !data) {
        toast('File download error: ' + (error?.message ?? ''));
        return;
      }
      window.open(data.signedUrl, '_blank', 'noopener');
    },
    [toast],
  );

  const value: MessagingState = {
    conversations, selectedId, subject, messages, intro,
    refresh, open, close, start, send, removeMessage, removeConversation, download,
  };
  return <MsgCtx.Provider value={value}>{children}</MsgCtx.Provider>;
}
