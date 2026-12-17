'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Play, CheckCircle2, ShieldCheck, Layers, Sparkles, Clock, ArrowRight } from 'lucide-react';
import { SiteSettings, toEmbedVideoUrl } from '@/lib/cmsStore';

interface CustomerVideoShowcaseProps {
  settings: SiteSettings;
  onStartDemo?: () => void;
}

const CHAPTER_PREVIEWS = [
  {
    step: '01 · 00:00',
    title: 'Multi-Source Policy Sync',
    summary: 'Notion, Google Drive, Confluence, and live custom uploads normalize into hierarchical 1500/180-token chunks.'
  },
  {
    step: '02 · 00:45',
    title: 'Deterministic Conflict Alert',
    summary: 'Before answering, the sentinel flags deprecated v1.0 policies contradicting active v2.0 operational rules.'
  },
  {
    step: '03 · 01:30',
    title: 'Prerequisite-Gated SOP Stepper',
    summary: 'Operators check off sequential steps, record execution notes, and track blockers with full audit logging.'
  },
  {
    step: '04 · 02:10',
    title: 'Live Admin CMS & PWA Install',
    summary: 'Update pricing, blogs, careers, and FAQs live from Admin Console while employees install VeriSOP as a mobile PWA.'
  }
];

/**
 * Customer Onboarding Video Pitch Deck section on the landing page.
 * Renders a secure HTTPS iframe embed when configured in Admin CMS, or an
 * interactive clickable chapter walkthrough player when no external embed URL is set.
 */
export function CustomerVideoShowcase({ settings, onStartDemo }: CustomerVideoShowcaseProps) {
  const [activeChapter, setActiveChapter] = useState(0);
  const embedUrl = toEmbedVideoUrl(settings.customerVideoUrl);

  return (
    <section
      className="border rounded-3xl p-5 sm:p-7 shadow-sm space-y-5"
      style={{ background: 'var(--card)', borderColor: 'var(--line-strong)' }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-[11px] px-2.5 py-0.5 rounded-full font-mono-code font-semibold uppercase"
              style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
            >
              Customer Onboarding Video Deck
            </span>
            <span
              className="inline-flex items-center gap-1 text-[11px] font-mono-code px-2 py-0.5 rounded-full border"
              style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
            >
              <Clock className="h-3 w-3" />
              {settings.customerVideoDuration || '02:45'}
            </span>
          </div>
          <h2 className="font-editorial text-xl sm:text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
            {settings.customerVideoTitle}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
            {settings.customerVideoSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {onStartDemo ? (
            <button
              type="button"
              onClick={onStartDemo}
              className="px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{settings.heroCtaLabel || 'Start Interactive Demo'}</span>
            </button>
          ) : (
            <Link
              href="/"
              className="px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{settings.heroCtaLabel || 'Start Interactive Demo'}</span>
            </Link>
          )}
          <Link
            href="/services"
            className="px-4 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5"
            style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
          >
            <span>B2B Packages</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Video Frame or Interactive Walkthrough */}
        <div
          className="lg:col-span-7 border rounded-2xl overflow-hidden flex flex-col justify-between"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
        >
          {embedUrl ? (
            <div className="aspect-video w-full">
              <iframe
                src={embedUrl}
                title={settings.customerVideoTitle}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="p-5 sm:p-6 space-y-5 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className="h-9 w-9 rounded-xl flex items-center justify-center"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    <Play className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                      Interactive Product Tour · {CHAPTER_PREVIEWS[activeChapter].step}
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-3)' }}>
                      Select a chapter below or add a YouTube/Vimeo embed link in Admin CMS
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="border rounded-2xl p-4 sm:p-5 space-y-3"
                style={{ background: 'var(--card)', borderColor: 'var(--line-strong)' }}
              >
                <div className="flex items-center gap-2 text-xs font-mono-code" style={{ color: 'var(--accent)' }}>
                  {activeChapter === 1 ? <ShieldCheck className="h-4 w-4" /> : <Layers className="h-4 w-4" />}
                  <span>{CHAPTER_PREVIEWS[activeChapter].title}</span>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                  {CHAPTER_PREVIEWS[activeChapter].summary}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CHAPTER_PREVIEWS.map((chapter, idx) => (
                  <button
                    key={chapter.step}
                    type="button"
                    onClick={() => setActiveChapter(idx)}
                    className="text-left p-2.5 rounded-xl border transition-all cursor-pointer"
                    style={{
                      background: activeChapter === idx ? 'var(--accent-tint)' : 'var(--card)',
                      borderColor: activeChapter === idx ? 'var(--accent)' : 'var(--line)',
                      color: 'var(--ink)'
                    }}
                  >
                    <div className="text-[10px] font-mono-code" style={{ color: 'var(--accent)' }}>
                      {chapter.step}
                    </div>
                    <div className="text-[11px] font-semibold mt-0.5 line-clamp-1">{chapter.title}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Highlights Checklist */}
        <div
          className="lg:col-span-5 border rounded-2xl p-5 flex flex-col justify-between space-y-4"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
        >
          <div className="space-y-3">
            <h3 className="font-editorial text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--ink-2)' }}>
              What Your Team Unlocks on Day 1
            </h3>
            <ul className="space-y-2.5">
              {(settings.customerVideoHighlights || []).map((point, index) => (
                <li key={index} className="flex items-start gap-2.5 text-xs leading-relaxed" style={{ color: 'var(--ink)' }}>
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="border-t pt-3 flex items-center justify-between text-[11px]"
            style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
          >
            <span>Ready for 500+ B2B Rollouts</span>
            <Link href="/contact" className="font-semibold underline underline-offset-2" style={{ color: 'var(--accent)' }}>
              Schedule Onboarding
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
