import { useRef, useState, type FormEvent } from 'react';
import { Lock, LogOut, Trash2, Upload } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/portfolioData';
import { useScrollStage } from '../hooks/useScrollStage';
import type { ConversationRecord } from './ContactSection';
import type { SoftwareDownloadItem } from './ProjectsGallerySection';
import { SectionVideoBackground } from './SectionVideoBackground';
import {
  validateImageFile,
  validateLiveUrl,
  validateOptionalUrl,
  validateSoftwareFile,
} from '../utils/portfolioLogic';

export interface AdminAssetItem {
  id: string;
  title: string;
  asset_type: 'profile' | 'project' | 'gallery';
  public_url: string;
  storage_path: string;
}

export interface AdminProjectItem {
  id: string;
  title: string;
  live_url: string;
  storage_path: string;
}

interface AdminSectionProps {
  videosEnabled?: boolean;
  configured: boolean;
  isAdmin: boolean;
  adminStatus: string;
  profilePreviewUrl: string | null;
  profilePreviewTitle: string;
  profilePreviewStatus: string;
  adminAssets: AdminAssetItem[];
  adminProjects: AdminProjectItem[];
  adminSoftware: SoftwareDownloadItem[];
  adminChats: ConversationRecord[];
  onAdminLogin: (email: string, password: string) => Promise<void>;
  onAdminLogout: () => Promise<void>;
  onUploadAsset: (type: 'profile' | 'gallery', title: string, file: File) => Promise<string>;
  onDeleteAsset: (asset: AdminAssetItem) => Promise<void>;
  onPublishProject: (payload: {
    title: string;
    description: string;
    liveUrl: string;
    tags: string;
    file: File;
  }) => Promise<string>;
  onDeleteProject: (project: AdminProjectItem) => Promise<void>;
  onPublishSoftware: (payload: {
    title: string;
    description: string;
    version: string;
    liveUrl: string;
    file: File;
  }) => Promise<string>;
  onDeleteSoftware: (sw: SoftwareDownloadItem) => Promise<void>;
  onOpenAdminChat: (conversationId: string) => Promise<void>;
}

const TEXT_SHADOW = '[text-shadow:0_2px_12px_rgba(0,0,0,0.98),0_0_24px_rgba(4,8,18,0.92)]';

