import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BUILT_IN_PROJECTS,
  DEFAULT_GALLERY_ITEMS,
  MEDIA_ASSETS,
  type GalleryItem,
  type PortfolioProject,
} from './data/portfolioData';
import { getSupabaseClient, isSupabaseConfigured } from './lib/supabaseClient';
import {
  parseSkillTags,
  resolvePerformanceBudget,
  sanitizeFilename,
  type PerformanceMode,
} from './utils/portfolioLogic';
import { LoadingScreen } from './components/LoadingScreen';
import { ThreeCanvas, type ScenePreset } from './components/ThreeCanvas';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSkillsServices } from './components/AboutSkillsServices';
import { ProjectsGallerySection, type SoftwareDownloadItem } from './components/ProjectsGallerySection';
import {
  ContactSection,
  type ConversationRecord,
  type MessageRecord,
} from './components/ContactSection';
import { AdminSection, type AdminAssetItem, type AdminProjectItem } from './components/AdminSection';
import { ControlDock } from './components/ControlDock';
import { Footer } from './components/Footer';
import { OnThisPageNav } from './components/OnThisPageNav';
import { ScrollHUD } from './components/ScrollHUD';
import { VideoAudioProvider, useVideoAudio } from './context/VideoAudioContext';

gsap.registerPlugin(ScrollTrigger);

