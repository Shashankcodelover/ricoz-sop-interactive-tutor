'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  LayoutTemplate,
  Video,
  Package,
  FileText,
  Briefcase,
  Building2,
  HelpCircle,
  Inbox,
  Plus,
  Pencil,
  Trash2,
  Save,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Lock
} from 'lucide-react';
import { useCmsState } from '@/lib/cmsClient';
import type {
  CmsCollectionName,
  CmsMutation,
  ServicePackageItem,
  BlogPostItem,
  CareerRoleItem,
  ClientPartnerItem,
  TestimonialItem,
  FaqItem,
  TeamMemberItem
} from '@/lib/cmsStore';

type CmsSubTab =
  | 'brand'
  | 'about'
  | 'services'
  | 'blogs'
  | 'careers'
  | 'social'
  | 'faqs_legal'
  | 'inbox';

interface AdminCmsPanelProps {
  authToken?: string;
  userRole?: string;
  onRequestSignIn?: () => void;
}

const SUB_TABS: Array<{ id: CmsSubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'brand', label: 'Brand & Video', icon: Video },
  { id: 'about', label: 'About & Team', icon: Building2 },
  { id: 'services', label: 'Services & B2B Pricing', icon: Package },
  { id: 'blogs', label: 'Blog', icon: FileText },
  { id: 'careers', label: 'Careers', icon: Briefcase },
  { id: 'social', label: 'Clients & Reviews', icon: LayoutTemplate },
  { id: 'faqs_legal', label: 'FAQs & Legal', icon: HelpCircle },
  { id: 'inbox', label: 'Inbox & Applicants', icon: Inbox }
];

const QUICK_PAGE_LINKS: Array<{ href: string; label: string }> = [
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services & Pricing' },
  { href: '/blog', label: 'Blog' },
  { href: '/careers', label: 'Careers' },
  { href: '/clients', label: 'Clients' },
  { href: '/testimonials', label: 'Testimonials' },
  { href: '/faqs', label: 'FAQs' },
  { href: '/contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' }
];

function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);
}

const inputStyle: React.CSSProperties = {
  background: 'var(--canvas)',
  borderColor: 'var(--line-strong)',
  color: 'var(--ink)'
};

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 3,
  type = 'text',
  required = false
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-[11px] font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={rows}
          required={required}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none resize-y"
          style={inputStyle}
        />
      ) : (
        <input
          type={type}
          required={required}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full border rounded-xl px-3 py-2 text-xs focus:outline-none"
          style={inputStyle}
        />
      )}
    </div>
  );
}

