import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Download,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { ADMIN_EMAIL, auth, googleProvider } from '../firebase';
import {
  deleteInquiry,
  setInquiryStatus,
  subscribeToInquiries,
  type InquiryRecord,
} from '../services/inquiriesService';
import {
  SITE_LOCK_MAX_MESSAGE,
  SITE_LOCK_MAX_TITLE,
  type SiteLockState,
} from '../hooks/useSiteLock';
import type {
  AchievementItem,
  DisciplineItem,
  GalleryFrame,
  SiteContent,
  SocialChannel,
  WorldDiscoveryItem,
} from '../types/siteContent';

type AdminTab =
  | 'messages'
  | 'hero'
  | 'about'
  | 'world'
  | 'gallery'
  | 'achievements'
  | 'contact'
  | 'security';

interface AdminPortalModalProps {
  isOpen: boolean;
  isUnlocked: boolean;
  content: SiteContent;
  siteLock: SiteLockState;
  savingSiteLock: boolean;
  onUpdateSiteLock: (
    next: SiteLockState,
    syncToCloud: boolean,
  ) => Promise<{ syncedCloud: boolean }>;
  onClose: () => void;
  onUnlock: (password: string) => boolean;
  onLock: () => void;
  onSaveContent: (next: SiteContent) => void;
  onResetContent: () => void;
  onChangePassword: (
    currentPassword: string,
    newPassword: string,
  ) => { ok: boolean; error?: string };
}

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'messages', label: 'Messages' },
  { id: 'hero', label: 'Hero & Profile' },
  { id: 'about', label: 'About Me' },
  { id: 'world', label: 'My World' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact & Footer' },
  { id: 'security', label: 'Security & Data' },
];

const inputClass =
  'w-full border border-border bg-background px-3.5 py-2.5 font-mono text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-cyber focus:outline-none';
const labelClass =
  'mb-1.5 block font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground';