function PortfolioShell() {
  const { unlockAudio } = useVideoAudio();
  const configured = isSupabaseConfigured();
  const sb = useMemo(() => getSupabaseClient(), []);

  // Intro loading screen (skipped immediately if ?autostart=1)
  const [showLoader, setShowLoader] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') !== '1';
  });

  // Theme & 3D performance controls (default crisp White/Blue/Yellow Mobbin palette)
  const [isDark, setIsDark] = useState(false);
  const [perfMode, setPerfMode] = useState<PerformanceMode>('auto');
  const [scenePreset, setScenePreset] = useState<ScenePreset>('orbit');
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Portfolio public data state
  const [profileImageUrl, setProfileImageUrl] = useState<string>(MEDIA_ASSETS.images.profileFallback);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState<string | null>(null);
  const [profilePreviewTitle, setProfilePreviewTitle] = useState('No Supabase profile image uploaded yet');
  const [profilePreviewStatus, setProfilePreviewStatus] = useState(
    'The website is showing the local profile photo.'
  );
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);
  const [dbProjects, setDbProjects] = useState<PortfolioProject[]>([]);
  const [softwareList, setSoftwareList] = useState<SoftwareDownloadItem[]>([]);

  // Auth & messaging state
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authStatus, setAuthStatus] = useState(
    'First time here? Create an account. You may need to confirm your email.'
  );
  const [adminStatus, setAdminStatus] = useState('Sign in with your existing Supabase admin user.');
  const [conversations, setConversations] = useState<ConversationRecord[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [selectedConversationSubject, setSelectedConversationSubject] = useState('Conversation');
  const [messages, setMessages] = useState<MessageRecord[]>([]);

  // Admin lists
  const [adminAssets, setAdminAssets] = useState<AdminAssetItem[]>([]);
  const [adminProjects, setAdminProjects] = useState<AdminProjectItem[]>([]);

  // Toast feedback
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number>(0);

  const knownConvIdsRef = useRef<Set<string>>(new Set());
  const knownMsgIdsRef = useRef<Set<string>>(new Set());
  const inboxInitRef = useRef(false);
  const pollBusyRef = useRef(false);
  const mainRef = useRef<HTMLElement>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 4200);
  }, []);

  // Sync dark class and theme-color meta tag on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#040812' : '#FFFFFF');
    }
  }, [isDark]);

  // Track viewport & reduced-motion changes
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    window.addEventListener('resize', onResize, { passive: true });
    mq.addEventListener('change', onMotionChange);
    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const budget = useMemo(
    () =>
      resolvePerformanceBudget({
        isMobile,
        prefersReducedMotion,
        isSoftwareGl,
        hardwareConcurrency: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency : undefined,
        manualMode: perfMode,
      }),
    [isMobile, prefersReducedMotion, isSoftwareGl, perfMode]
  );

  // Subtle GSAP entrance choreography (never hides content if ScrollTrigger hasn't fired)
  useEffect(() => {
    if (showLoader || prefersReducedMotion || !mainRef.current) return;
    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>('main section');
      sections.forEach((sec) => {
        gsap.fromTo(
          sec,
          { y: 18 },
          {
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            immediateRender: false,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sec,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, mainRef);
    return () => ctx.revert();
  }, [showLoader, prefersReducedMotion]);

  // Refresh GSAP ScrollTrigger positions when dynamic Supabase lists change document height
  useEffect(() => {
    if (showLoader || prefersReducedMotion) return;
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [showLoader, prefersReducedMotion, dbProjects.length, galleryItems.length, softwareList.length]);

  // Load public portfolio assets & projects from Supabase
  const loadPortfolioAssets = useCallback(async () => {
    if (!sb) return;
    try {
      const { data, error } = await sb
        .from('portfolio_assets')
        .select('id,title,asset_type,public_url,created_at')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const profile = data.find((a) => a.asset_type === 'profile');
        if (profile?.public_url) {
          setProfileImageUrl(profile.public_url);
          setProfilePreviewUrl(profile.public_url);
          setProfilePreviewTitle(profile.title || 'Current profile picture');
          setProfilePreviewStatus('Uploaded photo is saved in Supabase.');

          const schemaEl = document.getElementById('person-schema');
          if (schemaEl?.textContent) {
            try {
              const obj = JSON.parse(schemaEl.textContent);
              obj.image = profile.public_url;
              schemaEl.textContent = JSON.stringify(obj);
            } catch {
              // Keep existing schema if parsing fails
            }
          }
        } else {
          setProfileImageUrl(MEDIA_ASSETS.images.profileFallback);
          setProfilePreviewUrl(null);
          setProfilePreviewTitle('No Supabase profile image uploaded yet');
          setProfilePreviewStatus('The website is showing the local profile photo.');
        }

        const gallery = data.filter((a) => a.asset_type === 'gallery');
        if (gallery.length > 0) {
          setGalleryItems(
            gallery.map((g) => ({
              id: g.id,
              title: g.title || 'Photo',
              caption: 'Studio gallery upload',
              imageUrl: g.public_url,
            }))
          );
        } else {
          setGalleryItems(DEFAULT_GALLERY_ITEMS);
        }
      }

      const { data: projData, error: projErr } = await sb
        .from('portfolio_projects')
        .select('id,title,description,live_url,image_url,tags,created_at')
        .order('created_at', { ascending: false });

      if (!projErr && projData) {
        setDbProjects(
          projData.map((p, idx) => ({
            id: p.id,
            indexLabel: `PROJECT / ${String(BUILT_IN_PROJECTS.length + idx + 1).padStart(2, '0')}`,
            category: 'Web',
            title: p.title,
            description: p.description || 'Project by Build with M.A.N.',
            tags: parseSkillTags(p.tags),
            liveUrl: p.live_url,
            imageUrl: p.image_url,
            isDatabase: true,
          }))
        );
      }
    } catch {
      // Keep local built-in projects and assets when network is unreachable
    }
  }, [sb]);

  const loadSoftwareDownloads = useCallback(
    async (uid: string | null) => {
      if (!sb || !uid) {
        setSoftwareList([]);
        return;
      }
      try {
        const { data, error } = await sb
          .from('software_downloads')
          .select('id,title,description,version,live_url,file_name,storage_path,created_at')
          .order('created_at', { ascending: false });
        if (!error && data) {
          setSoftwareList(data as SoftwareDownloadItem[]);
        }
      } catch {
        // Ignore transient offline error
      }
    },
    [sb]
  );

  const refreshInbox = useCallback(
    async (uid: string | null, adminFlag: boolean) => {
      if (!sb || !uid) return;
      let query = sb.from('conversations').select('id, visitor_id, subject, created_at');
      if (!adminFlag) {
        query = query.eq('visitor_id', uid);
      }
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) return;
      const list = (data || []) as ConversationRecord[];
      if (inboxInitRef.current && adminFlag) {
        const hasNew = list.some((c) => !knownConvIdsRef.current.has(c.id));
        if (hasNew) showToast('New visitor conversation received. Inbox updated.');
      }
      knownConvIdsRef.current = new Set(list.map((c) => c.id));
      inboxInitRef.current = true;
      setConversations(list);
    },
    [sb, showToast]
  );

  const loadMessages = useCallback(
    async (convId: string | null, uid: string | null, adminFlag: boolean) => {
      if (!sb || !uid || !convId) return;
      const { data: ownerCheck, error: ownerErr } = await sb
        .from('conversations')
        .select('id,visitor_id')
        .eq('id', convId)
        .maybeSingle();

      if (ownerErr || !ownerCheck || (!adminFlag && ownerCheck.visitor_id !== uid)) {
        setSelectedConversationId(null);
        setMessages([]);
        return;
      }

      const { data, error } = await sb
        .from('messages')
        .select('id,sender_id,body,created_at,attachment_name,attachment_path')
        .eq('conversation_id', convId)
        .order('created_at', { ascending: true });

      if (error) return;
      const list = (data || []) as MessageRecord[];
      if (
        inboxInitRef.current &&
        list.some((m) => !knownMsgIdsRef.current.has(m.id) && m.sender_id !== uid)
      ) {
        showToast(adminFlag ? 'New message from a visitor.' : 'You have a new reply from Build with M.A.N.');
      }
      list.forEach((m) => knownMsgIdsRef.current.add(m.id));
      setMessages(list);
    },
    [sb, showToast]
  );

  const refreshAdminLists = useCallback(
    async (adminFlag: boolean) => {
      if (!sb || !adminFlag) return;
      const [assetsRes, projsRes] = await Promise.all([
        sb
          .from('portfolio_assets')
          .select('id,title,asset_type,public_url,storage_path,created_at')
          .order('created_at', { ascending: false }),
        sb
          .from('portfolio_projects')
          .select('id,title,live_url,storage_path,created_at')
          .order('created_at', { ascending: false }),
      ]);
      if (!assetsRes.error && assetsRes.data) setAdminAssets(assetsRes.data as AdminAssetItem[]);
      if (!projsRes.error && projsRes.data) setAdminProjects(projsRes.data as AdminProjectItem[]);
    },
    [sb]
  );

  const syncSession = useCallback(async () => {
    if (!sb) return;
    try {
      const {
        data: { session },
      } = await sb.auth.getSession();
      const user = session?.user ?? null;
      const uid = user?.id ?? null;
      const adminFlag = user?.app_metadata?.role === 'admin';
      setCurrentUserId(uid);
      setIsAdmin(adminFlag);
      if (uid) {
        setAuthStatus(adminFlag ? 'Signed in as admin.' : 'Signed in.');
        if (adminFlag) setAdminStatus('Admin login successful.');
        await Promise.all([
          refreshInbox(uid, adminFlag),
          loadSoftwareDownloads(uid),
          refreshAdminLists(adminFlag),
        ]);
      } else {
        setSelectedConversationId(null);
        setConversations([]);
        setMessages([]);
        setSoftwareList([]);
        setAdminAssets([]);
        setAdminProjects([]);
      }
    } catch {
      // Keep guest view safely when auth check fails offline
    }
  }, [sb, refreshInbox, loadSoftwareDownloads, refreshAdminLists]);

  useEffect(() => {
    loadPortfolioAssets();
    syncSession();
    if (!sb) return;
    const {
      data: { subscription },
    } = sb.auth.onAuthStateChange(() => {
      syncSession();
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [sb, loadPortfolioAssets, syncSession]);

  // 12-second background inbox polling when signed in and tab is visible
  useEffect(() => {
    if (!sb || !currentUserId) return;
    const timer = window.setInterval(async () => {
      if (pollBusyRef.current || document.hidden) return;
      pollBusyRef.current = true;
      try {
        await refreshInbox(currentUserId, isAdmin);
        if (selectedConversationId) {
          await loadMessages(selectedConversationId, currentUserId, isAdmin);
        }
      } finally {
        pollBusyRef.current = false;
      }
    }, 12000);
    return () => window.clearInterval(timer);
  }, [sb, currentUserId, isAdmin, selectedConversationId, refreshInbox, loadMessages]);

  // Handlers
  const handleSignIn = async (email: string, password: string) => {
    if (!sb) return;
    const { error } = await sb.auth.signInWithPassword({ email, password });
    setAuthStatus(error ? error.message : 'Signed in. Loading inbox...');
    if (!error) await syncSession();
  };

  const handleSignUp = async (email: string, password: string) => {
    if (!sb) return;
    const { data, error } = await sb.auth.signUp({ email, password });
    setAuthStatus(
      error
        ? error.message
        : data.session
          ? 'Account created. You are signed in.'
          : 'Account created. Check your email to confirm, then sign in.'
    );
    if (!error && data.session) await syncSession();
  };

  const handleSignOut = async () => {
    if (!sb) return;
    await sb.auth.signOut();
    setCurrentUserId(null);
    setIsAdmin(false);
    setSelectedConversationId(null);
    setConversations([]);
    setMessages([]);
    setSoftwareList([]);
    setAdminAssets([]);
    setAdminProjects([]);
    knownConvIdsRef.current.clear();
    knownMsgIdsRef.current.clear();
    setAuthStatus('Signed out.');
    setAdminStatus('Signed out.');
  };

  const handleOpenThread = async (convId: string) => {
    if (!sb || !currentUserId) return;
    let query = sb.from('conversations').select('id,subject,visitor_id').eq('id', convId);
    if (!isAdmin) query = query.eq('visitor_id', currentUserId);
    const { data: conv, error } = await query.single();
    if (error || !conv) {
      showToast('Conversation could not be loaded.');
      return;
    }
    setSelectedConversationId(conv.id);
    setSelectedConversationSubject(conv.subject || 'Conversation');
    await loadMessages(conv.id, currentUserId, isAdmin);
  };

  const handleStartConversation = async (subject: string, body: string) => {
    if (!sb || !currentUserId) return;
    const { data: conv, error } = await sb
      .from('conversations')
      .insert({ visitor_id: currentUserId, subject })
      .select('id')
      .single();
    if (error || !conv) {
      showToast(`Could not start conversation: ${error?.message || 'Error'}`);
      return;
    }
    const { error: msgErr } = await sb
      .from('messages')
      .insert({ conversation_id: conv.id, sender_id: currentUserId, body });
    if (msgErr) {
      showToast(`Conversation created but message failed: ${msgErr.message}`);
      return;
    }
    await refreshInbox(currentUserId, isAdmin);
    await handleOpenThread(conv.id);
    showToast('Conversation started.');
  };

  const handleSendMessage = async (body: string, file: File | null): Promise<boolean> => {
    if (!sb || !currentUserId || !selectedConversationId) return false;
    let attachment_name: string | null = null;
    let attachment_path: string | null = null;

    if (file) {
      attachment_name = file.name;
      attachment_path = `${selectedConversationId}/${currentUserId}/${Date.now()}-${sanitizeFilename(file.name)}`;
      const { error: upErr } = await sb.storage
        .from('message-files')
        .upload(attachment_path, file, { upsert: false });
      if (upErr) {
        showToast(`File upload failed: ${upErr.message}`);
        return false;
      }
    }

    const { error } = await sb.from('messages').insert({
      conversation_id: selectedConversationId,
      sender_id: currentUserId,
      body: body || '',
      attachment_name,
      attachment_path,
    });
    if (error) {
      showToast(`Message not sent: ${error.message}`);
      return false;
    }
    await loadMessages(selectedConversationId, currentUserId, isAdmin);
    showToast('Message sent.');
    return true;
  };

  const triggerSafeDownload = (signedUrl: string, fileName?: string) => {
    const link = document.createElement('a');
    link.href = signedUrl;
    if (fileName) link.download = fileName;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadAttachment = async (m: MessageRecord) => {
    if (!sb || !m.attachment_path) return;
    const { data, error } = await sb.storage
      .from('message-files')
      .createSignedUrl(m.attachment_path, 60);
    if (error || !data?.signedUrl) {
      showToast(`File download error: ${error?.message || 'Unavailable'}`);
      return;
    }
    triggerSafeDownload(data.signedUrl, m.attachment_name || 'attachment');
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!sb) return;
    const { error } = await sb.from('messages').delete().eq('id', msgId);
    if (error) {
      showToast(`Could not delete message: ${error.message}`);
      return;
    }
    await loadMessages(selectedConversationId, currentUserId, isAdmin);
    showToast('Message deleted.');
  };

  const handleDeleteConversation = async () => {
    if (!sb || !selectedConversationId) return;
    const { error } = await sb.from('conversations').delete().eq('id', selectedConversationId);
    if (error) {
      showToast(`Could not delete conversation: ${error.message}`);
      return;
    }
    setSelectedConversationId(null);
    setMessages([]);
    await refreshInbox(currentUserId, isAdmin);
    showToast('Conversation deleted.');
  };

  const handleDownloadSoftware = async (item: SoftwareDownloadItem) => {
    if (!sb) return;
    const { data, error } = await sb.storage
      .from('software-downloads')
      .createSignedUrl(item.storage_path, 120);
    if (error || !data?.signedUrl) {
      showToast(`Download error: ${error?.message || 'Unavailable'}`);
      return;
    }
    triggerSafeDownload(data.signedUrl, item.file_name || 'setup');
  };

  // Admin handlers
  const handleAdminLogin = async (email: string, password: string) => {
    if (!sb) {
      setAdminStatus('Supabase configuration is missing.');
      return;
    }
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      setAdminStatus(`Login error: ${error.message}`);
      return;
    }
    const user = data.user;
    if (user?.app_metadata?.role !== 'admin') {
      await sb.auth.signOut();
      setAdminStatus('Access denied. This account does not have the Supabase admin role.');
      return;
    }
    setAdminStatus('Admin login successful.');
    await syncSession();
  };

  const handleUploadAsset = async (
    type: 'profile' | 'gallery',
    title: string,
    file: File
  ): Promise<string> => {
    if (!sb || !currentUserId || !isAdmin) return 'Admin login required.';
    const path = `${currentUserId}/${type}/${Date.now()}-${sanitizeFilename(file.name)}`;
    const { error: upErr } = await sb.storage
      .from('portfolio-media')
      .upload(path, file, { upsert: false, contentType: file.type });
    if (upErr) return `Upload error: ${upErr.message}`;

    const { data: pub } = sb.storage.from('portfolio-media').getPublicUrl(path);
    if (type === 'profile') {
      const { error: delErr } = await sb.from('portfolio_assets').delete().eq('asset_type', 'profile');
      if (delErr) return `Profile update error: ${delErr.message}`;
    }

    const { error: dbErr } = await sb.from('portfolio_assets').insert({
      title,
      asset_type: type,
      public_url: pub.publicUrl,
      storage_path: path,
      owner_id: currentUserId,
    });
    if (dbErr) return `Record save failed: ${dbErr.message}`;

    await Promise.all([refreshAdminLists(true), loadPortfolioAssets()]);
    return 'Uploaded! Image is now live on the portfolio.';
  };

  const handleDeleteAsset = async (asset: AdminAssetItem) => {
    if (!sb) return;
    await sb.storage.from('portfolio-media').remove([asset.storage_path]);
    const { error } = await sb.from('portfolio_assets').delete().eq('id', asset.id);
    if (error) {
      showToast(`Delete failed: ${error.message}`);
      return;
    }
    await Promise.all([refreshAdminLists(true), loadPortfolioAssets()]);
    showToast('Image deleted.');
  };

  const handlePublishProject = async (payload: {
    title: string;
    description: string;
    liveUrl: string;
    tags: string;
    file: File;
  }): Promise<string> => {
    if (!sb || !currentUserId || !isAdmin) return 'Admin login required.';
    const path = `${currentUserId}/project/${Date.now()}-${sanitizeFilename(payload.file.name)}`;
    const { error: upErr } = await sb.storage
      .from('portfolio-media')
      .upload(path, payload.file, { upsert: false, contentType: payload.file.type });
    if (upErr) return `Image upload error: ${upErr.message}`;

    const { data: pub } = sb.storage.from('portfolio-media').getPublicUrl(path);
    const { error: dbErr } = await sb.from('portfolio_projects').insert({
      owner_id: currentUserId,
      title: payload.title,
      description: payload.description,
      live_url: payload.liveUrl,
      image_url: pub.publicUrl,
      storage_path: path,
      tags: payload.tags,
    });
    if (dbErr) {
      await sb.storage.from('portfolio-media').remove([path]);
      return `Could not save project: ${dbErr.message}`;
    }

    await Promise.all([refreshAdminLists(true), loadPortfolioAssets()]);
    return 'Project published to portfolio!';
  };

  const handleDeleteProject = async (proj: AdminProjectItem) => {
    if (!sb) return;
    await sb.storage.from('portfolio-media').remove([proj.storage_path]);
    const { error } = await sb.from('portfolio_projects').delete().eq('id', proj.id);
    if (error) {
      showToast(`Delete failed: ${error.message}`);
      return;
    }
    await Promise.all([refreshAdminLists(true), loadPortfolioAssets()]);
    showToast('Project deleted.');
  };

  const handlePublishSoftware = async (payload: {
    title: string;
    description: string;
    version: string;
    liveUrl: string;
    file: File;
  }): Promise<string> => {
    if (!sb || !currentUserId || !isAdmin) return 'Admin login required.';
    const path = `${currentUserId}/${Date.now()}-${sanitizeFilename(payload.file.name)}`;
    const { error: upErr } = await sb.storage.from('software-downloads').upload(path, payload.file, {
      upsert: false,
      contentType: payload.file.type || 'application/octet-stream',
    });
    if (upErr) return `Upload error: ${upErr.message}`;

    const { error: dbErr } = await sb.from('software_downloads').insert({
      owner_id: currentUserId,
      title: payload.title,
      description: payload.description,
      version: payload.version,
      live_url: payload.liveUrl,
      file_name: payload.file.name,
      storage_path: path,
    });
    if (dbErr) {
      await sb.storage.from('software-downloads').remove([path]);
      return `Database error: ${dbErr.message}`;
    }

    await loadSoftwareDownloads(currentUserId);
    return 'Software setup published!';
  };

  const handleDeleteSoftware = async (sw: SoftwareDownloadItem) => {
    if (!sb) return;
    await sb.storage.from('software-downloads').remove([sw.storage_path]);
    const { error } = await sb.from('software_downloads').delete().eq('id', sw.id);
    if (error) {
      showToast(`Delete failed: ${error.message}`);
      return;
    }
    await loadSoftwareDownloads(currentUserId);
    showToast('Setup deleted.');
  };

  const handleOpenAdminChat = async (convId: string) => {
    await handleOpenThread(convId);
    document.getElementById('live-messages')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const allProjects = useMemo(() => [...BUILT_IN_PROJECTS, ...dbProjects], [dbProjects]);

  const inboxIntro = !currentUserId
    ? 'Sign in to view your conversations.'
    : isAdmin
      ? 'Admin inbox — conversations from all visitors.'
      : 'Your saved conversations.';

  return (
    <div
      data-state={showLoader ? 'loading' : 'ready'}
      data-perf-tier={budget.tier}
      className="relative min-h-screen bg-white text-[#0F172A] dark:bg-[#040812] dark:text-[#EDF4FF] transition-colors"
    >
      <ScrollHUD />

      {showLoader && (
        <LoadingScreen
          onComplete={() => setShowLoader(false)}
          onUnlockAudio={unlockAudio}
        />
      )}

      <CustomCursor enabled={budget.enableCursor} />

      <ThreeCanvas
        budget={budget}
        preset={scenePreset}
        isDark={isDark}
        onDetectedSoftwareGl={setIsSoftwareGl}
      />

      <Navbar />
      <OnThisPageNav />

      <main ref={mainRef} className="relative z-10">
        <HeroSection
          profileImageUrl={profileImageUrl}
          projectCount={allProjects.length}
          videosEnabled={budget.enableVideos}
          tiltEnabled={budget.enableTilt}
        />

        <AboutSkillsServices
          videosEnabled={budget.enableVideos}
          tiltEnabled={budget.enableTilt}
        />

        <ProjectsGallerySection
          projects={allProjects}
          galleryItems={galleryItems}
          softwareList={softwareList}
          isSignedIn={Boolean(currentUserId)}
          onDownloadSoftware={handleDownloadSoftware}
          videosEnabled={budget.enableVideos}
          tiltEnabled={budget.enableTilt}
        />

        <ContactSection
          videosEnabled={budget.enableVideos}
          configured={configured}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          authStatus={authStatus}
          inboxIntro={inboxIntro}
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          selectedConversationSubject={selectedConversationSubject}
          messages={messages}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onSignOut={handleSignOut}
          onRefreshInbox={() => refreshInbox(currentUserId, isAdmin)}
          onOpenThread={handleOpenThread}
          onStartConversation={handleStartConversation}
          onSendMessage={handleSendMessage}
          onDownloadAttachment={handleDownloadAttachment}
          onDeleteMessage={handleDeleteMessage}
          onDeleteConversation={handleDeleteConversation}
          onNotify={showToast}
        />

        <AdminSection
          videosEnabled={budget.enableVideos}
          configured={configured}
          isAdmin={isAdmin}
          adminStatus={adminStatus}
          profilePreviewUrl={profilePreviewUrl}
          profilePreviewTitle={profilePreviewTitle}
          profilePreviewStatus={profilePreviewStatus}
          adminAssets={adminAssets}
          adminProjects={adminProjects}
          adminSoftware={softwareList}
          adminChats={conversations}
          onAdminLogin={handleAdminLogin}
          onAdminLogout={handleSignOut}
          onUploadAsset={handleUploadAsset}
          onDeleteAsset={handleDeleteAsset}
          onPublishProject={handlePublishProject}
          onDeleteProject={handleDeleteProject}
          onPublishSoftware={handlePublishSoftware}
          onDeleteSoftware={handleDeleteSoftware}
          onOpenAdminChat={handleOpenAdminChat}
        />
      </main>

      <Footer />

      <ControlDock
        preset={scenePreset}
        onPresetChange={setScenePreset}
        perfMode={perfMode}
        onPerfModeChange={setPerfMode}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 z-50 rounded-xl border border-[#0055FF]/30 dark:border-[#FACC15]/40 bg-white dark:bg-[#07101F] px-4 py-3 text-xs font-semibold text-[#0F172A] dark:text-white shadow-xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <VideoAudioProvider>
      <PortfolioShell />
    </VideoAudioProvider>
  );
}
