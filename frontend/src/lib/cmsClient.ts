'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  CmsState,
  CmsMutation,
  DEFAULT_CMS_STATE,
  applyCmsMutation
} from './cmsStore';

const STORAGE_KEY = 'verisop_cms_v1';
const EVENT_NAME = 'verisop-cms-updated';

function readLocalCms(): CmsState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CmsState>;
    return {
      ...DEFAULT_CMS_STATE,
      ...parsed,
      siteSettings: { ...DEFAULT_CMS_STATE.siteSettings, ...(parsed.siteSettings || {}) },
      about: { ...DEFAULT_CMS_STATE.about, ...(parsed.about || {}) },
      legal: { ...DEFAULT_CMS_STATE.legal, ...(parsed.legal || {}) }
    };
  } catch {
    return null;
  }
}

function writeLocalCms(state: CmsState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: state }));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * React hook keeping all 10 public pages and the Admin CMS Panel synchronized.
 * Persists immediately to localStorage (for static edge deployments) and syncs
 * with `/api/cms` whenever the dynamic server runtime is available.
 */
export function useCmsState() {
  const [cms, setCms] = useState<CmsState>(DEFAULT_CMS_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const local = readLocalCms();
      if (local) {
        setCms(local);
      }
      setHydrated(true);
    });

    // Attempt background server hydration if running on Node/Workers runtime
    fetch('/api/cms')
      .then(res => (res.ok ? res.json() : null))
      .then((payload: { success?: boolean; cms?: CmsState } | null) => {
        if (!readLocalCms() && payload?.success && payload.cms) {
          setCms(payload.cms);
          writeLocalCms(payload.cms);
        }
      })
      .catch(() => {
        // Expected in static Cloudflare Pages deployments
      });

    const handleCustom = (ev: Event) => {
      const customEv = ev as CustomEvent<CmsState>;
      if (customEv.detail) setCms(customEv.detail);
    };

    const handleStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY) {
        const latest = readLocalCms();
        if (latest) setCms(latest);
      }
    };

    window.addEventListener(EVENT_NAME, handleCustom);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(EVENT_NAME, handleCustom);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const mutateCms = useCallback(async (mutation: CmsMutation, authToken?: string): Promise<CmsState> => {
    const current = readLocalCms() || cms;
    const next = applyCmsMutation(current, mutation);
    setCms(next);
    writeLocalCms(next);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
      const res = await fetch('/api/cms', {
        method: 'POST',
        headers,
        body: JSON.stringify(mutation)
      });
      if (res.ok) {
        const payload = (await res.json()) as { success?: boolean; cms?: CmsState };
        if (payload?.success && payload.cms && res.headers.get('content-type')?.includes('application/json')) {
          // Only adopt server state if running dynamically (static force-static GET returns default snapshot)
          return next;
        }
      }
    } catch {
      // Static hosting continues cleanly from persisted localStorage state
    }

    return next;
  }, [cms]);

  return { cms, hydrated, mutateCms };
}
