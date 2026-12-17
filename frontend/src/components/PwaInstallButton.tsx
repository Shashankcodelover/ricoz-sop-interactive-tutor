'use client';

import React, { useEffect, useState } from 'react';
import { Download, CheckCircle2, Smartphone, X, Share } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

/**
 * Progressive Web App (PWA) installation controller & button.
 * Registers `/sw.js`, captures native install prompts, and falls back to an
 * interactive browser install guide when native prompt isn't available (e.g. iOS Safari).
 */
export function PwaInstallButton({ compact = false }: { compact?: boolean }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const frame = window.requestAnimationFrame(() => {
      const standalone =
        window.matchMedia?.('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
      if (standalone) {
        setIsInstalled(true);
      }
    });

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Non-fatal if browser restricts service workers in private/dev contexts
      });
    }

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuideModal(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowGuideModal(true);
  };

  if (isInstalled) {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono-code"
        style={{ background: 'var(--ok-bg)', borderColor: 'var(--line-strong)', color: 'var(--ok)' }}
        title="VeriSOP PWA Installed"
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        {!compact && <span>App Installed</span>}
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs cursor-pointer hover:opacity-90"
        style={{
          background: 'var(--accent)',
          color: 'var(--on-accent)',
          border: '1px solid var(--accent)'
        }}
        title="Install VeriSOP directly to your Home Screen or Desktop without an app store"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(9, 13, 22, 0.72)', backdropFilter: 'blur(6px)' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div
            className="w-full max-w-md rounded-2xl border p-6 shadow-xl space-y-4"
            style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="h-9 w-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
                >
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 id="pwa-install-title" className="font-editorial text-base font-bold">
                    Install VeriSOP App (PWA)
                  </h3>
                  <p className="text-[11px]" style={{ color: 'var(--ink-2)' }}>
                    Direct installation — no Play Store or App Store needed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install guide"
                className="p-1.5 rounded-lg hover:opacity-75 cursor-pointer"
                style={{ color: 'var(--ink-3)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              <div className="p-3 rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <p className="font-semibold mb-1" style={{ color: 'var(--ink)' }}>Android (Chrome / Edge / Brave)</p>
                <p>Tap the browser menu (<span className="font-mono-code">⋮</span>) in the top right and select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
              </div>
              <div className="p-3 rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <p className="font-semibold mb-1 flex items-center gap-1" style={{ color: 'var(--ink)' }}>
                  <Share className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                  iPhone / iPad (Safari)
                </p>
                <p>Tap the <strong>Share</strong> icon in Safari, scroll down, and tap <strong>Add to Home Screen</strong>.</p>
              </div>
              <div className="p-3 rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <p className="font-semibold mb-1" style={{ color: 'var(--ink)' }}>Desktop (Chrome / Edge)</p>
                <p>Click the <strong>Install icon</strong> in the right side of your address bar or choose <strong>Install VeriSOP</strong> from the browser menu.</p>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
