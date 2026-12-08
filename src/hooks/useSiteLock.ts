import { useCallback, useEffect, useState } from 'react';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export const SITE_LOCK_MAX_TITLE = 100;
export const SITE_LOCK_MAX_MESSAGE = 400;
const SITE_LOCK_STORAGE_KEY = 'athif_hacker_site_lock_v1';

export interface SiteLockState {
  locked: boolean;
  lockTitle: string;
  lockMessage: string;
}

export const DEFAULT_SITE_LOCK: SiteLockState = {
  locked: false,
  lockTitle: 'SYSTEM LOCKED',
  lockMessage:
    'This portfolio is temporarily locked by the administrator. Please check back later.',
};

function loadLocalSiteLock(): SiteLockState {
  try {
    const raw = localStorage.getItem(SITE_LOCK_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_LOCK;
    const parsed = JSON.parse(raw) as Partial<SiteLockState>;
    return {
      locked: Boolean(parsed.locked),
      lockTitle:
        typeof parsed.lockTitle === 'string' && parsed.lockTitle.trim()
          ? parsed.lockTitle.slice(0, SITE_LOCK_MAX_TITLE)
          : DEFAULT_SITE_LOCK.lockTitle,
      lockMessage:
        typeof parsed.lockMessage === 'string' && parsed.lockMessage.trim()
          ? parsed.lockMessage.slice(0, SITE_LOCK_MAX_MESSAGE)
          : DEFAULT_SITE_LOCK.lockMessage,
    };
  } catch {
    return DEFAULT_SITE_LOCK;
  }
}

function saveLocalSiteLock(next: SiteLockState): void {
  try {
    localStorage.setItem(SITE_LOCK_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function useSiteLock() {
  const [siteLock, setSiteLock] = useState<SiteLockState>(() =>
    loadLocalSiteLock(),
  );
  const [savingSiteLock, setSavingSiteLock] = useState(false);

  useEffect(() => {
    const docRef = doc(db, 'siteSettings', 'public');
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (!snapshot.exists()) return;
        const data = snapshot.data();
        const remoteState: SiteLockState = {
          locked: Boolean(data.locked),
          lockTitle:
            typeof data.lockTitle === 'string' && data.lockTitle.trim()
              ? data.lockTitle.slice(0, SITE_LOCK_MAX_TITLE)
              : DEFAULT_SITE_LOCK.lockTitle,
          lockMessage:
            typeof data.lockMessage === 'string' && data.lockMessage.trim()
              ? data.lockMessage.slice(0, SITE_LOCK_MAX_MESSAGE)
              : DEFAULT_SITE_LOCK.lockMessage,
        };
        setSiteLock(remoteState);
        saveLocalSiteLock(remoteState);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'siteSettings/public');
      },
    );

    return unsubscribe;
  }, []);

  const updateSiteLock = useCallback(
    async (
      nextInput: SiteLockState,
      syncToCloud: boolean,
    ): Promise<{ syncedCloud: boolean }> => {
      const normalized: SiteLockState = {
        locked: Boolean(nextInput.locked),
        lockTitle:
          nextInput.lockTitle.trim().slice(0, SITE_LOCK_MAX_TITLE) ||
          DEFAULT_SITE_LOCK.lockTitle,
        lockMessage:
          nextInput.lockMessage.trim().slice(0, SITE_LOCK_MAX_MESSAGE) ||
          DEFAULT_SITE_LOCK.lockMessage,
      };

      setSiteLock(normalized);
      saveLocalSiteLock(normalized);

      if (!syncToCloud) {
        return { syncedCloud: false };
      }

      setSavingSiteLock(true);
      try {
        await setDoc(doc(db, 'siteSettings', 'public'), {
          locked: normalized.locked,
          lockTitle: normalized.lockTitle,
          lockMessage: normalized.lockMessage,
          updatedAt: serverTimestamp(),
        });
        return { syncedCloud: true };
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'siteSettings/public');
      } finally {
        setSavingSiteLock(false);
      }
    },
    [],
  );

  return {
    siteLock,
    savingSiteLock,
    updateSiteLock,
  };
}
