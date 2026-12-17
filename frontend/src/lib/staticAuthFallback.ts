'use client';

export interface StaticUserProfile {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'department_lead' | 'org_admin';
  department: string;
}

interface StoredStaticUser extends StaticUserProfile {
  saltHex: string;
  hashHex: string;
}

const USERS_KEY = 'verisop_static_users_v1';
const SESSION_KEY = 'verisop_static_session_v1';
export const STATIC_TOKEN = 'static-edge-session';

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

async function digestPassword(password: string, saltHex: string): Promise<string> {
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error('Secure WebCrypto context is required for local workspace authentication.');
  }
  const encoded = new TextEncoder().encode(`${saltHex}:${password}`);
  const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
  return toHex(new Uint8Array(buffer));
}

function readStoredUsers(): StoredStaticUser[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredStaticUser[]) : [];
  } catch {
    return [];
  }
}

function writeStoredUsers(users: StoredStaticUser[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function saveStaticSession(profile: StaticUserProfile) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
}

export function getSavedStaticSession(): StaticUserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as StaticUserProfile) : null;
  } catch {
    return null;
  }
}

export function clearStaticSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Fallback authentication used ONLY when `/api/auth` returns 404/405
 * (i.e. static Cloudflare Pages deployment without a Node API runtime).
 */
export async function staticAuthSignup(input: {
  name: string;
  email: string;
  password: string;
  department: string;
  role: 'employee' | 'department_lead' | 'org_admin';
}): Promise<{ user: StaticUserProfile; token: string }> {
  const email = input.email.trim().toLowerCase();
  if (!input.name.trim() || !email || input.password.length < 6) {
    throw new Error('Name, valid email, and password (min 6 characters) are required.');
  }
  const users = readStoredUsers();
  if (users.some(u => u.email === email)) {
    throw new Error('An account with this email already exists in this browser.');
  }

  const saltBytes = new Uint8Array(16);
  window.crypto.getRandomValues(saltBytes);
  const saltHex = toHex(saltBytes);
  const hashHex = await digestPassword(input.password, saltHex);

  const profile: StaticUserProfile = {
    id: `edge_${Date.now()}`,
    name: input.name.trim(),
    email,
    department: input.department || 'Engineering',
    role: input.role || 'employee'
  };

  writeStoredUsers([...users, { ...profile, saltHex, hashHex }]);
  saveStaticSession(profile);
  return { user: profile, token: STATIC_TOKEN };
}

export async function staticAuthSignin(input: {
  email: string;
  password: string;
}): Promise<{ user: StaticUserProfile; token: string }> {
  const email = input.email.trim().toLowerCase();
  const users = readStoredUsers();
  const found = users.find(u => u.email === email);
  if (!found) {
    throw new Error(
      'Static edge hosting: click "Sign up here" to create your Admin or Employee account for this browser.'
    );
  }
  const candidateHash = await digestPassword(input.password, found.saltHex);
  if (candidateHash !== found.hashHex) {
    throw new Error('Invalid email or password.');
  }
  const profile: StaticUserProfile = {
    id: found.id,
    name: found.name,
    email: found.email,
    department: found.department,
    role: found.role
  };
  saveStaticSession(profile);
  return { user: profile, token: STATIC_TOKEN };
}
