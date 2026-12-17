const crypto = require('crypto');
const { z } = require('zod');
const mongoose = require('mongoose');
const { CmsContent } = require('../../models');
const { sanitizeInput } = require('../security/securityGuard');

const JWT_SECRET = process.env.JWT_SECRET || 'ricoz_sop_interactive_tutor_secure_secret_2026';

const ALLOWED_COLLECTIONS = ['services', 'blogs', 'careers', 'clients', 'testimonials', 'faqs', 'teamMembers'];

const CmsMutationSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('update_settings'), data: z.record(z.string(), z.unknown()) }),
  z.object({ action: z.literal('update_about'), data: z.record(z.string(), z.unknown()) }),
  z.object({ action: z.literal('update_legal'), data: z.record(z.string(), z.unknown()) }),
  z.object({
    action: z.literal('upsert_item'),
    collection: z.enum(ALLOWED_COLLECTIONS),
    item: z.record(z.string(), z.unknown())
  }),
  z.object({
    action: z.literal('delete_item'),
    collection: z.enum(ALLOWED_COLLECTIONS),
    id: z.string().min(1).max(100)
  }),
  z.object({
    action: z.literal('submit_contact'),
    data: z.object({
      name: z.string().min(2).max(100),
      email: z.string().email().max(120),
      company: z.string().max(120).optional().default(''),
      subject: z.string().min(2).max(150),
      message: z.string().min(5).max(2000)
    })
  }),
  z.object({
    action: z.literal('submit_career'),
    data: z.object({
      roleId: z.string().min(1).max(80),
      roleTitle: z.string().min(2).max(120),
      applicantName: z.string().min(2).max(100),
      email: z.string().email().max(120),
      portfolioUrl: z.string().max(300).optional().default(''),
      experienceSummary: z.string().min(10).max(2000)
    })
  }),
  z.object({
    action: z.literal('update_submission_status'),
    target: z.enum(['enquiries', 'applications']),
    id: z.string().min(1).max(100),
    status: z.enum(['new', 'reviewed', 'resolved', 'received', 'shortlisted', 'hired', 'archived'])
  }),
  z.object({
    action: z.literal('delete_submission'),
    target: z.enum(['enquiries', 'applications']),
    id: z.string().min(1).max(100)
  }),
  z.object({ action: z.literal('reset_defaults') })
]);

function sanitizeSafeUrl(rawUrl) {
  const cleaned = sanitizeInput(String(rawUrl || '')).slice(0, 500);
  if (!cleaned) return '';
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) return cleaned;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:') return parsed.toString();
    if (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')) {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function sanitizeDeepStrings(obj) {
  if (typeof obj === 'string') return sanitizeInput(obj).slice(0, 4000);
  if (Array.isArray(obj)) return obj.map(sanitizeDeepStrings);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k.toLowerCase().includes('url')) {
        out[k] = sanitizeSafeUrl(v);
      } else {
        out[k] = sanitizeDeepStrings(v);
      }
    }
    return out;
  }
  return obj;
}

function verifyAdminBearer(authHeader) {
  try {
    const token = String(authHeader || '').replace(/^Bearer\s+/i, '').trim();
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    if (sig !== expected) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    if (payload.role !== 'org_admin' && payload.role !== 'department_lead') return null;
    return payload;
  } catch {
    return null;
  }
}

let inMemoryCms = {
  siteSettings: {
    brandName: 'VeriSOP',
    tagline: 'Zero-Hallucination SOP Execution & Policy Intelligence',
    supportEmail: 'verisophq@gmail.com',
    companyName: 'FIRSTRICOZ PRIVATE LIMITED'
  },
  about: { teamMembers: [], achievements: [] },
  services: [],
  blogs: [],
  careers: [],
  clients: [],
  testimonials: [],
  faqs: [],
  legal: {},
  enquiries: [],
  applications: []
};

async function getCmsSnapshot() {
  if (mongoose.connection.readyState === 1) {
    const doc = await CmsContent.findOne({ tenantKey: 'verisop_default' }).lean();
    if (doc) return doc;
  }
  return inMemoryCms;
}

async function applyBackendCmsMutation(mutation) {
  const current = JSON.parse(JSON.stringify(await getCmsSnapshot()));

  switch (mutation.action) {
    case 'update_settings':
      current.siteSettings = { ...current.siteSettings, ...sanitizeDeepStrings(mutation.data), updatedAt: new Date().toISOString() };
      break;
    case 'update_about':
      current.about = { ...current.about, ...sanitizeDeepStrings(mutation.data) };
      break;
    case 'update_legal':
      current.legal = { ...current.legal, ...sanitizeDeepStrings(mutation.data) };
      break;
    case 'upsert_item': {
      const cleanItem = sanitizeDeepStrings(mutation.item);
      if (!cleanItem.id) cleanItem.id = `${mutation.collection}_${Date.now()}`;
      const list = mutation.collection === 'teamMembers' ? (current.about.teamMembers ||= []) : (current[mutation.collection] ||= []);
      const idx = list.findIndex(x => x.id === cleanItem.id);
      if (idx >= 0) list[idx] = cleanItem;
      else list.unshift(cleanItem);
      break;
    }
    case 'delete_item':
      if (mutation.collection === 'teamMembers') {
        current.about.teamMembers = (current.about.teamMembers || []).filter(x => x.id !== mutation.id);
      } else {
        current[mutation.collection] = (current[mutation.collection] || []).filter(x => x.id !== mutation.id);
      }
      break;
    case 'submit_contact':
      current.enquiries = current.enquiries || [];
      current.enquiries.unshift({
        id: `enq_${Date.now()}`,
        ...sanitizeDeepStrings(mutation.data),
        createdAt: new Date().toISOString(),
        status: 'new'
      });
      break;
    case 'submit_career':
      current.applications = current.applications || [];
      current.applications.unshift({
        id: `app_${Date.now()}`,
        ...sanitizeDeepStrings(mutation.data),
        createdAt: new Date().toISOString(),
        status: 'received'
      });
      break;
    case 'update_submission_status':
      if (mutation.target === 'enquiries') {
        const status = ['new', 'reviewed', 'resolved'].includes(mutation.status) ? mutation.status : 'new';
        current.enquiries = (current.enquiries || []).map(item =>
          item.id === mutation.id ? { ...item, status } : item
        );
      } else {
        const status = ['received', 'shortlisted', 'hired', 'archived'].includes(mutation.status)
          ? mutation.status
          : 'received';
        current.applications = (current.applications || []).map(item =>
          item.id === mutation.id ? { ...item, status } : item
        );
      }
      break;
    case 'delete_submission':
      if (mutation.target === 'enquiries') {
        current.enquiries = (current.enquiries || []).filter(item => item.id !== mutation.id);
      } else {
        current.applications = (current.applications || []).filter(item => item.id !== mutation.id);
      }
      break;
    case 'reset_defaults':
      inMemoryCms = { ...inMemoryCms, enquiries: [], applications: [] };
      return inMemoryCms;
  }

  inMemoryCms = current;
  if (mongoose.connection.readyState === 1) {
    await CmsContent.findOneAndUpdate(
      { tenantKey: 'verisop_default' },
      { $set: { ...current, updatedAt: new Date() } },
      { upsert: true, new: true }
    );
  }
  return current;
}

module.exports = {
  CmsMutationSchema,
  verifyAdminBearer,
  getCmsSnapshot,
  applyBackendCmsMutation,
  sanitizeSafeUrl
};
