import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CMS_STATE,
  sanitizeCmsText,
  sanitizeSafeUrl,
  toEmbedVideoUrl,
  CmsMutationSchema,
  applyCmsMutation
} from '../src/lib/cmsStore.ts';

test('sanitizeCmsText strips HTML tags and control characters cleanly', () => {
  const dirty = '<script>alert(1)</script> Hello\u200B World \x07!';
  assert.equal(sanitizeCmsText(dirty), 'alert(1) Hello  World !');
});

test('sanitizeSafeUrl blocks javascript/data/insecure http schemes while keeping https & relative routes', () => {
  assert.equal(sanitizeSafeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeUrl('data:text/html,<svg onload=alert(1)>'), '');
  assert.equal(sanitizeSafeUrl('http://evil.example.com/phish'), '');
  assert.equal(sanitizeSafeUrl('https://ricoz-sop-tutor.pages.dev/services'), 'https://ricoz-sop-tutor.pages.dev/services');
  assert.equal(sanitizeSafeUrl('/careers'), '/careers');
  assert.equal(sanitizeSafeUrl('http://localhost:3000/api/cms'), 'http://localhost:3000/api/cms');
});

test('toEmbedVideoUrl normalizes YouTube & Vimeo links and rejects untrusted origins', () => {
  assert.equal(
    toEmbedVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
  );
  assert.equal(
    toEmbedVideoUrl('https://youtu.be/abc123XYZ'),
    'https://www.youtube-nocookie.com/embed/abc123XYZ'
  );
  assert.equal(toEmbedVideoUrl('https://player.vimeo.com/video/123456'), 'https://player.vimeo.com/video/123456');
  assert.equal(toEmbedVideoUrl('https://untrusted.example.com/embed'), '');
});

test('applyCmsMutation updates brand settings, manages collections, and records sanitized enquiries/applications', () => {
  let state = applyCmsMutation(DEFAULT_CMS_STATE, {
    action: 'update_settings',
    data: {
      brandName: 'VeriSOP Enterprise',
      logoUrl: 'javascript:alert(1)',
      heroBannerUrl: 'https://ricoz-sop-tutor.pages.dev/icon-512.png',
      usps: ['USP 1: Verified Hybrid RAG', 'USP 2: Admin CMS Control'],
      customerVideoUrl: 'https://youtu.be/demoVideo01'
    }
  });
  assert.equal(state.siteSettings.brandName, 'VeriSOP Enterprise');
  assert.equal(state.siteSettings.logoUrl, '');
  assert.equal(state.siteSettings.heroBannerUrl, 'https://ricoz-sop-tutor.pages.dev/icon-512.png');
  assert.equal(state.siteSettings.usps.length, 2);
  assert.equal(state.siteSettings.customerVideoUrl, 'https://youtu.be/demoVideo01');

  state = applyCmsMutation(state, {
    action: 'upsert_item',
    collection: 'blogs',
    item: {
      id: 'blog_test_1',
      title: 'Deterministic Guardrails in Production',
      category: 'Architecture',
      author: 'Shashank J',
      publishedAt: '2026-12-17',
      readTime: '3 min read',
      excerpt: 'How VeriSOP stops policy hallucinations.',
      content: 'Full technical deep-dive.',
      coverImageUrl: 'https://ricoz-sop-tutor.pages.dev/icon-192.png',
      isAnnouncement: true
    }
  });
  assert.equal(state.blogs[0]?.id, 'blog_test_1');
  assert.equal(state.blogs[0]?.isAnnouncement, true);
  assert.equal(state.blogs[0]?.coverImageUrl, 'https://ricoz-sop-tutor.pages.dev/icon-192.png');

  state = applyCmsMutation(state, {
    action: 'upsert_item',
    collection: 'clients',
    item: {
      id: 'cli_test_1',
      name: 'Cloudflare',
      sector: 'Edge Network',
      integrationType: 'Pages CDN',
      summary: 'Global edge hosting.',
      badge: 'Verified',
      logoUrl: 'data:text/html,xss'
    }
  });
  assert.equal(state.clients[0]?.logoUrl, '');

  state = applyCmsMutation(state, {
    action: 'submit_contact',
    data: {
      name: '<b>Aarav</b>',
      email: 'aarav@acme.io',
      company: 'Acme Cloud',
      subject: 'B2B Pilot',
      message: 'We would like a 25-seat VeriSOP trial.'
    }
  });
  const enqId = state.enquiries[0]?.id || '';
  assert.equal(state.enquiries[0]?.name, 'Aarav');
  assert.equal(state.enquiries[0]?.status, 'new');

  state = applyCmsMutation(state, {
    action: 'update_submission_status',
    target: 'enquiries',
    id: enqId,
    status: 'resolved'
  });
  assert.equal(state.enquiries[0]?.status, 'resolved');

  state = applyCmsMutation(state, {
    action: 'delete_submission',
    target: 'enquiries',
    id: enqId
  });
  assert.equal(state.enquiries.length, 0);

  state = applyCmsMutation(state, {
    action: 'submit_career',
    data: {
      roleId: 'car_1',
      roleTitle: 'AI Engineer',
      applicantName: 'Neha Rao',
      email: 'neha@example.com',
      portfolioUrl: 'javascript:alert(99)',
      experienceSummary: '3 years building Next.js + LangGraph RAG pipelines.'
    }
  });
  const appId = state.applications[0]?.id || '';
  assert.equal(state.applications[0]?.portfolioUrl, '');
  assert.equal(state.applications[0]?.applicantName, 'Neha Rao');

  state = applyCmsMutation(state, {
    action: 'update_submission_status',
    target: 'applications',
    id: appId,
    status: 'shortlisted'
  });
  assert.equal(state.applications[0]?.status, 'shortlisted');

  state = applyCmsMutation(state, {
    action: 'delete_submission',
    target: 'applications',
    id: appId
  });
  assert.equal(state.applications.length, 0);

  state = applyCmsMutation(state, {
    action: 'delete_item',
    collection: 'blogs',
    id: 'blog_test_1'
  });
  assert.equal(state.blogs.some(b => b.id === 'blog_test_1'), false);

  const invalid = CmsMutationSchema.safeParse({ action: 'update_settings', data: { supportEmail: 'not-an-email' } });
  assert.equal(invalid.success, false);

  state = applyCmsMutation(state, { action: 'reset_defaults' });
  assert.equal(state.siteSettings.brandName, DEFAULT_CMS_STATE.siteSettings.brandName);
  assert.equal(state.enquiries.length, 0);
});
