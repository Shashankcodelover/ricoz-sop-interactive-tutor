'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ArrowRight,
  Users,
  BookOpen,
  Briefcase,
  Mail,
  Building2,
  Quote,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Star,
  MapPin,
  Send,
  Megaphone,
  Search
} from 'lucide-react';
import { useCmsState } from '@/lib/cmsClient';
import { BlogPostItem, CmsState, CmsMutation } from '@/lib/cmsStore';
import { SafeMediaImage } from './SafeMediaImage';

export type PublicPageType =
  | 'about'
  | 'services'
  | 'blog'
  | 'careers'
  | 'contact'
  | 'clients'
  | 'testimonials'
  | 'faqs'
  | 'privacy'
  | 'terms';

function PageHeader({ badge, title, subtitle }: { badge: string; title: string; subtitle: string }) {
  return (
    <div className="border-b pb-6 space-y-2" style={{ borderColor: 'var(--line)' }}>
      <span
        className="inline-block text-[11px] px-2.5 py-0.5 rounded-full font-mono-code font-semibold uppercase"
        style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
      >
        {badge}
      </span>
      <h1 className="font-editorial text-3xl sm:text-4xl font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
        {title}
      </h1>
      <p className="text-sm max-w-3xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>
        {subtitle}
      </p>
    </div>
  );
}