export function AdminCmsPanel({ authToken, userRole, onRequestSignIn }: AdminCmsPanelProps) {
  const { cms, mutateCms } = useCmsState();
  const [subTab, setSubTab] = useState<CmsSubTab>('brand');
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const canManageCms = userRole === 'org_admin' || userRole === 'department_lead';

  // Local editable drafts initialized when editing starts
  const [settingsDraft, setSettingsDraft] = useState<typeof cms.siteSettings | null>(null);
  const [highlightsText, setHighlightsText] = useState<string | null>(null);
  const [uspsText, setUspsText] = useState<string | null>(null);
  const [aboutDraft, setAboutDraft] = useState<{
    mission: string;
    vision: string;
    story: string;
    achievementsText: string;
  } | null>(null);
  const [legalDraft, setLegalDraft] = useState<{
    privacyTitle: string;
    privacyBody: string;
    termsTitle: string;
    termsBody: string;
  } | null>(null);

  // Active item drafts for collection CRUD
  const [editingTeam, setEditingTeam] = useState<TeamMemberItem | null>(null);
  const [editingService, setEditingService] = useState<(ServicePackageItem & { featuresText: string }) | null>(null);
  const [editingBlog, setEditingBlog] = useState<BlogPostItem | null>(null);
  const [editingCareer, setEditingCareer] = useState<(CareerRoleItem & { requirementsText: string }) | null>(null);
  const [editingClient, setEditingClient] = useState<ClientPartnerItem | null>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(null);
  const [editingFaq, setEditingFaq] = useState<FaqItem | null>(null);

  const activeSettings = settingsDraft ?? cms.siteSettings;
  const activeHighlights =
    highlightsText ?? cms.siteSettings.customerVideoHighlights.join('\n');
  const activeUsps = uspsText ?? (cms.siteSettings.usps || []).join('\n');
  const activeAbout = aboutDraft ?? {
    mission: cms.about.mission,
    vision: cms.about.vision,
    story: cms.about.story,
    achievementsText: cms.about.achievements.join('\n')
  };
  const activeLegal = legalDraft ?? {
    privacyTitle: cms.legal.privacyTitle,
    privacyBody: cms.legal.privacyBody,
    termsTitle: cms.legal.termsTitle,
    termsBody: cms.legal.termsBody
  };

  async function runMutation(mutation: CmsMutation, successLabel: string) {
    if (!canManageCms) {
      setStatusMsg({
        kind: 'err',
        text: 'Sign in as Org Admin or Department Lead to save website CMS updates.'
      });
      return;
    }
    setSaving(true);
    setStatusMsg(null);
    try {
      await mutateCms(mutation, authToken);
      setStatusMsg({ kind: 'ok', text: successLabel });
    } catch {
      setStatusMsg({ kind: 'err', text: 'Could not save CMS changes.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteItem(collection: CmsCollectionName, id: string, label: string) {
    await runMutation(
      { action: 'delete_item', collection, id },
      `Removed "${label}" across live site pages.`
    );
  }

  return (
    <section
      className="border rounded-2xl p-5 shadow-xs space-y-5"
      style={{ background: 'var(--card)', borderColor: 'var(--line-strong)' }}
    >
      {/* Header & Quick Route Links */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--line)' }}>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-[10px] font-mono-code px-2 py-0.5 rounded-full uppercase font-semibold"
              style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}
            >
              Website CMS Control Center
            </span>
            <span className="text-[11px] font-mono-code" style={{ color: 'var(--ink-3)' }}>
              {canManageCms ? `Write Access Granted (${userRole})` : 'Read-Only Preview (Admin Role Required)'}
            </span>
          </div>
          <h3 className="font-editorial text-lg font-bold mt-1" style={{ color: 'var(--ink)' }}>
            Manage All 10 Website Pages, Video Walkthrough, B2B Pricing &amp; Enquiries
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ink-2)' }}>
            Add, edit, or delete public content directly from Admin without developer code changes. Updates reflect across all interconnected pages immediately.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!canManageCms && onRequestSignIn && (
            <button
              type="button"
              onClick={onRequestSignIn}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Unlock CMS Write Access</span>
            </button>
          )}
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3 py-1.5 rounded-xl border text-xs font-mono-code flex items-center gap-1.5 cursor-pointer"
              style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Defaults</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  await runMutation({ action: 'reset_defaults' }, 'Restored default VeriSOP catalog content.');
                  setSettingsDraft(null);
                  setHighlightsText(null);
                  setUspsText(null);
                  setAboutDraft(null);
                  setLegalDraft(null);
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                style={{ background: 'var(--clash)', color: '#fff' }}
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1.5 rounded-xl border text-xs cursor-pointer"
                style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Direct Public Route Pills */}
      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
        <span className="font-mono-code mr-1" style={{ color: 'var(--ink-3)' }}>Live Routes:</span>
        {QUICK_PAGE_LINKS.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border transition-colors hover:opacity-80"
            style={{ background: 'var(--canvas)', borderColor: 'var(--line)', color: 'var(--ink-2)' }}
          >
            <span>{link.label}</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </Link>
        ))}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 flex-wrap border-b pb-3" style={{ borderColor: 'var(--line)' }}>
        {SUB_TABS.map(tab => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 border cursor-pointer transition-all"
              style={{
                background: active ? 'var(--accent)' : 'var(--canvas)',
                color: active ? 'var(--on-accent)' : 'var(--ink-2)',
                borderColor: active ? 'var(--accent)' : 'var(--line)'
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Status Notification */}
      {statusMsg && (
        <div
          className="p-3 rounded-xl border text-xs flex items-center gap-2"
          style={{
            background: statusMsg.kind === 'ok' ? 'var(--ok-bg)' : 'var(--clash-bg)',
            borderColor: statusMsg.kind === 'ok' ? 'var(--ok)' : 'var(--clash)',
            color: statusMsg.kind === 'ok' ? 'var(--ok)' : 'var(--clash)'
          }}
        >
          {statusMsg.kind === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-TAB 1: BRAND & CUSTOMER ONBOARDING VIDEO                     */}
      {/* ================================================================ */}
      {subTab === 'brand' && (
        <form
          onSubmit={e => {
            e.preventDefault();
            runMutation(
              {
                action: 'update_settings',
                data: {
                  brandName: activeSettings.brandName,
                  tagline: activeSettings.tagline,
                  heroTitle: activeSettings.heroTitle,
                  heroSubtitle: activeSettings.heroSubtitle,
                  heroCtaLabel: activeSettings.heroCtaLabel,
                  logoUrl: activeSettings.logoUrl || '',
                  heroBannerUrl: activeSettings.heroBannerUrl || '',
                  usps: splitLines(activeUsps),
                  supportEmail: activeSettings.supportEmail,
                  companyName: activeSettings.companyName,
                  officeAddress: activeSettings.officeAddress,
                  customerVideoTitle: activeSettings.customerVideoTitle,
                  customerVideoSubtitle: activeSettings.customerVideoSubtitle,
                  customerVideoUrl: activeSettings.customerVideoUrl,
                  customerVideoDuration: activeSettings.customerVideoDuration,
                  customerVideoHighlights: splitLines(activeHighlights)
                }
              },
              'Brand, Media, USPs & Customer Video settings published.'
            );
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Brand Name"
              required
              value={activeSettings.brandName}
              onChange={v => setSettingsDraft({ ...activeSettings, brandName: v })}
            />
            <Field
              label="Tagline"
              required
              value={activeSettings.tagline}
              onChange={v => setSettingsDraft({ ...activeSettings, tagline: v })}
            />
            <Field
              label="Official Support Email"
              type="email"
              required
              value={activeSettings.supportEmail}
              onChange={v => setSettingsDraft({ ...activeSettings, supportEmail: v })}
            />
            <Field
              label="Operating Entity"
              required
              value={activeSettings.companyName}
              onChange={v => setSettingsDraft({ ...activeSettings, companyName: v })}
            />
          </div>

          <Field
            label="Office Address"
            required
            value={activeSettings.officeAddress}
            onChange={v => setSettingsDraft({ ...activeSettings, officeAddress: v })}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Landing Hero Headline"
              required
              value={activeSettings.heroTitle}
              onChange={v => setSettingsDraft({ ...activeSettings, heroTitle: v })}
            />
            <Field
              label="Primary CTA Label"
              required
              value={activeSettings.heroCtaLabel}
              onChange={v => setSettingsDraft({ ...activeSettings, heroCtaLabel: v })}
            />
          </div>

          <Field
            label="Landing Hero Subtitle"
            multiline
            rows={2}
            required
            value={activeSettings.heroSubtitle}
            onChange={v => setSettingsDraft({ ...activeSettings, heroSubtitle: v })}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Brand Logo Image URL (Optional HTTPS or /icon.svg)"
              value={activeSettings.logoUrl || ''}
              onChange={v => setSettingsDraft({ ...activeSettings, logoUrl: v })}
              placeholder="https://... or /icon.svg"
            />
            <Field
              label="Home & About Hero Banner Image URL (Optional HTTPS)"
              value={activeSettings.heroBannerUrl || ''}
              onChange={v => setSettingsDraft({ ...activeSettings, heroBannerUrl: v })}
              placeholder="https://.../banner.jpg"
            />
          </div>

          <Field
            label="Home Page Key USPs (One per line)"
            multiline
            rows={3}
            value={activeUsps}
            onChange={v => setUspsText(v)}
          />

          <div className="p-4 rounded-xl border space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
            <div className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
              <Video className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <span>Customer Onboarding Video Configuration</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <Field
                  label="Video Section Title"
                  value={activeSettings.customerVideoTitle}
                  onChange={v => setSettingsDraft({ ...activeSettings, customerVideoTitle: v })}
                />
              </div>
              <Field
                label="Duration Badge"
                value={activeSettings.customerVideoDuration}
                onChange={v => setSettingsDraft({ ...activeSettings, customerVideoDuration: v })}
                placeholder="02:45"
              />
            </div>
            <Field
              label="Embed Video URL (HTTPS YouTube or Vimeo link — leave blank for built-in 4-chapter interactive demo)"
              value={activeSettings.customerVideoUrl}
              onChange={v => setSettingsDraft({ ...activeSettings, customerVideoUrl: v })}
              placeholder="https://www.youtube.com/watch?v=..."
            />
            <Field
              label="Video Subtitle"
              multiline
              rows={2}
              value={activeSettings.customerVideoSubtitle}
              onChange={v => setSettingsDraft({ ...activeSettings, customerVideoSubtitle: v })}
            />
            <Field
              label="Key Highlights (One per line)"
              multiline
              rows={4}
              value={activeHighlights}
              onChange={v => setHighlightsText(v)}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving...' : 'Publish Brand & Video Settings'}</span>
          </button>
        </form>
      )}

      {/* ================================================================ */}
      {/* SUB-TAB 2: ABOUT & TEAM MEMBERS                                  */}
      {/* ================================================================ */}
      {subTab === 'about' && (
        <div className="space-y-6">
          <form
            onSubmit={e => {
              e.preventDefault();
              runMutation(
                {
                  action: 'update_about',
                  data: {
                    mission: activeAbout.mission,
                    vision: activeAbout.vision,
                    story: activeAbout.story,
                    achievements: splitLines(activeAbout.achievementsText)
                  }
                },
                'Updated /about company narrative and milestones.'
              );
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Field
                label="Company Mission"
                multiline
                rows={3}
                value={activeAbout.mission}
                onChange={v => setAboutDraft({ ...activeAbout, mission: v })}
              />
              <Field
                label="Company Vision"
                multiline
                rows={3}
                value={activeAbout.vision}
                onChange={v => setAboutDraft({ ...activeAbout, vision: v })}
              />
            </div>
            <Field
              label="Origin & Product Story"
              multiline
              rows={3}
              value={activeAbout.story}
              onChange={v => setAboutDraft({ ...activeAbout, story: v })}
            />
            <Field
              label="Key Milestones & Achievements (One per line)"
              multiline
              rows={4}
              value={activeAbout.achievementsText}
              onChange={v => setAboutDraft({ ...activeAbout, achievementsText: v })}
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save About Content</span>
            </button>
          </form>

          {/* Team Members CRUD */}
          <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--line)' }}>
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                Leadership &amp; Team Directory ({cms.about.teamMembers.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  setEditingTeam({
                    id: '',
                    name: '',
                    role: '',
                    department: 'Engineering',
                    bio: '',
                    avatarUrl: ''
                  })
                }
                className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Member</span>
              </button>
            </div>

            {editingTeam && (
              <form
                onSubmit={async e => {
                  e.preventDefault();
                  await runMutation(
                    {
                      action: 'upsert_item',
                      collection: 'teamMembers',
                      item: { ...editingTeam }
                    },
                    `Saved team member ${editingTeam.name}.`
                  );
                  setEditingTeam(null);
                }}
                className="p-4 rounded-xl border space-y-3"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Field
                    label="Full Name"
                    required
                    value={editingTeam.name}
                    onChange={v => setEditingTeam({ ...editingTeam, name: v })}
                  />
                  <Field
                    label="Role Title"
                    required
                    value={editingTeam.role}
                    onChange={v => setEditingTeam({ ...editingTeam, role: v })}
                  />
                  <Field
                    label="Department"
                    required
                    value={editingTeam.department}
                    onChange={v => setEditingTeam({ ...editingTeam, department: v })}
                  />
                </div>
                <Field
                  label="Photo / Avatar Image URL (Optional HTTPS)"
                  value={editingTeam.avatarUrl || ''}
                  onChange={v => setEditingTeam({ ...editingTeam, avatarUrl: v })}
                  placeholder="https://..."
                />
                <Field
                  label="Short Bio"
                  multiline
                  rows={2}
                  required
                  value={editingTeam.bio}
                  onChange={v => setEditingTeam({ ...editingTeam, bio: v })}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    Save Member
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTeam(null)}
                    className="px-3.5 py-1.5 rounded-xl border text-xs cursor-pointer"
                    style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cms.about.teamMembers.map(member => (
                <div
                  key={member.id}
                  className="p-3 rounded-xl border flex items-start justify-between gap-2"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
                >
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>{member.name}</div>
                    <div className="text-[11px] font-mono-code" style={{ color: 'var(--accent)' }}>
                      {member.role} · {member.department}
                    </div>
                    <p className="text-[11px] mt-1" style={{ color: 'var(--ink-2)' }}>{member.bio}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingTeam(member)}
                      aria-label={`Edit ${member.name}`}
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem('teamMembers', member.id, member.name)}
                      aria-label={`Delete ${member.name}`}
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-TAB 3: SERVICES & B2B PRICING PACKAGES                       */}
      {/* ================================================================ */}
      {subTab === 'services' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              Services &amp; B2B Commercial Tiers ({cms.services.length})
            </h4>
            <button
              type="button"
              onClick={() =>
                setEditingService({
                  id: '',
                  kind: 'b2b_package',
                  name: '',
                  badge: 'B2B Plan',
                  price: 'Rs. 14,999',
                  billingCycle: 'per month',
                  summary: '',
                  features: [],
                  featuresText: '',
                  ctaLabel: 'Request Demo'
                })
              }
              className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Package / Solution</span>
            </button>
          </div>

          {editingService && (
            <form
              onSubmit={async e => {
                e.preventDefault();
                await runMutation(
                  {
                    action: 'upsert_item',
                    collection: 'services',
                    item: {
                      id: editingService.id,
                      kind: editingService.kind,
                      name: editingService.name,
                      badge: editingService.badge,
                      price: editingService.price,
                      billingCycle: editingService.billingCycle,
                      summary: editingService.summary,
                      features: splitLines(editingService.featuresText),
                      ctaLabel: editingService.ctaLabel
                    }
                  },
                  `Published service/package "${editingService.name}".`
                );
                setEditingService(null);
              }}
              className="p-4 rounded-xl border space-y-3"
              style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-mono-code mb-1" style={{ color: 'var(--ink-2)' }}>Type</label>
                  <select
                    value={editingService.kind}
                    onChange={e =>
                      setEditingService({
                        ...editingService,
                        kind: e.target.value === 'solution' ? 'solution' : 'b2b_package'
                      })
                    }
                    className="w-full border rounded-xl px-3 py-2 text-xs"
                    style={inputStyle}
                  >
                    <option value="b2b_package">B2B Pricing Package</option>
                    <option value="solution">Core Solution</option>
                  </select>
                </div>
                <Field
                  label="Package / Service Name"
                  required
                  value={editingService.name}
                  onChange={v => setEditingService({ ...editingService, name: v })}
                />
                <Field
                  label="Price"
                  required
                  value={editingService.price}
                  onChange={v => setEditingService({ ...editingService, price: v })}
                />
                <Field
                  label="Billing Cycle"
                  required
                  value={editingService.billingCycle}
                  onChange={v => setEditingService({ ...editingService, billingCycle: v })}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field
                  label="Badge Label"
                  required
                  value={editingService.badge}
                  onChange={v => setEditingService({ ...editingService, badge: v })}
                />
                <Field
                  label="CTA Button Label"
                  required
                  value={editingService.ctaLabel}
                  onChange={v => setEditingService({ ...editingService, ctaLabel: v })}
                />
              </div>
              <Field
                label="Summary"
                multiline
                rows={2}
                required
                value={editingService.summary}
                onChange={v => setEditingService({ ...editingService, summary: v })}
              />
              <Field
                label="Included Features (One per line)"
                multiline
                rows={4}
                value={editingService.featuresText}
                onChange={v => setEditingService({ ...editingService, featuresText: v })}
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  Save Package
                </button>
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-3.5 py-1.5 rounded-xl border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cms.services.map(item => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border flex items-start justify-between gap-2"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono-code px-2 py-0.5 rounded-full" style={{ background: 'var(--accent-tint)', color: 'var(--accent)' }}>
                      {item.kind === 'b2b_package' ? 'B2B TIER' : 'SOLUTION'}
                    </span>
                    <span className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{item.name}</span>
                  </div>
                  <div className="text-xs font-mono-code" style={{ color: 'var(--ok)' }}>
                    {item.price} · {item.billingCycle}
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--ink-2)' }}>{item.summary}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingService({ ...item, featuresText: item.features.join('\n') })}
                    aria-label={`Edit ${item.name}`}
                    className="p-1.5 rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem('services', item.id, item.name)}
                    aria-label={`Delete ${item.name}`}
                    className="p-1.5 rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-TAB 4: BLOG POSTS                                            */}
      {/* ================================================================ */}
      {subTab === 'blogs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              Editorial &amp; Engineering Blog Posts ({cms.blogs.length})
            </h4>
            <button
              type="button"
              onClick={() =>
                setEditingBlog({
                  id: '',
                  title: '',
                  category: 'Engineering',
                  author: 'Shashank J',
                  publishedAt: new Date().toISOString().slice(0, 10),
                  readTime: '4 min read',
                  excerpt: '',
                  content: '',
                  coverImageUrl: '',
                  isAnnouncement: false
                })
              }
              className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Write New Post</span>
            </button>
          </div>

          {editingBlog && (
            <form
              onSubmit={async e => {
                e.preventDefault();
                await runMutation(
                  { action: 'upsert_item', collection: 'blogs', item: { ...editingBlog } },
                  `Published blog post "${editingBlog.title}".`
                );
                setEditingBlog(null);
              }}
              className="p-4 rounded-xl border space-y-3"
              style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
            >
              <Field
                label="Post Title"
                required
                value={editingBlog.title}
                onChange={v => setEditingBlog({ ...editingBlog, title: v })}
              />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Field
                  label="Category"
                  required
                  value={editingBlog.category}
                  onChange={v => setEditingBlog({ ...editingBlog, category: v })}
                />
                <Field
                  label="Author"
                  required
                  value={editingBlog.author}
                  onChange={v => setEditingBlog({ ...editingBlog, author: v })}
                />
                <Field
                  label="Published Date"
                  required
                  value={editingBlog.publishedAt}
                  onChange={v => setEditingBlog({ ...editingBlog, publishedAt: v })}
                />
                <Field
                  label="Read Time"
                  required
                  value={editingBlog.readTime}
                  onChange={v => setEditingBlog({ ...editingBlog, readTime: v })}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                <Field
                  label="Cover / Media Image URL (Optional HTTPS)"
                  value={editingBlog.coverImageUrl || ''}
                  onChange={v => setEditingBlog({ ...editingBlog, coverImageUrl: v })}
                  placeholder="https://..."
                />
                <label className="flex items-center gap-2 text-xs pt-4" style={{ color: 'var(--ink)' }}>
                  <input
                    type="checkbox"
                    checked={editingBlog.isAnnouncement === true}
                    onChange={e => setEditingBlog({ ...editingBlog, isAnnouncement: e.target.checked })}
                  />
                  <span>Pin as Company Announcement (/blog &amp; Home)</span>
                </label>
              </div>
              <Field
                label="Excerpt"
                multiline
                rows={2}
                required
                value={editingBlog.excerpt}
                onChange={v => setEditingBlog({ ...editingBlog, excerpt: v })}
              />
              <Field
                label="Full Article Body"
                multiline
                rows={5}
                required
                value={editingBlog.content}
                onChange={v => setEditingBlog({ ...editingBlog, content: v })}
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  Publish Post
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBlog(null)}
                  className="px-3.5 py-1.5 rounded-xl border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {cms.blogs.map(post => (
              <div
                key={post.id}
                className="p-3.5 rounded-xl border flex items-start justify-between gap-2"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
              >
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-mono-code" style={{ color: 'var(--accent)' }}>
                    <span>{post.category}</span>
                    {post.isAnnouncement && (
                      <span className="px-1.5 py-0.5 rounded-full" style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}>
                        ANNOUNCEMENT
                      </span>
                    )}
                    <span>·</span>
                    <span>{post.publishedAt}</span>
                    <span>·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <div className="text-xs font-bold mt-0.5" style={{ color: 'var(--ink)' }}>{post.title}</div>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--ink-2)' }}>{post.excerpt}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingBlog(post)}
                    aria-label={`Edit ${post.title}`}
                    className="p-1.5 rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem('blogs', post.id, post.title)}
                    aria-label={`Delete ${post.title}`}
                    className="p-1.5 rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-TAB 5: CAREERS & OPEN ROLES                                  */}
      {/* ================================================================ */}
      {subTab === 'careers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              Open Hiring Roles ({cms.careers.length})
            </h4>
            <button
              type="button"
              onClick={() =>
                setEditingCareer({
                  id: '',
                  title: '',
                  department: 'Engineering',
                  type: 'Full-Time / Co-Founder Track',
                  location: 'Remote / Bengaluru',
                  compensation: 'Equity + Stipend',
                  summary: '',
                  requirements: [],
                  requirementsText: '',
                  isOpen: true
                })
              }
              className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Role</span>
            </button>
          </div>

          {editingCareer && (
            <form
              onSubmit={async e => {
                e.preventDefault();
                await runMutation(
                  {
                    action: 'upsert_item',
                    collection: 'careers',
                    item: {
                      id: editingCareer.id,
                      title: editingCareer.title,
                      department: editingCareer.department,
                      type: editingCareer.type,
                      location: editingCareer.location,
                      compensation: editingCareer.compensation,
                      summary: editingCareer.summary,
                      requirements: splitLines(editingCareer.requirementsText),
                      isOpen: editingCareer.isOpen
                    }
                  },
                  `Updated career opening "${editingCareer.title}".`
                );
                setEditingCareer(null);
              }}
              className="p-4 rounded-xl border space-y-3"
              style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Field
                  label="Role Title"
                  required
                  value={editingCareer.title}
                  onChange={v => setEditingCareer({ ...editingCareer, title: v })}
                />
                <Field
                  label="Department"
                  required
                  value={editingCareer.department}
                  onChange={v => setEditingCareer({ ...editingCareer, department: v })}
                />
                <Field
                  label="Employment Type"
                  required
                  value={editingCareer.type}
                  onChange={v => setEditingCareer({ ...editingCareer, type: v })}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field
                  label="Location"
                  required
                  value={editingCareer.location}
                  onChange={v => setEditingCareer({ ...editingCareer, location: v })}
                />
                <Field
                  label="Compensation / Track"
                  required
                  value={editingCareer.compensation}
                  onChange={v => setEditingCareer({ ...editingCareer, compensation: v })}
                />
              </div>
              <Field
                label="Role Summary"
                multiline
                rows={2}
                required
                value={editingCareer.summary}
                onChange={v => setEditingCareer({ ...editingCareer, summary: v })}
              />
              <Field
                label="Requirements (One per line)"
                multiline
                rows={3}
                value={editingCareer.requirementsText}
                onChange={v => setEditingCareer({ ...editingCareer, requirementsText: v })}
              />
              <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--ink)' }}>
                <input
                  type="checkbox"
                  checked={editingCareer.isOpen}
                  onChange={e => setEditingCareer({ ...editingCareer, isOpen: e.target.checked })}
                />
                <span>Accepting Applications (Visible as Open on /careers)</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                  style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                >
                  Save Role
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCareer(null)}
                  className="px-3.5 py-1.5 rounded-xl border text-xs cursor-pointer"
                  style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {cms.careers.map(role => (
              <div
                key={role.id}
                className="p-3.5 rounded-xl border flex items-start justify-between gap-2"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-mono-code px-2 py-0.5 rounded-full"
                      style={{
                        background: role.isOpen ? 'var(--ok-bg)' : 'var(--pill)',
                        color: role.isOpen ? 'var(--ok)' : 'var(--ink-3)'
                      }}
                    >
                      {role.isOpen ? 'OPEN' : 'PAUSED'}
                    </span>
                    <span className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{role.title}</span>
                  </div>
                  <div className="text-[11px] font-mono-code mt-0.5" style={{ color: 'var(--ink-2)' }}>
                    {role.department} · {role.location} · {role.compensation}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingCareer({ ...role, requirementsText: role.requirements.join('\n') })}
                    aria-label={`Edit ${role.title}`}
                    className="p-1.5 rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem('careers', role.id, role.title)}
                    aria-label={`Delete ${role.title}`}
                    className="p-1.5 rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-TAB 6: CLIENTS & TESTIMONIALS                                */}
      {/* ================================================================ */}
      {subTab === 'social' && (
        <div className="space-y-6">
          {/* Clients */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                Clients &amp; Integrations ({cms.clients.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  setEditingClient({
                    id: '',
                    name: '',
                    sector: 'SaaS / Enterprise',
                    integrationType: 'Notion + Drive RAG',
                    summary: '',
                    badge: 'Partner',
                    logoUrl: ''
                  })
                }
                className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Client</span>
              </button>
            </div>

            {editingClient && (
              <form
                onSubmit={async e => {
                  e.preventDefault();
                  await runMutation(
                    { action: 'upsert_item', collection: 'clients', item: { ...editingClient } },
                    `Saved client "${editingClient.name}".`
                  );
                  setEditingClient(null);
                }}
                className="p-4 rounded-xl border space-y-3"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <Field
                    label="Client Name"
                    required
                    value={editingClient.name}
                    onChange={v => setEditingClient({ ...editingClient, name: v })}
                  />
                  <Field
                    label="Sector"
                    required
                    value={editingClient.sector}
                    onChange={v => setEditingClient({ ...editingClient, sector: v })}
                  />
                  <Field
                    label="Integration"
                    required
                    value={editingClient.integrationType}
                    onChange={v => setEditingClient({ ...editingClient, integrationType: v })}
                  />
                  <Field
                    label="Badge"
                    required
                    value={editingClient.badge}
                    onChange={v => setEditingClient({ ...editingClient, badge: v })}
                  />
                </div>
                <Field
                  label="Partner Logo Image URL (Optional HTTPS)"
                  value={editingClient.logoUrl || ''}
                  onChange={v => setEditingClient({ ...editingClient, logoUrl: v })}
                  placeholder="https://..."
                />
                <Field
                  label="Deployment Summary"
                  multiline
                  rows={2}
                  required
                  value={editingClient.summary}
                  onChange={v => setEditingClient({ ...editingClient, summary: v })}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    Save Client
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingClient(null)}
                    className="px-3.5 py-1.5 rounded-xl border text-xs cursor-pointer"
                    style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cms.clients.map(client => (
                <div
                  key={client.id}
                  className="p-3 rounded-xl border flex items-start justify-between gap-2"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
                >
                  <div>
                    <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{client.name}</div>
                    <div className="text-[11px] font-mono-code" style={{ color: 'var(--accent)' }}>
                      {client.sector} · {client.integrationType}
                    </div>
                    <p className="text-[11px] mt-1" style={{ color: 'var(--ink-2)' }}>{client.summary}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingClient(client)}
                      aria-label={`Edit ${client.name}`}
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem('clients', client.id, client.name)}
                      aria-label={`Delete ${client.name}`}
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--line)' }}>
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                Customer Testimonials ({cms.testimonials.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  setEditingTestimonial({
                    id: '',
                    authorName: '',
                    role: '',
                    company: '',
                    rating: 5,
                    quote: ''
                  })
                }
                className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Testimonial</span>
              </button>
            </div>

            {editingTestimonial && (
              <form
                onSubmit={async e => {
                  e.preventDefault();
                  await runMutation(
                    { action: 'upsert_item', collection: 'testimonials', item: { ...editingTestimonial } },
                    `Saved testimonial by ${editingTestimonial.authorName}.`
                  );
                  setEditingTestimonial(null);
                }}
                className="p-4 rounded-xl border space-y-3"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <Field
                    label="Author Name"
                    required
                    value={editingTestimonial.authorName}
                    onChange={v => setEditingTestimonial({ ...editingTestimonial, authorName: v })}
                  />
                  <Field
                    label="Role"
                    required
                    value={editingTestimonial.role}
                    onChange={v => setEditingTestimonial({ ...editingTestimonial, role: v })}
                  />
                  <Field
                    label="Company"
                    required
                    value={editingTestimonial.company}
                    onChange={v => setEditingTestimonial({ ...editingTestimonial, company: v })}
                  />
                  <Field
                    label="Rating (1-5)"
                    type="number"
                    required
                    value={String(editingTestimonial.rating)}
                    onChange={v =>
                      setEditingTestimonial({
                        ...editingTestimonial,
                        rating: Math.min(5, Math.max(1, Number(v) || 5))
                      })
                    }
                  />
                </div>
                <Field
                  label="Testimonial Quote"
                  multiline
                  rows={2}
                  required
                  value={editingTestimonial.quote}
                  onChange={v => setEditingTestimonial({ ...editingTestimonial, quote: v })}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    Save Testimonial
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTestimonial(null)}
                    className="px-3.5 py-1.5 rounded-xl border text-xs cursor-pointer"
                    style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cms.testimonials.map(t => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl border flex items-start justify-between gap-2"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
                >
                  <div>
                    <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>
                      {t.authorName} · {t.rating}/5 ★
                    </div>
                    <div className="text-[11px] font-mono-code" style={{ color: 'var(--accent)' }}>
                      {t.role}, {t.company}
                    </div>
                    <p className="text-[11px] mt-1 italic" style={{ color: 'var(--ink-2)' }}>&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingTestimonial(t)}
                      aria-label={`Edit testimonial from ${t.authorName}`}
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem('testimonials', t.id, t.authorName)}
                      aria-label={`Delete testimonial from ${t.authorName}`}
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-TAB 7: FAQs & LEGAL POLICIES                                 */}
      {/* ================================================================ */}
      {subTab === 'faqs_legal' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                Frequently Asked Questions ({cms.faqs.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  setEditingFaq({ id: '', category: 'Product', question: '', answer: '' })
                }
                className="px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer"
                style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>

            {editingFaq && (
              <form
                onSubmit={async e => {
                  e.preventDefault();
                  await runMutation(
                    { action: 'upsert_item', collection: 'faqs', item: { ...editingFaq } },
                    'Published FAQ update.'
                  );
                  setEditingFaq(null);
                }}
                className="p-4 rounded-xl border space-y-3"
                style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)' }}
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Field
                    label="Category"
                    required
                    value={editingFaq.category}
                    onChange={v => setEditingFaq({ ...editingFaq, category: v })}
                  />
                  <div className="md:col-span-2">
                    <Field
                      label="Question"
                      required
                      value={editingFaq.question}
                      onChange={v => setEditingFaq({ ...editingFaq, question: v })}
                    />
                  </div>
                </div>
                <Field
                  label="Answer"
                  multiline
                  rows={3}
                  required
                  value={editingFaq.answer}
                  onChange={v => setEditingFaq({ ...editingFaq, answer: v })}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
                  >
                    Save FAQ
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingFaq(null)}
                    className="px-3.5 py-1.5 rounded-xl border text-xs cursor-pointer"
                    style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {cms.faqs.map(faq => (
                <div
                  key={faq.id}
                  className="p-3 rounded-xl border flex items-start justify-between gap-2"
                  style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}
                >
                  <div>
                    <span className="text-[10px] font-mono-code" style={{ color: 'var(--accent)' }}>{faq.category}</span>
                    <div className="text-xs font-bold" style={{ color: 'var(--ink)' }}>{faq.question}</div>
                    <p className="text-[11px] mt-0.5" style={{ color: 'var(--ink-2)' }}>{faq.answer}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingFaq(faq)}
                      aria-label={`Edit FAQ ${faq.question}`}
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem('faqs', faq.id, faq.question)}
                      aria-label={`Delete FAQ ${faq.question}`}
                      className="p-1.5 rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legal Policies */}
          <form
            onSubmit={e => {
              e.preventDefault();
              runMutation(
                { action: 'update_legal', data: activeLegal },
                'Updated /privacy and /terms legal documents.'
              );
            }}
            className="pt-4 border-t space-y-3"
            style={{ borderColor: 'var(--line)' }}
          >
            <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              Privacy Policy &amp; Terms of Service
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Field
                  label="Privacy Policy Title"
                  required
                  value={activeLegal.privacyTitle}
                  onChange={v => setLegalDraft({ ...activeLegal, privacyTitle: v })}
                />
                <Field
                  label="Privacy Policy Content"
                  multiline
                  rows={5}
                  required
                  value={activeLegal.privacyBody}
                  onChange={v => setLegalDraft({ ...activeLegal, privacyBody: v })}
                />
              </div>
              <div className="space-y-2">
                <Field
                  label="Terms of Service Title"
                  required
                  value={activeLegal.termsTitle}
                  onChange={v => setLegalDraft({ ...activeLegal, termsTitle: v })}
                />
                <Field
                  label="Terms of Service Content"
                  multiline
                  rows={5}
                  required
                  value={activeLegal.termsBody}
                  onChange={v => setLegalDraft({ ...activeLegal, termsBody: v })}
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Legal Policies</span>
            </button>
          </form>
        </div>
      )}

      {/* ================================================================ */}
      {/* SUB-TAB 8: CONTACT ENQUIRIES & CAREER APPLICATIONS INBOX         */}
      {/* ================================================================ */}
      {subTab === 'inbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
            <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              Contact &amp; Sales Enquiries ({cms.enquiries.length})
            </h4>
            {cms.enquiries.length === 0 ? (
              <p className="text-xs py-4 text-center" style={{ color: 'var(--ink-3)' }}>
                No enquiries submitted yet via /contact or /services.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {cms.enquiries.map(enq => (
                  <div key={enq.id} className="p-3 rounded-xl border space-y-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                      <span className="truncate">{enq.subject}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <select
                          aria-label={`Status for enquiry ${enq.subject}`}
                          value={enq.status}
                          onChange={e =>
                            runMutation(
                              {
                                action: 'update_submission_status',
                                target: 'enquiries',
                                id: enq.id,
                                status: e.target.value as 'new' | 'reviewed' | 'resolved'
                              },
                              `Updated enquiry status to "${e.target.value}".`
                            )
                          }
                          className="text-[10px] font-mono-code rounded-lg border px-1.5 py-0.5"
                          style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--accent)' }}
                        >
                          <option value="new">NEW</option>
                          <option value="reviewed">REVIEWED</option>
                          <option value="resolved">RESOLVED</option>
                        </select>
                        <button
                          type="button"
                          aria-label={`Delete enquiry ${enq.subject}`}
                          onClick={() =>
                            runMutation(
                              { action: 'delete_submission', target: 'enquiries', id: enq.id },
                              'Removed enquiry from inbox.'
                            )
                          }
                          className="p-1 rounded-lg border cursor-pointer"
                          style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-[11px] font-mono-code" style={{ color: 'var(--ink-2)' }}>
                      {enq.name} ({enq.email}){enq.company ? ` · ${enq.company}` : ''}
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{enq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl border space-y-3" style={{ background: 'var(--canvas)', borderColor: 'var(--line)' }}>
            <h4 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              Career Applications ({cms.applications.length})
            </h4>
            {cms.applications.length === 0 ? (
              <p className="text-xs py-4 text-center" style={{ color: 'var(--ink-3)' }}>
                No candidate applications received yet via /careers.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {cms.applications.map(app => (
                  <div key={app.id} className="p-3 rounded-xl border space-y-2" style={{ background: 'var(--card)', borderColor: 'var(--line)' }}>
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                      <span className="truncate">{app.applicantName} → {app.roleTitle}</span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <select
                          aria-label={`Status for applicant ${app.applicantName}`}
                          value={app.status}
                          onChange={e =>
                            runMutation(
                              {
                                action: 'update_submission_status',
                                target: 'applications',
                                id: app.id,
                                status: e.target.value as 'received' | 'shortlisted' | 'hired' | 'archived'
                              },
                              `Updated ${app.applicantName} application status to "${e.target.value}".`
                            )
                          }
                          className="text-[10px] font-mono-code rounded-lg border px-1.5 py-0.5"
                          style={{ background: 'var(--canvas)', borderColor: 'var(--line-strong)', color: 'var(--ok)' }}
                        >
                          <option value="received">RECEIVED</option>
                          <option value="shortlisted">SHORTLISTED</option>
                          <option value="hired">HIRED</option>
                          <option value="archived">ARCHIVED</option>
                        </select>
                        <button
                          type="button"
                          aria-label={`Delete applicant ${app.applicantName}`}
                          onClick={() =>
                            runMutation(
                              { action: 'delete_submission', target: 'applications', id: app.id },
                              'Removed candidate application.'
                            )
                          }
                          className="p-1 rounded-lg border cursor-pointer"
                          style={{ borderColor: 'var(--line)', color: 'var(--clash)' }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-[11px] font-mono-code" style={{ color: 'var(--ink-2)' }}>
                      {app.email}{app.portfolioUrl ? ` · ${app.portfolioUrl}` : ''}
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>{app.experienceSummary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