export function AdminSection({
  videosEnabled = true,
  configured,
  isAdmin,
  adminStatus,
  profilePreviewUrl,
  profilePreviewTitle,
  profilePreviewStatus,
  adminAssets,
  adminProjects,
  adminSoftware,
  adminChats,
  onAdminLogin,
  onAdminLogout,
  onUploadAsset,
  onDeleteAsset,
  onPublishProject,
  onDeleteProject,
  onPublishSoftware,
  onDeleteSoftware,
  onOpenAdminChat,
}: AdminSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useScrollStage(sectionRef);

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [assetType, setAssetType] = useState<'profile' | 'gallery'>('profile');
  const [assetTitle, setAssetTitle] = useState('');
  const [assetFile, setAssetFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const assetFileRef = useRef<HTMLInputElement>(null);

  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projUrl, setProjUrl] = useState('');
  const [projTags, setProjTags] = useState('');
  const [projFile, setProjFile] = useState<File | null>(null);
  const [projStatus, setProjStatus] = useState('');
  const projFileRef = useRef<HTMLInputElement>(null);

  const [swTitle, setSwTitle] = useState('');
  const [swDesc, setSwDesc] = useState('');
  const [swVersion, setSwVersion] = useState('');
  const [swUrl, setSwUrl] = useState('');
  const [swFile, setSwFile] = useState<File | null>(null);
  const [swStatus, setSwStatus] = useState('');
  const swFileRef = useRef<HTMLInputElement>(null);

  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    await onAdminLogin(adminEmail.trim(), adminPassword);
  };

  const handleAssetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateImageFile(assetFile);
    if (!check.valid || !assetFile) {
      setUploadStatus(check.error || 'Select a valid image.');
      return;
    }
    setUploadStatus('Uploading...');
    const msg = await onUploadAsset(assetType, assetTitle.trim() || assetFile.name, assetFile);
    setUploadStatus(msg);
    if (msg.toLowerCase().includes('uploaded')) {
      setAssetTitle('');
      setAssetFile(null);
      if (assetFileRef.current) assetFileRef.current.value = '';
    }
  };

  const handleProjectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const urlCheck = validateLiveUrl(projUrl);
    if (!urlCheck.valid || !urlCheck.href) {
      setProjStatus(urlCheck.error || 'Live website link must start with https://.');
      return;
    }
    if (!projTitle.trim() || !projDesc.trim()) {
      setProjStatus('Project name, description, and screenshot are required.');
      return;
    }
    const imgCheck = validateImageFile(projFile);
    if (!imgCheck.valid || !projFile) {
      setProjStatus(imgCheck.error || 'Select a valid project screenshot.');
      return;
    }
    setProjStatus('Uploading project screenshot...');
    const msg = await onPublishProject({
      title: projTitle.trim(),
      description: projDesc.trim(),
      liveUrl: urlCheck.href,
      tags: projTags.trim(),
      file: projFile,
    });
    setProjStatus(msg);
    if (msg.toLowerCase().includes('publish')) {
      setProjTitle('');
      setProjDesc('');
      setProjUrl('');
      setProjTags('');
      setProjFile(null);
      if (projFileRef.current) projFileRef.current.value = '';
    }
  };

  const handleSoftwareSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!swTitle.trim()) {
      setSwStatus('Software name and setup file are required.');
      return;
    }
    const swCheck = validateSoftwareFile(swFile);
    if (!swCheck.valid || !swFile) {
      setSwStatus(swCheck.error || 'Select a valid setup file.');
      return;
    }
    const urlCheck = validateOptionalUrl(swUrl);
    if (!urlCheck.valid) {
      setSwStatus(urlCheck.error || 'Website URL is invalid.');
      return;
    }
    setSwStatus('Uploading setup file...');
    const msg = await onPublishSoftware({
      title: swTitle.trim(),
      description: swDesc.trim(),
      version: swVersion.trim() || '1.0',
      liveUrl: urlCheck.href,
      file: swFile,
    });
    setSwStatus(msg);
    if (msg.toLowerCase().includes('publish')) {
      setSwTitle('');
      setSwDesc('');
      setSwVersion('');
      setSwUrl('');
      setSwFile(null);
      if (swFileRef.current) swFileRef.current.value = '';
    }
  };

  return (
    <section
      ref={sectionRef}
      id="admin"
      data-scroll-progress={progress.toFixed(2)}
      className="relative overflow-x-clip border-b border-slate-200 py-16 sm:py-24"
    >
      <SectionVideoBackground
        sectionId="admin"
        src={MEDIA_ASSETS.videos.skills}
        enabled={videosEnabled}
        scrollProgress={progress}
      />

      <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <p className={`text-xs font-semibold text-[#FACC15] ${TEXT_SHADOW}`}>
            Owner workspace
          </p>
          <h2 className={`mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white ${TEXT_SHADOW}`}>
            Admin Panel
          </h2>
          <p className={`mt-2 text-sm text-slate-100 ${TEXT_SHADOW}`}>
            Only the verified Supabase admin account can publish profile photos, gallery items, projects, software setups, and manage visitor chats.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Admin Login Column */}
          <form
            onSubmit={handleLogin}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 shadow-md backdrop-blur-md self-start"
          >
            <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
              Admin login
            </h3>

            <div className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="adminEmail" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Admin email
                </label>
                <input
                  id="adminEmail"
                  type="email"
                  autoComplete="username"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="Your admin email"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#0055FF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="adminPassword" className="block text-xs font-semibold text-[#0F172A] dark:text-white mb-1.5">
                  Password
                </label>
                <input
                  id="adminPassword"
                  type="password"
                  autoComplete="current-password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/25 bg-white dark:bg-black/35 px-3.5 py-2.5 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:border-[#0055FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {!isAdmin ? (
                <button
                  type="submit"
                  disabled={!configured}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-5 py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
                  <span>Login</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onAdminLogout}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-slate-100 px-5 py-2 text-xs font-semibold text-[#0F172A] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              )}
            </div>

            <p role="status" className="mt-3 text-xs text-slate-600 dark:text-slate-300">
              {adminStatus}
            </p>

            <div className="mt-4 rounded-xl border border-[#FACC15] bg-[#FEF9C3] p-3.5 text-xs font-medium text-[#0F172A]">
              Admin access is verified by Supabase role metadata. No admin password is stored in client code.
            </div>
          </form>

          {/* Admin Management Tools Column */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/25 bg-white/95 dark:bg-[#040812]/80 p-6 text-[#0F172A] dark:text-white shadow-md backdrop-blur-md">
            {!isAdmin ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center text-center p-6">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF9C3] border border-[#FACC15]">
                  <Lock className="h-6 w-6 text-[#0055FF]" aria-hidden="true" />
                </div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Admin upload and publishing controls appear here after verified admin sign-in.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Profile & Gallery Upload */}
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                    My profile picture &amp; gallery
                  </h3>
                  <div className="mt-3 flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    {profilePreviewUrl && (
                      <img
                        src={profilePreviewUrl}
                        alt="Current profile preview"
                        className="h-16 w-16 rounded-full object-cover border-2 border-[#FACC15]"
                      />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {profilePreviewTitle}
                      </p>
                      <p className="text-xs text-slate-600">
                        {profilePreviewStatus}
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleAssetSubmit} className="mt-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="assetType" className="block text-xs font-semibold mb-1 text-[#0F172A] dark:text-white">
                          Upload type
                        </label>
                        <select
                          id="assetType"
                          value={assetType}
                          onChange={(e) => setAssetType(e.target.value as 'profile' | 'gallery')}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A]"
                        >
                          <option value="profile">Profile picture</option>
                          <option value="gallery">Gallery photo</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="assetTitle" className="block text-xs font-semibold mb-1 text-[#0F172A] dark:text-white">
                          Photo title
                        </label>
                        <input
                          id="assetTitle"
                          maxLength={100}
                          value={assetTitle}
                          onChange={(e) => setAssetTitle(e.target.value)}
                          placeholder="e.g. My profile photo"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="assetFile" className="block text-xs font-semibold mb-1 text-[#0F172A] dark:text-white">
                        Choose image (JPG, PNG, WEBP, GIF — max 5 MB)
                      </label>
                      <input
                        ref={assetFileRef}
                        id="assetFile"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={(e) => setAssetFile(e.target.files?.[0] || null)}
                        className="block w-full text-xs text-slate-600 dark:text-slate-300"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
                      <span>Upload photo</span>
                    </button>
                    {uploadStatus && <p className="text-xs font-semibold text-[#0055FF] dark:text-[#FACC15]">{uploadStatus}</p>}
                  </form>

                  {adminAssets.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {adminAssets.map((a) => {
                        const key = `asset-${a.id}`;
                        return (
                          <div key={a.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#0F172A]">
                            <span>
                              <strong>{a.title}</strong> · {a.asset_type}
                            </span>
                            {confirmDeleteKey === key ? (
                              <span className="inline-flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    setConfirmDeleteKey(null);
                                    await onDeleteAsset(a);
                                  }}
                                  className="font-semibold text-rose-600 hover:underline cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="text-slate-600 hover:underline cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(key)}
                                className="inline-flex items-center gap-1 text-rose-600 hover:underline cursor-pointer shrink-0"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Publish New Project */}
                <div className="pt-6 border-t border-slate-200">
                  <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                    Add a new project
                  </h3>
                  <form onSubmit={handleProjectSubmit} className="mt-3 space-y-3">
                    <input
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      maxLength={120}
                      placeholder="Project name *"
                      aria-label="Project name"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
                    />
                    <textarea
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                      maxLength={800}
                      rows={3}
                      placeholder="Project description *"
                      aria-label="Project description"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
                    />
                    <input
                      type="url"
                      value={projUrl}
                      onChange={(e) => setProjUrl(e.target.value)}
                      maxLength={500}
                      placeholder="Live website link (https://...) *"
                      aria-label="Live website link"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
                    />
                    <input
                      value={projTags}
                      onChange={(e) => setProjTags(e.target.value)}
                      maxLength={200}
                      placeholder="Skills / tags (comma separated)"
                      aria-label="Project tags"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
                    />
                    <input
                      ref={projFileRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      aria-label="Project screenshot"
                      onChange={(e) => setProjFile(e.target.files?.[0] || null)}
                      className="block w-full text-xs text-slate-600 dark:text-slate-300"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      Publish project
                    </button>
                    {projStatus && <p className="text-xs font-semibold text-[#0055FF] dark:text-[#FACC15]">{projStatus}</p>}
                  </form>

                  {adminProjects.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {adminProjects.map((p) => {
                        const key = `proj-${p.id}`;
                        return (
                          <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#0F172A]">
                            <span className="truncate">
                              <strong>{p.title}</strong> · {p.live_url}
                            </span>
                            {confirmDeleteKey === key ? (
                              <span className="inline-flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    setConfirmDeleteKey(null);
                                    await onDeleteProject(p);
                                  }}
                                  className="font-semibold text-rose-600 hover:underline cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="text-slate-600 hover:underline cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(key)}
                                className="text-rose-600 hover:underline shrink-0 cursor-pointer"
                              >
                                Delete project
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Publish Software Setup */}
                <div className="pt-6 border-t border-slate-200">
                  <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                    Publish software setup
                  </h3>
                  <form onSubmit={handleSoftwareSubmit} className="mt-3 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={swTitle}
                        onChange={(e) => setSwTitle(e.target.value)}
                        maxLength={120}
                        placeholder="Software name *"
                        aria-label="Software name"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
                      />
                      <input
                        value={swVersion}
                        onChange={(e) => setSwVersion(e.target.value)}
                        maxLength={40}
                        placeholder="Version (e.g. 1.0.0)"
                        aria-label="Software version"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
                      />
                    </div>
                    <textarea
                      value={swDesc}
                      onChange={(e) => setSwDesc(e.target.value)}
                      maxLength={800}
                      rows={2}
                      placeholder="What does this software do?"
                      aria-label="Software description"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
                    />
                    <input
                      type="url"
                      value={swUrl}
                      onChange={(e) => setSwUrl(e.target.value)}
                      maxLength={500}
                      placeholder="Related website/live URL (optional)"
                      aria-label="Related software URL"
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-slate-400"
                    />
                    <input
                      ref={swFileRef}
                      type="file"
                      aria-label="Setup file"
                      onChange={(e) => setSwFile(e.target.files?.[0] || null)}
                      className="block w-full text-xs text-slate-600 dark:text-slate-300"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0055FF] hover:bg-[#0044CC] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      Upload setup
                    </button>
                    {swStatus && <p className="text-xs font-semibold text-[#0055FF] dark:text-[#FACC15]">{swStatus}</p>}
                  </form>

                  {adminSoftware.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {adminSoftware.map((sw) => {
                        const key = `sw-${sw.id}`;
                        return (
                          <div key={sw.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#0F172A]">
                            <span className="truncate">
                              <strong>{sw.title}</strong> · {sw.file_name}
                            </span>
                            {confirmDeleteKey === key ? (
                              <span className="inline-flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    setConfirmDeleteKey(null);
                                    await onDeleteSoftware(sw);
                                  }}
                                  className="font-semibold text-rose-600 hover:underline cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="text-slate-600 hover:underline cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(key)}
                                className="text-rose-600 hover:underline shrink-0 cursor-pointer"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Visitor Chats */}
                <div className="pt-6 border-t border-slate-200">
                  <h3 className="font-display text-lg font-bold text-[#0F172A] dark:text-white">
                    Visitor chats
                  </h3>
                  <div className="mt-3 space-y-2">
                    {adminChats.length === 0 ? (
                      <p className="text-xs text-slate-600 dark:text-slate-300">No visitor messages yet.</p>
                    ) : (
                      adminChats.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onOpenAdminChat(c.id)}
                          className="w-full flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs hover:border-[#0055FF] cursor-pointer"
                        >
                          <span>
                            <strong className="block text-[#0F172A]">
                              {c.subject || 'Visitor conversation'}
                            </strong>
                            <span className="text-slate-600">Visitor: {c.visitor_id.slice(0, 8)}…</span>
                          </span>
                          <span className="font-semibold text-[#0055FF]">Open thread</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
