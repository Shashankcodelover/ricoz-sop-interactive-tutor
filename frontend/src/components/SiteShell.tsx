'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bot, Sun, Moon, Sparkles, ArrowRight } from 'lucide-react';
import { PwaInstallButton } from './PwaInstallButton';
import { SafeMediaImage } from './SafeMediaImage';
import { useCmsState } from '@/lib/cmsClient';

export const PUBLIC_NAV_LINKS = [
  { href: '/', label: 'Home & App' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Services & Pricing' },
  { href: '/blog', label: 'Blog' },
  { href: '/careers', label: 'Careers' },
  { href: '/clients', label: 'Clients' },
  { href: '/testimonials', label: 'Testimonials' },
  { href: '/faqs', label: 'FAQs' },
  { href: '/contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' }
] as const;

interface SiteShellProps {
  children: React.ReactNode;
}

/**
 * Shared global website shell across all 10 public pages:
 * preserves Dark/Light theme, renders interconnected navigation, PWA Install CTA,
 * and dynamic brand/company metadata managed via Admin CMS.
 */
export function SiteShell({ children }: SiteShellProps) {
  const pathname = usePathname();
  const { cms } = useCmsState();
  const [theme, setTheme] = useState<'dark' | 'light'>('light');

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const saved = localStorage.getItem('ricoz_theme') as 'dark' | 'light' | null;
      if (saved) setTheme(saved);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('ricoz_theme', next);
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 antialiased ${theme === 'dark' ? 'dark' : ''}`}
      style={{ background: 'var(--page)', color: 'var(--ink)' }}
    >
      <header
        className="sticky top-0 z-40 w-full border-b backdrop-blur-xl"
        style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3 group">
            <SafeMediaImage
              src={cms.siteSettings.logoUrl}
              alt={`${cms.siteSettings.brandName} logo`}
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl object-cover shadow-xs transition-transform group-hover:scale-105"
              fallback={
                <div
                  className="h-9 w-9 rounded-xl flex items-center justify-center shadow-xs transition-transform group-hover:scale-105"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  <Bot className="h-5 w-5" />
                </div>
              }
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-editorial text-lg font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                  {cms.siteSettings.brandName}
                </span>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-mono-code border"
                  style={{ background: 'var(--pill)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                >
                  CATALOG #86
                </span>
              </div>
              <p className="text-[11px] hidden sm:block" style={{ color: 'var(--ink-2)' }}>
                {cms.siteSettings.tagline}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors hover:opacity-90"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              <span>Open AI Workspace</span>
            </Link>
            <PwaInstallButton compact />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border cursor-pointer transition-colors"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
              title="Switch Dark / Light Theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="border-t" style={{ borderColor: 'var(--line)' }}>
          <nav
            aria-label="Global Website Navigation"
            className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto"
          >
            {PUBLIC_NAV_LINKS.map(item => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                  style={{
                    background: isActive ? 'var(--accent-tint)' : 'transparent',
                    color: isActive ? 'var(--accent)' : 'var(--ink-2)',
                    border: isActive ? '1px solid var(--accent)' : '1px solid transparent'
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>

      <footer
        className="border-t px-6 py-8 text-xs transition-colors"
        style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2 md:col-span-2">
            <div className="flex items-center gap-2">
              <span className="font-editorial font-bold text-base" style={{ color: 'var(--ink)' }}>
                {cms.siteSettings.brandName}
              </span>
              <span className="text-[11px] font-mono-code">· {cms.siteSettings.companyName}</span>
            </div>
            <p className="max-w-md leading-relaxed">{cms.siteSettings.heroSubtitle}</p>
            <p className="font-mono-code text-[11px]" style={{ color: 'var(--ink-3)' }}>
              {cms.siteSettings.supportEmail} · {cms.siteSettings.officeAddress}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="font-semibold mb-2" style={{ color: 'var(--ink)' }}>Company &amp; Solutions</div>
            <div className="flex flex-col gap-1">
              <Link href="/about" className="hover:underline">About Us</Link>
              <Link href="/services" className="hover:underline">Services &amp; B2B Packages</Link>
              <Link href="/clients" className="hover:underline">Clients &amp; Partners</Link>
              <Link href="/testimonials" className="hover:underline">Testimonials</Link>
              <Link href="/blog" className="hover:underline">Blog &amp; Insights</Link>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-semibold mb-2" style={{ color: 'var(--ink)' }}>Connect &amp; Legal</div>
            <div className="flex flex-col gap-1">
              <Link href="/careers" className="hover:underline inline-flex items-center gap-1">
                <span>Careers &amp; Co-Founders</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
              <Link href="/contact" className="hover:underline">Contact Us</Link>
              <Link href="/faqs" className="hover:underline">FAQs</Link>
              <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
              <Link href="/terms" className="hover:underline">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