export function AdminPortalModal({
  isOpen,
  isUnlocked,
  content,
  siteLock,
  savingSiteLock,
  onUpdateSiteLock,
  onClose,
  onUnlock,
  onLock,
  onSaveContent,
  onResetContent,
  onChangePassword,
}: AdminPortalModalProps) {
  const [passwordInput, setPasswordInput] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('messages');
  const [draft, setDraft] = useState<SiteContent>(content);
  const [saveNotice, setSaveNotice] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Website Lock state inside Security & Data
  const [lockTitleDraft, setLockTitleDraft] = useState(siteLock.lockTitle);
  const [lockMessageDraft, setLockMessageDraft] = useState(siteLock.lockMessage);
  const [lockNotice, setLockNotice] = useState('');

  // Firebase Admin Inbox state
  const [authReady, setAuthReady] = useState(false);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleSignInError, setGoogleSignInError] = useState('');
  const [googleSigningIn, setGoogleSigningIn] = useState(false);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiriesError, setInquiriesError] = useState('');
  const [inboxFilter, setInboxFilter] = useState<'all' | 'unread'>('all');
  const [busyInquiryId, setBusyInquiryId] = useState<string | null>(null);

  // Password change state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMessage, setPassMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const isVerifiedAdmin = Boolean(
    googleUser &&
      googleUser.emailVerified &&
      googleUser.email?.toLowerCase() === ADMIN_EMAIL,
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setGoogleUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!isOpen || !isUnlocked || !authReady || !isVerifiedAdmin) {
      setInquiries([]);
      setInquiriesLoading(false);
      return;
    }

    setInquiriesLoading(true);
    setInquiriesError('');
    const unsubscribe = subscribeToInquiries(
      (items) => {
        setInquiries(items);
        setInquiriesLoading(false);
      },
      () => {
        setInquiriesError('Unable to load visitor messages. Please verify admin permissions.');
        setInquiriesLoading(false);
      },
    );

    return unsubscribe;
  }, [isOpen, isUnlocked, authReady, isVerifiedAdmin]);

  const unreadCount = useMemo(
    () => inquiries.filter((item) => item.status === 'unread').length,
    [inquiries],
  );

  const visibleInquiries = useMemo(
    () =>
      inboxFilter === 'unread'
        ? inquiries.filter((item) => item.status === 'unread')
        : inquiries,
    [inquiries, inboxFilter],
  );

  useEffect(() => {
    if (isOpen) {
      setDraft(content);
      setLockTitleDraft(siteLock.lockTitle);
      setLockMessageDraft(siteLock.lockMessage);
      setLockNotice('');
      setAuthError('');
      setSaveNotice('');
      setConfirmReset(false);
    }
  }, [isOpen, content, siteLock.lockTitle, siteLock.lockMessage]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleGoogleInboxConnect() {
    setGoogleSignInError('');
    setGoogleSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (
        !cred.user.emailVerified ||
        cred.user.email?.toLowerCase() !== ADMIN_EMAIL
      ) {
        await signOut(auth);
        setGoogleSignInError(
          `Access restricted. Please sign in with ${ADMIN_EMAIL}.`,
        );
      }
    } catch {
      setGoogleSignInError('Google sign-in was cancelled or blocked. Please try again.');
    } finally {
      setGoogleSigningIn(false);
    }
  }

  async function handleGoogleInboxDisconnect() {
    await signOut(auth);
    setInquiries([]);
  }

  async function handleToggleInquiryStatus(item: InquiryRecord) {
    setBusyInquiryId(item.id);
    setInquiriesError('');
    try {
      await setInquiryStatus(item.id, item.status === 'read' ? 'unread' : 'read');
    } catch {
      setInquiriesError('Failed to update message status.');
    } finally {
      setBusyInquiryId(null);
    }
  }

  async function handleDeleteInquiry(id: string) {
    setBusyInquiryId(id);
    setInquiriesError('');
    try {
      await deleteInquiry(id);
    } catch {
      setInquiriesError('Failed to delete message.');
    } finally {
      setBusyInquiryId(null);
    }
  }

  async function handleApplyWebsiteLock(nextLocked: boolean) {
    setLockNotice('');
    try {
      const result = await onUpdateSiteLock(
        {
          locked: nextLocked,
          lockTitle: lockTitleDraft,
          lockMessage: lockMessageDraft,
        },
        isVerifiedAdmin,
      );
      if (nextLocked) {
        setLockNotice(
          result.syncedCloud
            ? 'Website is now LOCKED for all visitors.'
            : 'Website locked on this browser. Connect Google to lock for all visitors.',
        );
      } else {
        setLockNotice(
          result.syncedCloud
            ? 'Website is now UNLOCKED and live for everyone.'
            : 'Website unlocked on this browser.',
        );
      }
    } catch {
      setLockNotice('Unable to update cloud lock setting. Please verify Google sign-in.');
    }
  }

  function handleAuthSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (onUnlock(passwordInput)) {
      setPasswordInput('');
      setAuthError('');
    } else {
      setAuthError('Invalid access password. Try again.');
    }
  }

  function handleSave() {
    onSaveContent(draft);
    setSaveNotice('Changes saved and published live.');
    setTimeout(() => setSaveNotice(''), 2600);
  }

  function handleFileToDataUrl(
    file: File | undefined,
    onLoaded: (dataUrl: string) => void,
  ) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'athif-portfolio-config.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImportJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SiteContent;
        if (parsed && parsed.hero && parsed.about && parsed.gallery) {
          setDraft(parsed);
          onSaveContent(parsed);
          setSaveNotice('Configuration imported and applied.');
          setTimeout(() => setSaveNotice(''), 2600);
        }
      } catch {
        setSaveNotice('Invalid configuration JSON file.');
      }
    };
    reader.readAsText(file);
  }

  function handlePasswordSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (newPass !== confirmPass) {
      setPassMessage({ type: 'err', text: 'New password and confirmation do not match.' });
      return;
    }
    const res = onChangePassword(currentPass, newPass);
    if (res.ok) {
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setPassMessage({ type: 'ok', text: 'Admin password updated successfully.' });
    } else {
      setPassMessage({ type: 'err', text: res.error ?? 'Unable to update password.' });
    }
  }

  // Lock Gate
  if (!isUnlocked) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin Portal Login"
        className="fixed inset-0 z-50 flex items-center justify-center bg-background/92 p-4 backdrop-blur-md"
        onClick={onClose}
      >
        <div
          className="glass-panel w-full max-w-md rounded-3xl p-6 md:p-8"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-cyber" aria-hidden="true" />
              <div>
                <h2 className="font-mono text-sm font-semibold uppercase tracking-[0.22em] text-foreground">
                  Admin Portal
                </h2>
                <p className="font-mono text-[11px] text-muted-foreground">
                  Shortcut: Ctrl + E
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Portal"
              className="btn-hacker-outline !min-h-[38px] !w-10 !p-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="admin-password-input" className={labelClass}>
                Enter Access Password
              </label>
              <div className="relative">
                <input
                  id="admin-password-input"
                  type={showLoginPass ? 'text' : 'password'}
                  autoFocus
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((v) => !v)}
                  aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-cyber"
                >
                  {showLoginPass ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <p role="alert" className="font-mono text-xs text-cyber-soft">
                {authError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3">
              <button type="button" onClick={onClose} className="btn-hacker-outline">
                Cancel
              </button>
              <button type="submit" className="btn-hacker-primary">
                <KeyRound className="h-4 w-4" aria-hidden="true" />
                <span>Unlock</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin Portal Editor"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/92 p-3 backdrop-blur-md md:p-6"
    >
      <div className="glass-panel flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl">
        {/* Modal Header */}
        <div className="glass-toolbar flex flex-wrap items-center justify-between gap-4 rounded-t-3xl border-x-0 border-t-0 px-5 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-cyber" aria-hidden="true" />
            <div>
              <h2 className="font-mono text-sm font-semibold uppercase tracking-[0.22em] text-foreground">
                Admin Control Portal
              </h2>
              <p className="font-mono text-[11px] text-muted-foreground">
                Edit every section live · Press Ctrl + E anytime
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {saveNotice && (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-cyber">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {saveNotice}
              </span>
            )}
            <button type="button" onClick={handleSave} className="btn-hacker-primary !min-h-[40px] !px-4 !py-2">
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Changes</span>
            </button>
            <button
              type="button"
              onClick={onLock}
              className="btn-hacker-outline !min-h-[40px] !px-4 !py-2"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lock</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Portal"
              className="btn-hacker-outline !min-h-[40px] !w-10 !p-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="glass-toolbar flex gap-1 overflow-x-auto border-x-0 border-t-0 px-4 py-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`btn-hacker-tab ${
                activeTab === tab.id
                  ? 'bg-cyber-gradient font-semibold text-primary-foreground'
                  : 'text-muted-foreground hover:text-cyber'
              }`}
            >
              {tab.id === 'messages' && unreadCount > 0
                ? `${tab.label} (${unreadCount})`
                : tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 md:p-8">
          {activeTab === 'messages' && (
            <div className="space-y-6">
              {!authReady ? (
                <div className="border border-border bg-background/70 p-8 text-center font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Checking inbox session...
                </div>
              ) : !isVerifiedAdmin ? (
                <div className="mx-auto max-w-lg space-y-5 border border-border bg-background/80 p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-cyber/40 bg-cyber/10 text-cyber">
                    <Inbox className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-semibold tracking-wide text-foreground">
                      Visitor Messages Inbox
                    </h3>
                    <p className="mt-2 text-sm font-light text-muted-foreground">
                      Connect with your verified Google account ({ADMIN_EMAIL}) to load and manage messages sent through your contact form.
                    </p>
                  </div>

                  {googleSignInError && (
                    <p role="alert" className="font-mono text-xs text-rose-400">
                      {googleSignInError}
                    </p>
                  )}

                  <div className="flex justify-center">
                    <button
                      type="button"
                      disabled={googleSigningIn}
                      onClick={handleGoogleInboxConnect}
                      className="btn-hacker-primary disabled:opacity-60"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {googleSigningIn
                          ? 'Connecting Google Inbox...'
                          : 'Sign in with Google'}
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4 border border-border bg-background/70 p-4">
                    <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
                      <span className="uppercase tracking-[0.18em] text-cyber">
                        Total: {inquiries.length}
                      </span>
                      <span className="uppercase tracking-[0.18em] text-foreground">
                        Unread: {unreadCount}
                      </span>
                      <span className="text-muted-foreground">
                        Connected: {googleUser?.email}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setInboxFilter('all')}
                        className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.15em] ${
                          inboxFilter === 'all'
                            ? 'border-cyber/60 bg-cyber/15 text-cyber'
                            : 'border-border text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() => setInboxFilter('unread')}
                        className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.15em] ${
                          inboxFilter === 'unread'
                            ? 'border-cyber/60 bg-cyber/15 text-cyber'
                            : 'border-border text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Unread ({unreadCount})
                      </button>
                      <button
                        type="button"
                        onClick={handleGoogleInboxDisconnect}
                        className="btn-hacker-outline !min-h-[34px] !px-3 !py-1 !text-[10px]"
                      >
                        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>

                  {inquiriesError && (
                    <p role="alert" className="font-mono text-xs text-rose-400">
                      {inquiriesError}
                    </p>
                  )}

                  {inquiriesLoading ? (
                    <div className="border border-border bg-background/70 p-8 text-center font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      Loading messages...
                    </div>
                  ) : visibleInquiries.length === 0 ? (
                    <div className="border border-border bg-background/70 p-8 text-center">
                      <p className="font-mono text-sm uppercase tracking-[0.18em] text-cyber">
                        {inboxFilter === 'unread'
                          ? 'No Unread Messages'
                          : 'Inbox Empty'}
                      </p>
                      <p className="mt-2 text-sm font-light text-muted-foreground">
                        Messages submitted via the Contact form will appear here automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {visibleInquiries.map((item) => {
                        const isUnread = item.status === 'unread';
                        const isBusy = busyInquiryId === item.id;
                        return (
                          <article
                            key={item.id}
                            className={`border p-5 transition-colors ${
                              isUnread
                                ? 'border-cyber/50 bg-cyber/5'
                                : 'border-border bg-background/70'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <h3 className="font-display text-base font-semibold tracking-wide text-foreground">
                                    {item.name}
                                  </h3>
                                  <span
                                    className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] ${
                                      isUnread
                                        ? 'border-cyber/60 bg-cyber/15 text-cyber'
                                        : 'border-border text-muted-foreground'
                                    }`}
                                  >
                                    {item.status}
                                  </span>
                                </div>
                                <a
                                  href={`mailto:${item.email}`}
                                  className="mt-1 inline-block font-mono text-xs text-cyber hover:underline"
                                >
                                  {item.email}
                                </a>
                              </div>

                              <span className="font-mono text-[11px] text-muted-foreground">
                                {new Date(item.createdAtMs).toLocaleString()}
                              </span>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px]">
                              <span className="rounded border border-cyber/35 bg-cyber/10 px-2.5 py-1 text-cyber">
                                Service: {item.serviceNeeded}
                              </span>
                              <span className="rounded border border-white/15 bg-white/5 px-2.5 py-1 text-foreground">
                                Amount: {item.estimatedInvestment}
                              </span>
                            </div>

                            <p className="mt-4 whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-foreground/90">
                              {item.message}
                            </p>

                            <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-border/60 pt-3">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggleInquiryStatus(item)}
                                className="btn-hacker-outline !min-h-[34px] !px-3 !py-1 !text-[10px] disabled:opacity-50"
                              >
                                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {isUnread ? 'Mark Read' : 'Mark Unread'}
                                </span>
                              </button>
                              <a
                                href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: Message from ${item.name}`)}`}
                                className="btn-hacker-outline !min-h-[34px] !px-3 !py-1 !text-[10px]"
                              >
                                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Reply</span>
                              </a>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteInquiry(item.id)}
                                className="btn-hacker-outline !min-h-[34px] !border-rose-500/40 !px-3 !py-1 !text-[10px] !text-rose-300 hover:!border-rose-400 disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'hero' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Brand Wordmark</label>
                  <input
                    type="text"
                    value={draft.brandWordmark}
                    onChange={(e) =>
                      setDraft({ ...draft, brandWordmark: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hero Kicker</label>
                  <input
                    type="text"
                    value={draft.hero.kicker}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, kicker: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>First Name (Highlighted)</label>
                  <input
                    type="text"
                    value={draft.hero.firstName}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, firstName: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Last Name</label>
                  <input
                    type="text"
                    value={draft.hero.lastName}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, lastName: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tagline Lead</label>
                  <input
                    type="text"
                    value={draft.hero.taglineLead}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, taglineLead: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tagline Highlight</label>
                  <input
                    type="text"
                    value={draft.hero.taglineHighlight}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, taglineHighlight: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Primary CTA Button Text</label>
                  <input
                    type="text"
                    value={draft.hero.primaryCta}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, primaryCta: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Secondary CTA Button Text</label>
                  <input
                    type="text"
                    value={draft.hero.secondaryCta}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, secondaryCta: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid gap-4 border-t border-border pt-6 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Profile Image URL / Path</label>
                  <input
                    type="text"
                    value={draft.hero.profileImage}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, profileImage: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                  <label className="btn-hacker-outline mt-3 !min-h-[38px] cursor-pointer !px-4 !py-2 !text-[11px]">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload New Profile Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) =>
                        handleFileToDataUrl(e.target.files?.[0], (url) =>
                          setDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, profileImage: url },
                          })),
                        )
                      }
                    />
                  </label>
                </div>

                <div>
                  <label className={labelClass}>Global Background Video URL / Path</label>
                  <input
                    type="text"
                    value={draft.globalBackgroundVideo}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        globalBackgroundVideo: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          globalBackgroundVideo:
                            '/assets/aistudio/f53387c6bc151fb8f4d8966e9ea7f40c_0f72c270.mp4',
                        })
                      }
                      className="btn-hacker-outline !min-h-[34px] !px-3 !py-1 !text-[10px]"
                    >
                      Matrix Code Video
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          globalBackgroundVideo:
                            '/assets/aistudio/From_Klickpin.com-_Unique_wedding_centerpiece_ideas_that_look_expensive_while_staying_practical_realistic_and_beginner_friendly_for_busy_people_wh_85dd4c4e.mp4',
                        })
                      }
                      className="btn-hacker-outline !min-h-[34px] !px-3 !py-1 !text-[10px]"
                    >
                      Cyber Desk Video
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>Heading Lead</label>
                  <input
                    type="text"
                    value={draft.about.headingLead}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        about: { ...draft.about, headingLead: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Heading Accent</label>
                  <input
                    type="text"
                    value={draft.about.headingAccent}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        about: { ...draft.about, headingAccent: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Subtitle</label>
                  <input
                    type="text"
                    value={draft.about.subtitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        about: { ...draft.about, subtitle: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-6">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyber">
                  Discipline Cards ({draft.about.disciplines.length})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const nextNum = String(draft.about.disciplines.length + 1).padStart(
                      2,
                      '0',
                    );
                    const newItem: DisciplineItem = {
                      id: nextNum,
                      title: 'New Security Track',
                      lead: 'Exploring defensive engineering.',
                      focusTitle: 'Core Focus',
                      focusDetail: 'Hands-on testing and protection.',
                      category: 'application',
                      studyTopics: ['Threat analysis', 'System hardening'],
                    };
                    setDraft({
                      ...draft,
                      about: {
                        ...draft.about,
                        disciplines: [...draft.about.disciplines, newItem],
                      },
                    });
                  }}
                  className="btn-hacker-outline !min-h-[38px] !px-4 !py-2 !text-[11px]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Card</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.about.disciplines.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="space-y-4 border border-border bg-background/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs text-cyber">
                        Card #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            about: {
                              ...draft.about,
                              disciplines: draft.about.disciplines.filter(
                                (_, i) => i !== idx,
                              ),
                            },
                          })
                        }
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-cyber"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid gap-3 md:grid-cols-4">
                      <div>
                        <label className={labelClass}>Index</label>
                        <input
                          type="text"
                          value={item.id}
                          onChange={(e) => {
                            const updated = [...draft.about.disciplines];
                            updated[idx] = { ...item, id: e.target.value };
                            setDraft({
                              ...draft,
                              about: { ...draft.about, disciplines: updated },
                            });
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className={labelClass}>Title</label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const updated = [...draft.about.disciplines];
                            updated[idx] = { ...item, title: e.target.value };
                            setDraft({
                              ...draft,
                              about: { ...draft.about, disciplines: updated },
                            });
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Category</label>
                        <select
                          value={item.category}
                          onChange={(e) => {
                            const updated = [...draft.about.disciplines];
                            updated[idx] = {
                              ...item,
                              category: e.target.value as DisciplineItem['category'],
                            };
                            setDraft({
                              ...draft,
                              about: { ...draft.about, disciplines: updated },
                            });
                          }}
                          className={inputClass}
                        >
                          <option value="application">application</option>
                          <option value="infrastructure">infrastructure</option>
                          <option value="investigation">investigation</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2">
                      <div>
                        <label className={labelClass}>Lead Line</label>
                        <input
                          type="text"
                          value={item.lead}
                          onChange={(e) => {
                            const updated = [...draft.about.disciplines];
                            updated[idx] = { ...item, lead: e.target.value };
                            setDraft({
                              ...draft,
                              about: { ...draft.about, disciplines: updated },
                            });
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Optional Quote</label>
                        <input
                          type="text"
                          value={item.quote ?? ''}
                          onChange={(e) => {
                            const updated = [...draft.about.disciplines];
                            updated[idx] = { ...item, quote: e.target.value };
                            setDraft({
                              ...draft,
                              about: { ...draft.about, disciplines: updated },
                            });
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Focus Subtitle</label>
                        <input
                          type="text"
                          value={item.focusTitle ?? ''}
                          onChange={(e) => {
                            const updated = [...draft.about.disciplines];
                            updated[idx] = { ...item, focusTitle: e.target.value };
                            setDraft({
                              ...draft,
                              about: { ...draft.about, disciplines: updated },
                            });
                          }}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Focus Description</label>
                        <input
                          type="text"
                          value={item.focusDetail ?? ''}
                          onChange={(e) => {
                            const updated = [...draft.about.disciplines];
                            updated[idx] = { ...item, focusDetail: e.target.value };
                            setDraft({
                              ...draft,
                              about: { ...draft.about, disciplines: updated },
                            });
                          }}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Focus Areas (comma separated)
                      </label>
                      <input
                        type="text"
                        value={item.studyTopics.join(', ')}
                        onChange={(e) => {
                          const updated = [...draft.about.disciplines];
                          updated[idx] = {
                            ...item,
                            studyTopics: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setDraft({
                            ...draft,
                            about: { ...draft.about, disciplines: updated },
                          });
                        }}
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'world' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Heading Lead</label>
                  <input
                    type="text"
                    value={draft.world.headingLead}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        world: { ...draft.world, headingLead: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Heading Accent</label>
                  <input
                    type="text"
                    value={draft.world.headingAccent}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        world: { ...draft.world, headingAccent: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Section Description</label>
                <textarea
                  rows={2}
                  value={draft.world.subtitle}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      world: { ...draft.world, subtitle: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Mindset Callout Title</label>
                  <input
                    type="text"
                    value={draft.world.mindsetTitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        world: { ...draft.world, mindsetTitle: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Mindset Callout Description</label>
                  <input
                    type="text"
                    value={draft.world.mindsetDescription}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        world: {
                          ...draft.world,
                          mindsetDescription: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-border pt-6">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyber">
                    Discovery Pillars
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const nextItem: WorldDiscoveryItem = {
                        index: String(draft.world.discoveries.length + 1).padStart(
                          2,
                          '0',
                        ),
                        title: 'New Discovery',
                        description: 'Explore a new facet of cybersecurity.',
                      };
                      setDraft({
                        ...draft,
                        world: {
                          ...draft.world,
                          discoveries: [...draft.world.discoveries, nextItem],
                        },
                      });
                    }}
                    className="btn-hacker-outline !min-h-[38px] !px-4 !py-2 !text-[11px]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Pillar</span>
                  </button>
                </div>

                {draft.world.discoveries.map((item, idx) => (
                  <div
                    key={`${item.index}-${idx}`}
                    className="grid gap-3 border border-border bg-background/70 p-4 md:grid-cols-[80px_1fr_2fr_auto]"
                  >
                    <input
                      type="text"
                      value={item.index}
                      onChange={(e) => {
                        const updated = [...draft.world.discoveries];
                        updated[idx] = { ...item, index: e.target.value };
                        setDraft({
                          ...draft,
                          world: { ...draft.world, discoveries: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const updated = [...draft.world.discoveries];
                        updated[idx] = { ...item, title: e.target.value };
                        setDraft({
                          ...draft,
                          world: { ...draft.world, discoveries: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => {
                        const updated = [...draft.world.discoveries];
                        updated[idx] = { ...item, description: e.target.value };
                        setDraft({
                          ...draft,
                          world: { ...draft.world, discoveries: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          world: {
                            ...draft.world,
                            discoveries: draft.world.discoveries.filter(
                              (_, i) => i !== idx,
                            ),
                          },
                        })
                      }
                      aria-label="Remove pillar"
                      className="inline-flex items-center justify-center px-2 text-muted-foreground hover:text-cyber"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 border-t border-border pt-6 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Closing Quote</label>
                  <input
                    type="text"
                    value={draft.world.quote}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        world: { ...draft.world, quote: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Quote Sub-Caption</label>
                  <input
                    type="text"
                    value={draft.world.quoteCaption}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        world: { ...draft.world, quoteCaption: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>Heading Lead</label>
                  <input
                    type="text"
                    value={draft.gallery.headingLead}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        gallery: { ...draft.gallery, headingLead: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Heading Accent</label>
                  <input
                    type="text"
                    value={draft.gallery.headingAccent}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        gallery: {
                          ...draft.gallery,
                          headingAccent: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Helper Prompt</label>
                  <input
                    type="text"
                    value={draft.gallery.helperText}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        gallery: { ...draft.gallery, helperText: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-6">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyber">
                  Gallery Photos ({draft.gallery.frames.length})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const newFrame: GalleryFrame = {
                      id: `frame-${Date.now()}`,
                      src: '/assets/aistudio/download_927d9ebf.jpg',
                      alt: 'New cyber frame',
                      title: 'Untitled Frame',
                      location: 'Cyber Lab',
                      cameraMeta: 'Digital Frame',
                      story: 'Captured inside the terminal universe.',
                      gridClass: '',
                    };
                    setDraft({
                      ...draft,
                      gallery: {
                        ...draft.gallery,
                        frames: [...draft.gallery.frames, newFrame],
                      },
                    });
                  }}
                  className="btn-hacker-outline !min-h-[38px] !px-4 !py-2 !text-[11px]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Photo</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.gallery.frames.map((frame, idx) => (
                  <div
                    key={frame.id}
                    className="grid gap-4 border border-border bg-background/70 p-4 md:grid-cols-[120px_1fr]"
                  >
                    <div className="space-y-2">
                      <img
                        src={frame.src}
                        alt={frame.alt}
                        className="h-28 w-full border border-border object-cover"
                      />
                      <label className="btn-hacker-outline !min-h-[34px] w-full cursor-pointer !px-2 !py-1 !text-[10px]">
                        <Upload className="h-3 w-3" aria-hidden="true" />
                        <span>Replace</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) =>
                            handleFileToDataUrl(e.target.files?.[0], (url) => {
                              const updated = [...draft.gallery.frames];
                              updated[idx] = { ...frame, src: url };
                              setDraft({
                                ...draft,
                                gallery: { ...draft.gallery, frames: updated },
                              });
                            })
                          }
                        />
                      </label>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-cyber">
                          Frame 0{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              gallery: {
                                ...draft.gallery,
                                frames: draft.gallery.frames.filter(
                                  (_, i) => i !== idx,
                                ),
                              },
                            })
                          }
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-cyber"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="grid gap-3 md:grid-cols-3">
                        <div>
                          <label className={labelClass}>Title</label>
                          <input
                            type="text"
                            value={frame.title}
                            onChange={(e) => {
                              const updated = [...draft.gallery.frames];
                              updated[idx] = { ...frame, title: e.target.value };
                              setDraft({
                                ...draft,
                                gallery: { ...draft.gallery, frames: updated },
                              });
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Location</label>
                          <input
                            type="text"
                            value={frame.location}
                            onChange={(e) => {
                              const updated = [...draft.gallery.frames];
                              updated[idx] = { ...frame, location: e.target.value };
                              setDraft({
                                ...draft,
                                gallery: { ...draft.gallery, frames: updated },
                              });
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Grid Size</label>
                          <select
                            value={frame.gridClass}
                            onChange={(e) => {
                              const updated = [...draft.gallery.frames];
                              updated[idx] = {
                                ...frame,
                                gridClass: e.target.value,
                              };
                              setDraft({
                                ...draft,
                                gallery: { ...draft.gallery, frames: updated },
                              });
                            }}
                            className={inputClass}
                          >
                            <option value="">Standard (1x1)</option>
                            <option value="md:row-span-2">Tall (1x2)</option>
                            <option value="md:col-span-2">Wide (2x1)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <label className={labelClass}>Image URL / Path</label>
                          <input
                            type="text"
                            value={frame.src}
                            onChange={(e) => {
                              const updated = [...draft.gallery.frames];
                              updated[idx] = { ...frame, src: e.target.value };
                              setDraft({
                                ...draft,
                                gallery: { ...draft.gallery, frames: updated },
                              });
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Camera / Tech Meta</label>
                          <input
                            type="text"
                            value={frame.cameraMeta}
                            onChange={(e) => {
                              const updated = [...draft.gallery.frames];
                              updated[idx] = {
                                ...frame,
                                cameraMeta: e.target.value,
                              };
                              setDraft({
                                ...draft,
                                gallery: { ...draft.gallery, frames: updated },
                              });
                            }}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <label className={labelClass}>Alt Caption</label>
                          <input
                            type="text"
                            value={frame.alt}
                            onChange={(e) => {
                              const updated = [...draft.gallery.frames];
                              updated[idx] = { ...frame, alt: e.target.value };
                              setDraft({
                                ...draft,
                                gallery: { ...draft.gallery, frames: updated },
                              });
                            }}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Story</label>
                          <input
                            type="text"
                            value={frame.story}
                            onChange={(e) => {
                              const updated = [...draft.gallery.frames];
                              updated[idx] = { ...frame, story: e.target.value };
                              setDraft({
                                ...draft,
                                gallery: { ...draft.gallery, frames: updated },
                              });
                            }}
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'achievements' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Heading Lead</label>
                  <input
                    type="text"
                    value={draft.achievements.headingLead}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        achievements: {
                          ...draft.achievements,
                          headingLead: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Heading Accent</label>
                  <input
                    type="text"
                    value={draft.achievements.headingAccent}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        achievements: {
                          ...draft.achievements,
                          headingAccent: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-6">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyber">
                  Milestones ({draft.achievements.items.length})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const nextItem: AchievementItem = {
                      year: '2027',
                      title: 'New Milestone',
                      description: 'Describe what you achieved.',
                      context: 'Category · Impact',
                    };
                    setDraft({
                      ...draft,
                      achievements: {
                        ...draft.achievements,
                        items: [nextItem, ...draft.achievements.items],
                      },
                    });
                  }}
                  className="btn-hacker-outline !min-h-[38px] !px-4 !py-2 !text-[11px]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Milestone</span>
                </button>
              </div>

              <div className="space-y-4">
                {draft.achievements.items.map((item, idx) => (
                  <div
                    key={`${item.year}-${idx}`}
                    className="grid gap-3 border border-border bg-background/70 p-4 md:grid-cols-[100px_1fr_1fr_1fr_auto]"
                  >
                    <input
                      type="text"
                      value={item.year}
                      onChange={(e) => {
                        const updated = [...draft.achievements.items];
                        updated[idx] = { ...item, year: e.target.value };
                        setDraft({
                          ...draft,
                          achievements: { ...draft.achievements, items: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const updated = [...draft.achievements.items];
                        updated[idx] = { ...item, title: e.target.value };
                        setDraft({
                          ...draft,
                          achievements: { ...draft.achievements, items: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => {
                        const updated = [...draft.achievements.items];
                        updated[idx] = { ...item, description: e.target.value };
                        setDraft({
                          ...draft,
                          achievements: { ...draft.achievements, items: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={item.context}
                      onChange={(e) => {
                        const updated = [...draft.achievements.items];
                        updated[idx] = { ...item, context: e.target.value };
                        setDraft({
                          ...draft,
                          achievements: { ...draft.achievements, items: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          achievements: {
                            ...draft.achievements,
                            items: draft.achievements.items.filter(
                              (_, i) => i !== idx,
                            ),
                          },
                        })
                      }
                      aria-label="Remove milestone"
                      className="inline-flex items-center justify-center px-2 text-muted-foreground hover:text-cyber"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <div>
                  <label className={labelClass}>Heading Lead</label>
                  <input
                    type="text"
                    value={draft.contact.headingLead}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, headingLead: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Heading Accent</label>
                  <input
                    type="text"
                    value={draft.contact.headingAccent}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: {
                          ...draft.contact,
                          headingAccent: e.target.value,
                        },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Contact Email</label>
                  <input
                    type="email"
                    value={draft.contact.email}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, email: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Contact Phone</label>
                  <input
                    type="tel"
                    value={draft.contact.phone}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, phone: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Place / Location</label>
                  <input
                    type="text"
                    value={draft.contact.location}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, location: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-border pt-6">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyber">
                    Social Channels
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const nextSocial: SocialChannel = {
                        name: 'GitHub',
                        handle: '@athifabdulazeez',
                      };
                      setDraft({
                        ...draft,
                        contact: {
                          ...draft.contact,
                          socialChannels: [
                            ...draft.contact.socialChannels,
                            nextSocial,
                          ],
                        },
                      });
                    }}
                    className="btn-hacker-outline !min-h-[38px] !px-4 !py-2 !text-[11px]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Channel</span>
                  </button>
                </div>

                {draft.contact.socialChannels.map((ch, idx) => (
                  <div
                    key={`${ch.name}-${idx}`}
                    className="grid gap-3 border border-border bg-background/70 p-4 md:grid-cols-[1fr_1fr_1.4fr_auto]"
                  >
                    <input
                      type="text"
                      placeholder="Label (e.g. Pinterest I)"
                      value={ch.name}
                      onChange={(e) => {
                        const updated = [...draft.contact.socialChannels];
                        updated[idx] = { ...ch, name: e.target.value };
                        setDraft({
                          ...draft,
                          contact: { ...draft.contact, socialChannels: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <input
                      type="text"
                      placeholder="Handle"
                      value={ch.handle}
                      onChange={(e) => {
                        const updated = [...draft.contact.socialChannels];
                        updated[idx] = { ...ch, handle: e.target.value };
                        setDraft({
                          ...draft,
                          contact: { ...draft.contact, socialChannels: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <input
                      type="url"
                      placeholder="Optional link URL (https://...)"
                      value={ch.url ?? ''}
                      onChange={(e) => {
                        const updated = [...draft.contact.socialChannels];
                        updated[idx] = { ...ch, url: e.target.value };
                        setDraft({
                          ...draft,
                          contact: { ...draft.contact, socialChannels: updated },
                        });
                      }}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          contact: {
                            ...draft.contact,
                            socialChannels: draft.contact.socialChannels.filter(
                              (_, i) => i !== idx,
                            ),
                          },
                        })
                      }
                      aria-label="Remove channel"
                      className="inline-flex items-center justify-center px-2 text-muted-foreground hover:text-cyber"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-6">
                <label className={labelClass}>Footer Copyright Text</label>
                <input
                  type="text"
                  value={draft.footerText}
                  onChange={(e) =>
                    setDraft({ ...draft, footerText: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-8">
              {/* Website Lock Control */}
              <div className="space-y-5 border border-cyber/30 bg-background/80 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-4">
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyber">
                      Website Access Lock
                    </p>
                    <p className="mt-1 text-sm font-light text-muted-foreground">
                      Temporarily lock public access to the portfolio whenever needed. Press Ctrl + E anytime to unlock.
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] ${
                      siteLock.locked
                        ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                        : 'border-cyber/50 bg-cyber/10 text-cyber'
                    }`}
                  >
                    {siteLock.locked ? (
                      <>
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Website Locked</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unlocked · Public</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>Lock Screen Heading</label>
                    <input
                      type="text"
                      maxLength={SITE_LOCK_MAX_TITLE}
                      value={lockTitleDraft}
                      onChange={(e) => setLockTitleDraft(e.target.value)}
                      placeholder="SYSTEM LOCKED"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Lock Screen Message</label>
                    <input
                      type="text"
                      maxLength={SITE_LOCK_MAX_MESSAGE}
                      value={lockMessageDraft}
                      onChange={(e) => setLockMessageDraft(e.target.value)}
                      placeholder="This portfolio is temporarily locked by the administrator."
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    {siteLock.locked ? (
                      <button
                        type="button"
                        disabled={savingSiteLock}
                        onClick={() => handleApplyWebsiteLock(false)}
                        className="btn-hacker-primary disabled:opacity-60"
                      >
                        <Unlock className="h-4 w-4" aria-hidden="true" />
                        <span>Unlock Website</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={savingSiteLock}
                        onClick={() => handleApplyWebsiteLock(true)}
                        className="btn-hacker-outline !border-rose-500/50 !text-rose-300 hover:!border-rose-400 disabled:opacity-60"
                      >
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        <span>Lock Website</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={savingSiteLock}
                      onClick={() => handleApplyWebsiteLock(siteLock.locked)}
                      className="btn-hacker-outline disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>Save Lock Settings</span>
                    </button>
                  </div>

                  {!isVerifiedAdmin && (
                    <button
                      type="button"
                      disabled={googleSigningIn}
                      onClick={handleGoogleInboxConnect}
                      className="btn-hacker-outline !min-h-[38px] !px-3.5 !py-1.5 !text-[10px]"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign in with Google to Sync Worldwide</span>
                    </button>
                  )}
                </div>

                {lockNotice && (
                  <p role="status" className="font-mono text-xs text-cyber">
                    {lockNotice}
                  </p>
                )}
              </div>

              <div className="grid gap-8 md:grid-cols-2">
                <form
                  onSubmit={handlePasswordSubmit}
                  className="space-y-4 border border-border bg-background/70 p-6"
                >
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyber">
                    Change Admin Password
                  </p>
                <div>
                  <label className={labelClass}>Current Password</label>
                  <input
                    type="password"
                    value={currentPass}
                    onChange={(e) => setCurrentPass(e.target.value)}
                    placeholder="Current password"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>New Password</label>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Minimum 4 characters"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Re-enter new password"
                    className={inputClass}
                  />
                </div>

                {passMessage && (
                  <p
                    role="alert"
                    className={`font-mono text-xs ${
                      passMessage.type === 'ok'
                        ? 'text-cyber'
                        : 'text-cyber-soft'
                    }`}
                  >
                    {passMessage.text}
                  </p>
                )}

                <button type="submit" className="btn-hacker-primary">
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Update Password</span>
                </button>
              </form>

              <div className="space-y-5 border border-border bg-background/70 p-6">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyber">
                  Backup &amp; Restore
                </p>
                <p className="text-sm font-light text-muted-foreground">
                  Export your edited website configuration as JSON, import a saved
                  backup, or restore the factory defaults.
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="btn-hacker-outline"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Export JSON</span>
                  </button>

                  <label className="btn-hacker-outline cursor-pointer">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>Import JSON</span>
                    <input
                      type="file"
                      accept="application/json"
                      className="sr-only"
                      onChange={handleImportJson}
                    />
                  </label>
                </div>

                <div className="border-t border-border pt-5">
                  {confirmReset ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-xs text-cyber-soft">
                        Restore all sections to default?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onResetContent();
                          setConfirmReset(false);
                          setSaveNotice('Restored default content.');
                        }}
                        className="btn-hacker-primary !min-h-[38px] !px-4 !py-2 !text-[11px]"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="btn-hacker-outline !min-h-[38px] !px-4 !py-2 !text-[11px]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="btn-hacker-outline"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Reset All Content</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