function AboutSection({ cms }: { cms: CmsState }) {
  return (
    <div className="space-y-8">
      <PageHeader
        badge={`About ${cms.siteSettings.brandName}`}
        title={`Built by ${cms.siteSettings.companyName}`}
        subtitle={cms.about.story}
      />

      {cms.siteSettings.heroBannerUrl && (
        <div className="border rounded-2xl overflow-hidden" style={{ borderColor: 'var(--line-strong)' }}>
          <SafeMediaImage
            src={cms.siteSettings.heroBannerUrl}
            alt={`${cms.siteSettings.brandName} banner`}
            width={1200}
            height={360}
            className="w-full max-h-64 object-cover"
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="border rounded-2xl p-6 space-y-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <h2 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>Our Mission</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>{cms.about.mission}</p>
        </div>
        <div className="border rounded-2xl p-6 space-y-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
          <h2 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>Our Vision</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>{cms.about.vision}</p>
        </div>
      </div>

      <div className="border rounded-2xl p-6 space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}>
        <h2 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>Verified Engineering Milestones</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {cms.about.achievements.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed p-3 rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
              <span style={{ color: 'var(--ink)' }}>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5" style={{ color: 'var(--accent)' }} />
          <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>Leadership &amp; Core Team</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cms.about.teamMembers.map(member => (
            <div key={member.id} className="border rounded-2xl p-5 space-y-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
              <SafeMediaImage
                src={member.avatarUrl}
                alt={member.name}
                width={44}
                height={44}
                className="h-11 w-11 rounded-xl object-cover"
                fallback={
                  <div className="h-11 w-11 rounded-xl flex items-center justify-center font-bold text-sm" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                    {member.name.charAt(0).toUpperCase()}
                  </div>
                }
              />
              <h3 className="font-bold text-sm" style={{ color: 'var(--ink)' }}>{member.name}</h3>
              <div className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>{member.role}</div>
              <div className="text-[11px] font-mono-code" style={{ color: 'var(--ink-3)' }}>{member.department}</div>
              <p className="text-xs leading-relaxed pt-1" style={{ color: 'var(--ink-2)' }}>{member.bio}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ServicesSection({ cms }: { cms: CmsState }) {
  const solutions = cms.services.filter(s => s.kind === 'solution');
  const packages = cms.services.filter(s => s.kind === 'b2b_package');

  return (
    <div className="space-y-10">
      <PageHeader
        badge="Services & B2B Packages"
        title="Enterprise SOP Capabilities & Commercial Plans"
        subtitle="Deploy VeriSOP as an edge-cached B2B SaaS platform or dedicated enterprise VPC stack. Every plan includes Admin CMS control and PWA mobile installation."
      />

      {solutions.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>Core Platform Capabilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {solutions.map(item => (
              <div key={item.id} className="border rounded-2xl p-6 space-y-4 flex flex-col justify-between" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                <div className="space-y-2.5">
                  <span className="text-[10px] font-mono-code px-2.5 py-0.5 rounded-full uppercase" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                    {item.badge}
                  </span>
                  <h3 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>{item.name}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{item.summary}</p>
                  <ul className="space-y-1.5 pt-1">
                    {item.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--ink)' }}>
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/" className="text-xs font-semibold inline-flex items-center gap-1 pt-2" style={{ color: 'var(--accent)' }}>
                  <span>{item.ctaLabel || 'Explore in App'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>B2B Onboarding Pricing Packages</h2>
          <span className="text-xs font-mono-code px-3 py-1 rounded-full border" style={{ background: 'var(--ok-bg)', borderColor: 'var(--line)', color: 'var(--ok)' }}>
            Live CMS Pricing · Editable in Admin Console
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {packages.map(pkg => (
            <div key={pkg.id} className="border rounded-3xl p-6 flex flex-col justify-between space-y-5 shadow-xs" style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                    {pkg.badge}
                  </span>
                </div>
                <h3 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>{pkg.name}</h3>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold font-mono-code" style={{ color: 'var(--ink)' }}>{pkg.price}</span>
                  <span className="text-xs" style={{ color: 'var(--ink-3)' }}>{pkg.billingCycle}</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{pkg.summary}</p>
                <ul className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--line)' }}>
                  {pkg.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--ink)' }}>
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={`/contact?plan=${encodeURIComponent(pkg.name)}`}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-center inline-flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <span>{pkg.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BlogSection({ cms }: { cms: CmsState }) {
  const [selectedPost, setSelectedPost] = useState<BlogPostItem | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('All');

  const announcements = cms.blogs.filter(b => b.isAnnouncement);
  const categories = [
    'All',
    ...(announcements.length > 0 ? ['Announcements'] : []),
    ...Array.from(new Set(cms.blogs.map(b => b.category)))
  ];
  const filtered =
    categoryFilter === 'All'
      ? cms.blogs
      : categoryFilter === 'Announcements'
        ? announcements
        : cms.blogs.filter(b => b.category === categoryFilter);

  return (
    <div className="space-y-8">
      <PageHeader
        badge="Blog, Insights & Company Announcements"
        title="Engineering Deep Dives & Operational Intelligence"
        subtitle="Articles and company announcements published live via the VeriSOP Admin Console CMS."
      />

      {announcements.length > 0 && (
        <div
          className="border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ background: 'var(--accent-tint)', borderColor: 'var(--accent)' }}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-mono-code font-bold uppercase" style={{ color: 'var(--accent)' }}>
              <Megaphone className="h-3.5 w-3.5" />
              <span>Pinned Company Announcement · {announcements[0].publishedAt}</span>
            </div>
            <h2 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>
              {announcements[0].title}
            </h2>
            <p className="text-xs max-w-3xl" style={{ color: 'var(--ink-2)' }}>{announcements[0].excerpt}</p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedPost(announcements[0])}
            className="px-4 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            Read Announcement
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className="px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer"
            style={{
              background: categoryFilter === cat ? 'var(--accent)' : 'var(--card)',
              color: categoryFilter === cat ? 'var(--on-accent)' : 'var(--ink)',
              borderColor: categoryFilter === cat ? 'var(--accent)' : 'var(--line)'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="border rounded-2xl p-8 text-center text-sm" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
          No blog articles published in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {filtered.map(post => (
            <article key={post.id} className="border rounded-2xl p-5 flex flex-col justify-between space-y-4" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
              <div className="space-y-2.5">
                {post.coverImageUrl && (
                  <SafeMediaImage
                    src={post.coverImageUrl}
                    alt={post.title}
                    width={480}
                    height={220}
                    className="w-full h-36 object-cover rounded-xl mb-1"
                  />
                )}
                <div className="flex items-center justify-between text-[11px] font-mono-code gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>{post.category}</span>
                    {post.isAnnouncement && (
                      <span className="px-2 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>Announcement</span>
                    )}
                  </div>
                  <span style={{ color: 'var(--ink-3)' }}>{post.readTime}</span>
                </div>
                <h2 className="font-editorial text-lg font-bold leading-snug" style={{ color: 'var(--ink)' }}>{post.title}</h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{post.excerpt}</p>
              </div>
              <div className="pt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--line)' }}>
                <span style={{ color: 'var(--ink-3)' }}>{post.author} · {post.publishedAt}</span>
                <button
                  type="button"
                  onClick={() => setSelectedPost(post)}
                  className="font-semibold inline-flex items-center gap-1 cursor-pointer"
                  style={{ color: 'var(--accent)' }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Read</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedPost && (
        <div className="border rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm" style={{ background: 'var(--canvas)', borderColor: 'var(--accent)' }}>
          {selectedPost.coverImageUrl && (
            <SafeMediaImage
              src={selectedPost.coverImageUrl}
              alt={selectedPost.title}
              width={960}
              height={320}
              className="w-full max-h-60 object-cover rounded-2xl"
            />
          )}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-mono-code uppercase" style={{ color: 'var(--accent)' }}>
                {selectedPost.category} · {selectedPost.publishedAt}
              </span>
              <h3 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>{selectedPost.title}</h3>
              <p className="text-xs" style={{ color: 'var(--ink-3)' }}>By {selectedPost.author}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPost(null)}
              className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer"
              style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              Close Article
            </button>
          </div>
          <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--ink-2)' }}>
            {selectedPost.content}
          </p>
        </div>
      )}
    </div>
  );
}

function CareersSection({
  cms,
  mutateCms
}: {
  cms: CmsState;
  mutateCms: (mutation: CmsMutation, authToken?: string) => Promise<CmsState>;
}) {
  const [selectedRoleId, setSelectedRoleId] = useState(cms.careers[0]?.id || 'general');
  const [form, setForm] = useState({ applicantName: '', email: '', portfolioUrl: '', experienceSummary: '' });
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const openRoles = cms.careers.filter(r => r.isOpen !== false);
  const chosenRole = openRoles.find(r => r.id === selectedRoleId) || openRoles[0];

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      await mutateCms({
        action: 'submit_career',
        data: {
          roleId: chosenRole?.id || 'general',
          roleTitle: chosenRole?.title || 'Open Role',
          applicantName: form.applicantName,
          email: form.email,
          portfolioUrl: form.portfolioUrl,
          experienceSummary: form.experienceSummary
        }
      });
      setForm({ applicantName: '', email: '', portfolioUrl: '', experienceSummary: '' });
      setStatusMsg({
        ok: true,
        text: 'Application recorded! Our People & Founders team can view it directly inside Admin Console.'
      });
    } catch {
      setStatusMsg({ ok: false, text: 'Please fill in all required fields cleanly.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        badge="Careers & Co-Founders"
        title="Build the Operating System for Enterprise SOPs With Us"
        subtitle="Join our founding technology, design, operations, and commercial team. Apply below directly into our Admin CMS talent pipeline."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {openRoles.map(role => (
            <div key={role.id} className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--card)', borderColor: selectedRoleId === role.id ? 'var(--accent)' : 'var(--line)' }}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                    {role.department} · {role.type}
                  </span>
                  <h2 className="font-editorial text-lg font-bold mt-1.5" style={{ color: 'var(--ink)' }}>{role.title}</h2>
                  <p className="text-[11px] font-mono-code" style={{ color: 'var(--ink-3)' }}>
                    {role.location} · {role.compensation}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  style={{
                    background: selectedRoleId === role.id ? 'var(--accent)' : 'var(--canvas)',
                    color: selectedRoleId === role.id ? 'var(--on-accent)' : 'var(--ink)',
                    border: '1px solid var(--line-strong)'
                  }}
                >
                  {selectedRoleId === role.id ? 'Selected' : 'Apply for Role'}
                </button>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{role.summary}</p>
              <ul className="space-y-1">
                {role.requirements.map((req, idx) => (
                  <li key={idx} className="text-xs flex items-start gap-2" style={{ color: 'var(--ink)' }}>
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: 'var(--ok)' }} />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleApply}
          className="lg:col-span-5 border rounded-3xl p-6 space-y-4 sticky top-28"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
        >
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <h2 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>Submit Application</h2>
          </div>

          <div className="text-xs px-3 py-2 rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
            Applying for: <strong style={{ color: 'var(--ink)' }}>{chosenRole?.title || 'General Role'}</strong>
          </div>

          {statusMsg && (
            <div
              className="text-xs p-3 rounded-xl border"
              style={{
                background: statusMsg.ok ? 'var(--ok-bg)' : 'var(--clash-bg)',
                borderColor: 'var(--line)',
                color: statusMsg.ok ? 'var(--ok)' : 'var(--clash)'
              }}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="space-y-3">
            <input
              type="text"
              required
              minLength={2}
              placeholder="Full Name *"
              value={form.applicantName}
              onChange={e => setForm({ ...form, applicantName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            />
            <input
              type="url"
              placeholder="LinkedIn / GitHub / Portfolio URL (https://...)"
              value={form.portfolioUrl}
              onChange={e => setForm({ ...form, portfolioUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            />
            <textarea
              required
              minLength={10}
              rows={4}
              placeholder="Summarize your relevant experience, projects, or investment interest *"
              value={form.experienceSummary}
              onChange={e => setForm({ ...form, experienceSummary: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            <Send className="h-3.5 w-3.5" />
            <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

function ContactSection({
  cms,
  mutateCms
}: {
  cms: CmsState;
  mutateCms: (mutation: CmsMutation, authToken?: string) => Promise<CmsState>;
}) {
  const [form, setForm] = useState({ name: '', email: '', company: '', subject: '', message: '' });
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const frame = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const plan = params.get('plan');
      if (plan) {
        setForm(prev => ({
          ...prev,
          subject: prev.subject || `B2B Onboarding: ${plan}`
        }));
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await mutateCms({ action: 'submit_contact', data: form });
    setForm({ name: '', email: '', company: '', subject: '', message: '' });
    setFeedback('Enquiry received! Logged into the Admin CMS inbox for immediate follow-up.');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        badge="Contact Us"
        title="Schedule a Pilot, Co-Founder Pitch, or Enterprise Deployment"
        subtitle={`Reach our team at ${cms.siteSettings.supportEmail} or submit an enquiry directly below.`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--ink)' }}>
              <Mail className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <span>Official Support &amp; B2B Desk</span>
            </div>
            <p className="text-xs font-mono-code" style={{ color: 'var(--accent)' }}>{cms.siteSettings.supportEmail}</p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              Response SLA: Under 4 business hours for B2B pilot requests and investor briefings.
            </p>
          </div>
          <div className="border rounded-2xl p-5 space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
            <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--ink)' }}>
              <MapPin className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <span>Headquarters</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              {cms.siteSettings.companyName}<br />
              {cms.siteSettings.officeAddress}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 border rounded-3xl p-6 space-y-4"
          style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
        >
          <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>Send an Enquiry</h2>
          {feedback && (
            <div className="text-xs p-3 rounded-xl border" style={{ background: 'var(--ok-bg)', borderColor: 'var(--line)', color: 'var(--ok)' }}>
              {feedback}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              minLength={2}
              placeholder="Your Name *"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            />
            <input
              type="email"
              required
              placeholder="Work Email *"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Company / Organization"
              value={form.company}
              onChange={e => setForm({ ...form, company: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            />
            <input
              type="text"
              required
              minLength={2}
              placeholder="Subject *"
              value={form.subject}
              onChange={e => setForm({ ...form, subject: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
            />
          </div>
          <textarea
            required
            minLength={5}
            rows={4}
            placeholder="Tell us about your team size, knowledge sources (Notion/Drive/Confluence), or enquiry *"
            value={form.message}
            onChange={e => setForm({ ...form, message: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none"
            style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-2"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            <Send className="h-3.5 w-3.5" />
            <span>Submit Enquiry</span>
          </button>
        </form>
      </div>
    </div>
  );
}

function ClientsSection({ cms }: { cms: CmsState }) {
  return (
    <div className="space-y-8">
      <PageHeader
        badge="Clients & Strategic Partners"
        title="Ecosystem Integrations & Design Partners"
        subtitle="Built to connect seamlessly with enterprise documentation platforms and run reliably on modern cloud infrastructure."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {cms.clients.map(client => (
          <div key={client.id} className="border rounded-2xl p-6 space-y-3" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <SafeMediaImage
                  src={client.logoUrl}
                  alt={`${client.name} logo`}
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-xl object-contain border p-0.5"
                  fallback={<Building2 className="h-5 w-5" style={{ color: 'var(--accent)' }} />}
                />
                <span className="text-[11px] font-mono-code" style={{ color: 'var(--ink-3)' }}>{client.sector}</span>
              </div>
              <span className="text-[10px] font-mono-code px-2.5 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                {client.badge}
              </span>
            </div>
            <h2 className="font-editorial text-lg font-bold" style={{ color: 'var(--ink)' }}>{client.name}</h2>
            <div className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>{client.integrationType}</div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{client.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TestimonialsSection({ cms }: { cms: CmsState }) {
  return (
    <div className="space-y-8">
      <PageHeader
        badge="Testimonials & Reviews"
        title="What Engineering, Operations & HR Leads Say"
        subtitle="Feedback from pilot teams running onboarding, deployment standards, and compliance checks through VeriSOP."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {cms.testimonials.map(item => (
          <div key={item.id} className="border rounded-2xl p-6 flex flex-col justify-between space-y-4" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Quote className="h-5 w-5" style={{ color: 'var(--accent)' }} />
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" style={{ color: 'var(--warn)' }} />
                  ))}
                </div>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                &ldquo;{item.quote}&rdquo;
              </p>
            </div>
            <div className="pt-3 border-t" style={{ borderColor: 'var(--line)' }}>
              <div className="font-bold text-xs" style={{ color: 'var(--ink)' }}>{item.authorName}</div>
              <div className="text-[11px]" style={{ color: 'var(--ink-2)' }}>{item.role} · {item.company}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqsSection({ cms }: { cms: CmsState }) {
  const [openId, setOpenId] = useState<string | null>(cms.faqs[0]?.id || null);
  const [query, setQuery] = useState('');

  const filteredFaqs = cms.faqs.filter(f => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <PageHeader
        badge="FAQs"
        title="Frequently Asked Questions"
        subtitle="Answers covering VeriSOP's RAG engine, Admin CMS capabilities, PWA install, and security posture."
      />

      <div className="max-w-md relative">
        <Search className="h-4 w-4 absolute left-3.5 top-2.5" style={{ color: 'var(--ink-3)' }} />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Filter FAQs by keyword or topic..."
          className="w-full pl-9 pr-3.5 py-2 rounded-xl border text-xs focus:outline-none"
          style={{ background: 'var(--card)', borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
        />
      </div>

      <div className="space-y-3 max-w-4xl">
        {filteredFaqs.length === 0 ? (
          <div className="border rounded-2xl p-6 text-xs text-center" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
            No matching questions found. Try another keyword or submit an enquiry on <Link href="/contact" className="underline" style={{ color: 'var(--accent)' }}>/contact</Link>.
          </div>
        ) : (
          filteredFaqs.map(faq => {
          const isOpen = openId === faq.id;
          return (
            <div key={faq.id} className="border rounded-2xl overflow-hidden" style={{ background: 'var(--card)', borderColor: isOpen ? 'var(--accent)' : 'var(--line)' }}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <HelpCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <div>
                    <span className="text-[10px] font-mono-code uppercase block" style={{ color: 'var(--accent)' }}>{faq.category}</span>
                    <span className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>{faq.question}</span>
                  </div>
                </div>
                {isOpen ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pt-1 text-xs sm:text-sm leading-relaxed border-t" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })
        )}
      </div>
    </div>
  );
}

function LegalSection({ cms, mode }: { cms: CmsState; mode: 'privacy' | 'terms' }) {
  const title = mode === 'privacy' ? cms.legal.privacyTitle : cms.legal.termsTitle;
  const updated = mode === 'privacy' ? cms.legal.privacyUpdatedAt : cms.legal.termsUpdatedAt;
  const body = mode === 'privacy' ? cms.legal.privacyBody : cms.legal.termsBody;

  return (
    <div className="space-y-8 max-w-4xl">
      <PageHeader
        badge={mode === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
        title={title}
        subtitle={`Effective & last updated: ${updated} · ${cms.siteSettings.companyName}`}
      />

      <div className="border rounded-3xl p-6 sm:p-8 space-y-4" style={{ background: 'var(--card)', borderColor: 'var(--line-strong)' }}>
        <div className="flex items-center gap-2 text-xs font-mono-code" style={{ color: 'var(--ok)' }}>
          <ShieldCheck className="h-4 w-4" />
          <span>Managed via Admin Console CMS · DPDP Act 2023 Aligned</span>
        </div>
        <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--ink)' }}>
          {body}
        </p>
      </div>

      <div className="flex items-center gap-4 text-xs">
        <Link href="/privacy" className="underline" style={{ color: 'var(--accent)' }}>Privacy Policy</Link>
        <Link href="/terms" className="underline" style={{ color: 'var(--accent)' }}>Terms of Service</Link>
        <Link href="/contact" className="underline" style={{ color: 'var(--accent)' }}>Contact Data Protection Desk</Link>
      </div>
    </div>
  );
}

export function CmsPageView({ page }: { page: PublicPageType }) {
  const { cms, mutateCms } = useCmsState();

  switch (page) {
    case 'about':
      return <AboutSection cms={cms} />;
    case 'services':
      return <ServicesSection cms={cms} />;
    case 'blog':
      return <BlogSection cms={cms} />;
    case 'careers':
      return <CareersSection cms={cms} mutateCms={mutateCms} />;
    case 'contact':
      return <ContactSection cms={cms} mutateCms={mutateCms} />;
    case 'clients':
      return <ClientsSection cms={cms} />;
    case 'testimonials':
      return <TestimonialsSection cms={cms} />;
    case 'faqs':
      return <FaqsSection cms={cms} />;
    case 'privacy':
      return <LegalSection cms={cms} mode="privacy" />;
    case 'terms':
      return <LegalSection cms={cms} mode="terms" />;
  }
}
