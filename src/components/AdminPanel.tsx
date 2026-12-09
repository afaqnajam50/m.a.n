import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useAuth, useMessaging, usePortfolio, useToast } from '../lib/context';
import { sb, safeName, timeLabel, type Asset, type DbProject, type Software } from '../lib/supabase';
import { Reveal, SectionHead } from './ui';

const Field = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <div className="field">
    <label htmlFor={id}>{label}</label>
    {children}
  </div>
);

const clearFile = (id: string) => {
  const el = document.getElementById(id) as HTMLInputElement | null;
  if (el) el.value = '';
};

type Tab = 'media' | 'projects' | 'software' | 'chats';
const IMG_OK = (f: File) => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024;
const validUrl = (raw: string) => {
  try {
    const u = new URL(raw);
    if (!['http:', 'https:'].includes(u.protocol)) throw 0;
    return u.href;
  } catch {
    return null;
  }
};

export default function AdminPanel() {
  const { user, isAdmin, signOut } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('Sign in with your existing Supabase admin user.');
  const [tab, setTab] = useState<Tab>('media');

  const login = async () => {
    if (!sb) return setStatus('Pehle Supabase URL aur Publishable key add karo.');
    const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return setStatus('Login error: ' + error.message);
    if (data.user?.app_metadata?.role !== 'admin') {
      await sb.auth.signOut();
      return setStatus('Access denied. Is account ka Supabase role admin nahi hai.');
    }
    setStatus('Admin login successful.');
    setPassword('');
  };
  const logout = async () => {
    await signOut();
    setStatus('Signed out.');
  };

  return (
    <section id="admin">
      <SectionHead eyebrow="Owner only" title="Admin Panel">
        Sirf tumhara Supabase admin account photos aur project images publish kar sakta hai.
      </SectionHead>
      <div className="admin-layout">
        <Reveal className="card contact-panel admin-login">
          <h3>Admin login</h3>
          <Field id="adminEmail" label="Admin email">
            <input id="adminEmail" type="email" autoComplete="username" placeholder="Your admin email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field id="adminPassword" label="Password">
            <input id="adminPassword" type="password" autoComplete="current-password" placeholder="Your password" value={password}
              onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && login()} />
          </Field>
          {!isAdmin && <button className="btn" type="button" onClick={login}>Login</button>}
          {isAdmin && <button className="btn secondary" type="button" onClick={logout}>Logout</button>}
          <p className="hint" role="status">{isAdmin && status.startsWith('Sign in with') ? 'Signed in as admin.' : status}</p>
          <div className="notice">Supabase role se admin access check hota hai. Password HTML file mein save nahi hota.</div>
          <details className="admin-notes">
            <summary>Admin inbox / setup notes (site owner)</summary>
            <div className="notice">
              Visitors cannot upload or change profile photos, gallery images or projects. Only the Supabase admin account can use the Admin Panel to publish images and
              projects. Do not put an admin password or Supabase service-role key in this HTML file.
            </div>
            <p>
              For real two-way conversations, connect Supabase Auth + Database + Row Level Security (RLS). The owner signs in privately to an admin page; visitors receive a
              conversation code or use secure sign-in to return to their thread. Both sides' messages must be stored in the database. Without email notifications, visitors
              need to revisit the site to check for replies.
            </p>
            <p>
              To finish the live system, configure a Supabase project, create tables for conversations and messages, enable RLS policies, then connect this form and a separate
              authenticated admin inbox. A single static HTML file cannot securely protect admin access by itself.
            </p>
            <p className="hint">
              Safe setup: use only the Supabase project URL and publishable/anon key in browser code. Never expose service_role keys, database passwords or private secrets.
            </p>
          </details>
        </Reveal>

        <Reveal className="card form-panel admin-tools" delay={0.08}>
          {!isAdmin || !user ? (
            <p className="hint" id="adminLockedNote">Admin login ke baad upload controls nazar aayenge.</p>
          ) : (
            <div id="adminUploadTools">
              <div className="tabs" role="tablist">
                {([['media', 'Profile & gallery'], ['projects', 'Projects'], ['software', 'Software'], ['chats', 'Visitor chats']] as [Tab, string][]).map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>
                ))}
              </div>
              {tab === 'media' && <MediaTab />}
              {tab === 'projects' && <ProjectsTab />}
              {tab === 'software' && <SoftwareTab />}
              {tab === 'chats' && <ChatsTab />}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Profile & gallery ---------- */
function MediaTab() {
  const { user } = useAuth();
  const { profileUrl, profileTitle, reload } = usePortfolio();
  const toast = useToast();
  const [type, setType] = useState('profile');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState('');
  const [list, setList] = useState<Asset[]>([]);

  const load = useCallback(async () => {
    if (!sb) return;
    const { data, error } = await sb.from('portfolio_assets').select('id,title,asset_type,public_url,storage_path,created_at').order('created_at', { ascending: false });
    if (error) return setStatus('Assets load nahi huay: ' + error.message);
    setList((data as Asset[]) || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const upload = async () => {
    if (!sb || !user) return setStatus('Admin login required.');
    const t = title.trim() || file?.name || 'Photo';
    if (!file) return setStatus('Pehle image select karo.');
    if (!IMG_OK(file)) return setStatus('Image file honi chahiye aur size 5 MB se kam ho.');
    setStatus('Uploading...');
    const path = `${user.id}/${type}/${Date.now()}-${safeName(file.name)}`;
    const up = await sb.storage.from('portfolio-media').upload(path, file, { upsert: false, contentType: file.type });
    if (up.error) return setStatus('Upload error: ' + up.error.message + ' — bucket/SQL setup check karo.');
    const { data: pub } = sb.storage.from('portfolio-media').getPublicUrl(path);
    if (type === 'profile') {
      const { error } = await sb.from('portfolio_assets').delete().eq('asset_type', 'profile');
      if (error) return setStatus('Profile update error: ' + error.message);
    }
    const { error } = await sb.from('portfolio_assets').insert({ title: t, asset_type: type, public_url: pub.publicUrl, storage_path: path, owner_id: user.id });
    if (error) return setStatus('Image uploaded but record save failed: ' + error.message);
    setFile(null);
    setTitle('');
    clearFile('assetFile');
    setStatus('Uploaded! Website refresh karo; image public portfolio par show honi chahiye.');
    await load();
    await reload();
  };

  const del = async (id: string) => {
    if (!sb || !confirm('Is image ko website se delete karna hai?')) return;
    const { data: row, error: fe } = await sb.from('portfolio_assets').select('id,storage_path').eq('id', id).single();
    if (fe || !row) return setStatus(fe?.message ?? '');
    const se = await sb.storage.from('portfolio-media').remove([row.storage_path]);
    if (se.error) return setStatus('Storage delete error: ' + se.error.message);
    const { error } = await sb.from('portfolio_assets').delete().eq('id', id);
    if (error) return setStatus('Record delete error: ' + error.message);
    setStatus('Image deleted.');
    toast('Image deleted.');
    await load();
    await reload();
  };

  return (
    <div>
      <h3>My profile picture</h3>
      <div className="admin-profile-preview">
        {profileUrl && <img id="adminProfilePreview" alt="Current profile picture" src={profileUrl} />}
        <div>
          <b>{profileUrl ? profileTitle || 'Current profile picture' : 'No Supabase profile image uploaded yet'}</b>
          <p className="hint">
            {profileUrl ? 'Uploaded photo is saved in Supabase.' : 'The website is showing the local profile photo from assets/profile.jpg.'}
          </p>
        </div>
      </div>
      <h3>Profile picture / Gallery upload</h3>
      <Field id="assetType" label="Upload type">
        <select id="assetType" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="profile">Profile picture</option>
          <option value="gallery">Gallery photo</option>
        </select>
      </Field>
      <Field id="assetTitle" label="Photo title">
        <input id="assetTitle" maxLength={100} placeholder="e.g. My profile photo" value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field id="assetFile" label="Choose image">
        <input id="assetFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </Field>
      <p className="hint">JPG, PNG, WEBP ya GIF; maximum 5 MB.</p>
      <button className="btn" type="button" onClick={upload}>Upload photo</button>
      <p className="hint" role="status">{status}</p>
      <h3>Published profile/gallery images</h3>
      <div id="adminAssetList" className="admin-list">
        {list.length === 0 && <p className="hint">Abhi koi uploaded image nahi.</p>}
        {list.map((a) => (
          <div className="inbox-item row" key={a.id}>
            <img src={a.public_url} alt="" className="thumb" />
            <div><b>{a.title || a.asset_type}</b><p className="hint">{a.asset_type}</p></div>
            <button className="btn secondary" type="button" onClick={() => del(a.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Projects ---------- */
function ProjectsTab() {
  const { user } = useAuth();
  const { reload } = usePortfolio();
  const [f, setF] = useState({ title: '', description: '', url: '', tags: '' });
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState('');
  const [list, setList] = useState<DbProject[]>([]);

  const load = useCallback(async () => {
    if (!sb) return;
    const { data, error } = await sb.from('portfolio_projects').select('id,title,live_url,created_at').order('created_at', { ascending: false });
    if (error) return setStatus('Projects load nahi huay: ' + error.message + ' — project SQL run karo.');
    setList((data as DbProject[]) || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const publish = async () => {
    if (!sb || !user) return setStatus('Admin login required.');
    const url = validUrl(f.url.trim());
    if (!url) return setStatus('Live website link https:// se shuru hone wala valid link hona chahiye.');
    if (!f.title.trim() || !f.description.trim() || !file) return setStatus('Project name, description aur screenshot zaroor bharo.');
    if (!IMG_OK(file)) return setStatus('Image JPG/PNG/WEBP/GIF ho aur 5 MB se kam ho.');
    setStatus('Project image upload ho rahi hai...');
    const path = `${user.id}/project/${Date.now()}-${safeName(file.name)}`;
    const up = await sb.storage.from('portfolio-media').upload(path, file, { upsert: false, contentType: file.type });
    if (up.error) return setStatus('Image upload error: ' + up.error.message + ' — Storage bucket/policies check karo.');
    const { data: pub } = sb.storage.from('portfolio-media').getPublicUrl(path);
    const { error } = await sb.from('portfolio_projects').insert({
      owner_id: user.id, title: f.title.trim(), description: f.description.trim(), live_url: url, image_url: pub.publicUrl, storage_path: path, tags: f.tags.trim(),
    });
    if (error) {
      await sb.storage.from('portfolio-media').remove([path]);
      return setStatus('Project save nahi hua: ' + error.message + ' — Supabase project SQL run karo.');
    }
    setF({ title: '', description: '', url: '', tags: '' });
    setFile(null);
    clearFile('projectImageInput');
    setStatus('Project publish ho gaya! Public website par show hona chahiye.');
    await load();
    await reload();
  };

  const del = async (id: string) => {
    if (!sb || !confirm('Ye project public website se delete karna hai?')) return;
    const { data: p, error: fe } = await sb.from('portfolio_projects').select('id,storage_path').eq('id', id).single();
    if (fe || !p) return setStatus(fe?.message ?? '');
    const se = await sb.storage.from('portfolio-media').remove([p.storage_path]);
    if (se.error) return setStatus('Image delete error: ' + se.error.message);
    const { error } = await sb.from('portfolio_projects').delete().eq('id', id);
    if (error) return setStatus('Project delete error: ' + error.message);
    setStatus('Project deleted.');
    await load();
    await reload();
  };

  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <div>
      <h3>Add a new project</h3>
      <p className="hint">Project ka screenshot, naam, details aur live website link bharo. Publish karne ke baad project portfolio par show hoga.</p>
      <Field id="projectTitleInput" label="Project name *">
        <input id="projectTitleInput" maxLength={120} placeholder="e.g. Inventory Management App" value={f.title} onChange={set('title')} />
      </Field>
      <Field id="projectDescriptionInput" label="Project description *">
        <textarea id="projectDescriptionInput" maxLength={800} placeholder="Is project se kya kaam hota hai?" value={f.description} onChange={set('description')} />
      </Field>
      <Field id="projectUrlInput" label="Live website link *">
        <input id="projectUrlInput" type="url" maxLength={500} placeholder="https://your-project.example" value={f.url} onChange={set('url')} />
      </Field>
      <Field id="projectTagsInput" label="Skills / tags (comma separated)">
        <input id="projectTagsInput" maxLength={200} placeholder="HTML, CSS, JavaScript" value={f.tags} onChange={set('tags')} />
      </Field>
      <Field id="projectImageInput" label="Project screenshot *">
        <input id="projectImageInput" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </Field>
      <button className="btn" type="button" onClick={publish}>Publish project</button>
      <p className="hint" role="status">{status}</p>
      <h3>Your published projects</h3>
      <div id="adminProjectsList" className="admin-list">
        {list.length === 0 && <p className="hint">Abhi koi project publish nahi hua.</p>}
        {list.map((p) => (
          <div className="inbox-item row" key={p.id}>
            <div><b>{p.title}</b><p className="hint">{p.live_url}</p></div>
            <button className="btn secondary" type="button" onClick={() => del(p.id)}>Delete project</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Software ---------- */
function SoftwareTab() {
  const { user } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ title: '', description: '', version: '', url: '' });
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState('');
  const [list, setList] = useState<Software[]>([]);

  const load = useCallback(async () => {
    if (!sb) return;
    const { data, error } = await sb.from('software_downloads').select('id,title,file_name,storage_path').order('created_at', { ascending: false });
    if (error) return setStatus(error.message);
    setList((data as Software[]) || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const publish = async () => {
    if (!sb || !user) return setStatus('Admin login required.');
    if (!f.title.trim() || !file) return setStatus('Software name aur setup file zaroori hain.');
    if (file.size > 100 * 1024 * 1024) return setStatus('File 100 MB se chhoti honi chahiye.');
    let live_url = '';
    if (f.url.trim()) {
      const u = validUrl(f.url.trim());
      if (!u) return setStatus('Website URL valid nahi.');
      live_url = u;
    }
    setStatus('Setup upload ho raha hai...');
    const path = `${user.id}/${Date.now()}-${safeName(file.name)}`;
    const up = await sb.storage.from('software-downloads').upload(path, file, { upsert: false, contentType: file.type || 'application/octet-stream' });
    if (up.error) return setStatus('Upload error: ' + up.error.message);
    const { error } = await sb.from('software_downloads').insert({
      owner_id: user.id, title: f.title.trim(), description: f.description.trim(), version: f.version.trim() || '1.0', live_url, file_name: file.name, storage_path: path,
    });
    if (error) {
      await sb.storage.from('software-downloads').remove([path]);
      return setStatus('Database error: ' + error.message);
    }
    setStatus('Setup publish ho gaya.');
    setF({ title: '', description: '', version: '', url: '' });
    setFile(null);
    clearFile('softwareFile');
    await load();
  };

  const del = async (x: Software) => {
    if (!sb || !confirm('Setup delete karna hai?')) return;
    const se = await sb.storage.from('software-downloads').remove([x.storage_path]);
    if (se.error) return toast(se.error.message);
    const { error } = await sb.from('software_downloads').delete().eq('id', x.id);
    if (error) return toast(error.message);
    await load();
  };

  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <div>
      <h3>Publish software setup</h3>
      <p className="hint">Upload an installer/setup file and add its name, version and optional website link. Signed-in users can download it.</p>
      <Field id="softwareTitle" label="Software name *">
        <input id="softwareTitle" maxLength={120} placeholder="e.g. Inventory Manager Setup" value={f.title} onChange={set('title')} />
      </Field>
      <Field id="softwareDescription" label="Description">
        <textarea id="softwareDescription" maxLength={800} placeholder="What does this software do?" value={f.description} onChange={set('description')} />
      </Field>
      <Field id="softwareVersion" label="Version">
        <input id="softwareVersion" maxLength={40} placeholder="1.0.0" value={f.version} onChange={set('version')} />
      </Field>
      <Field id="softwareUrl" label="Related website/live URL (optional)">
        <input id="softwareUrl" type="url" maxLength={500} placeholder="https://example.com" value={f.url} onChange={set('url')} />
      </Field>
      <Field id="softwareFile" label="Setup file *">
        <input id="softwareFile" type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </Field>
      <button className="btn" type="button" onClick={publish}>Upload setup</button>
      <p className="hint" role="status">{status}</p>
      <div id="adminSoftwareList" className="admin-list">
        {list.map((x) => (
          <div className="inbox-item row" key={x.id}>
            <div><b>{x.title}</b> · {x.file_name}</div>
            <button className="btn secondary" type="button" onClick={() => del(x)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Visitor chats ---------- */
function ChatsTab() {
  const m = useMessaging();
  return (
    <div>
      <h3>Visitor chats</h3>
      <p className="hint">Har visitor ki conversation alag nazar aayegi. Kisi chat ko khol kar reply kar sakte ho.</p>
      <div id="adminChatList" className="admin-chat-list">
        {m.conversations.length === 0 && <p className="hint">Abhi koi visitor message nahi aaya.</p>}
        {m.conversations.map((c) => (
          <button
            key={c.id}
            type="button"
            className="admin-chat-person"
            onClick={async () => {
              await m.open(c.id);
              document.getElementById('live-messages')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            <span className="admin-chat-avatar">{(c.subject || 'V').trim().slice(0, 1).toUpperCase()}</span>
            <span className="chat-person-copy">
              <b>{c.subject || 'Visitor conversation'}</b>
              <small>Visitor ID: {c.visitor_id.slice(0, 8)}…</small>
              <small>{timeLabel(c.created_at)}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
