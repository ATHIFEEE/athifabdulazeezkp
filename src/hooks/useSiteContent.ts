import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SITE_CONTENT } from '../data/portfolioData';
import type { SiteContent } from '../types/siteContent';

const CONTENT_STORAGE_KEY = 'athif_hacker_site_content_v4';
const PASSWORD_STORAGE_KEY = 'athif_hacker_admin_pass_v2';

function hashSecret(secret: string): string {
  // Deterministic lightweight hash for client-side local persistence
  let h1 = 0xdeadbeef ^ secret.length;
  let h2 = 0x41c6ce57 ^ secret.length;
  for (let i = 0; i < secret.length; i++) {
    const ch = secret.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `h_${(4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16)}`;
}

function getStoredPasswordHash(): string {
  try {
    const saved = localStorage.getItem(PASSWORD_STORAGE_KEY);
    return saved || hashSecret('brabus900');
  } catch {
    return hashSecret('brabus900');
  }
}

function loadStoredContent(): SiteContent {
  try {
    const raw = localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    const mergedHero = { ...DEFAULT_SITE_CONTENT.hero, ...parsed.hero };
    if (mergedHero.profileImage === '/assets/aistudio/unnamed__3__5b37343d.jpg') {
      mergedHero.profileImage = DEFAULT_SITE_CONTENT.hero.profileImage;
    }
    return {
      brandWordmark: parsed.brandWordmark ?? DEFAULT_SITE_CONTENT.brandWordmark,
      globalBackgroundVideo:
        parsed.globalBackgroundVideo ?? DEFAULT_SITE_CONTENT.globalBackgroundVideo,
      hero: mergedHero,
      about: { ...DEFAULT_SITE_CONTENT.about, ...parsed.about },
      world: { ...DEFAULT_SITE_CONTENT.world, ...parsed.world },
      gallery: { ...DEFAULT_SITE_CONTENT.gallery, ...parsed.gallery },
      achievements: { ...DEFAULT_SITE_CONTENT.achievements, ...parsed.achievements },
      contact: {
        ...DEFAULT_SITE_CONTENT.contact,
        ...parsed.contact,
        location:
          parsed.contact?.location?.trim() || DEFAULT_SITE_CONTENT.contact.location,
      },
      footerText: parsed.footerText ?? DEFAULT_SITE_CONTENT.footerText,
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent>(() => loadStoredContent());
  const [passwordHash, setPasswordHash] = useState<string>(() =>
    getStoredPasswordHash(),
  );

  useEffect(() => {
    try {
      localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(content));
    } catch {
      // Ignore quota errors if very large local file was uploaded
    }
  }, [content]);

  const updateContent = useCallback((next: SiteContent) => {
    setContent(next);
  }, []);

  const resetContent = useCallback(() => {
    setContent(DEFAULT_SITE_CONTENT);
    try {
      localStorage.removeItem(CONTENT_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const verifyPassword = useCallback(
    (input: string) => hashSecret(input) === passwordHash,
    [passwordHash],
  );

  const changePassword = useCallback(
    (currentInput: string, nextInput: string): { ok: boolean; error?: string } => {
      if (hashSecret(currentInput) !== passwordHash) {
        return { ok: false, error: 'Current password is incorrect.' };
      }
      if (nextInput.trim().length < 4) {
        return { ok: false, error: 'New password must be at least 4 characters.' };
      }
      const nextHash = hashSecret(nextInput);
      setPasswordHash(nextHash);
      try {
        localStorage.setItem(PASSWORD_STORAGE_KEY, nextHash);
      } catch {
        // Ignore storage errors
      }
      return { ok: true };
    },
    [passwordHash],
  );

  return {
    content,
    updateContent,
    resetContent,
    verifyPassword,
    changePassword,
  };
}
