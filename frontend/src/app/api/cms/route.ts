export const dynamic = 'force-static';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { checkRateLimit, redactSecrets } from '@/lib/securityGuard';
import {
  CmsMutationSchema,
  getServerCmsState,
  mutateServerCmsState
} from '@/lib/cmsStore';

function getClientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
}

function isAdminAuthorized(request: Request): { ok: boolean; error?: string } {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  const session = token ? verifyToken(token) : null;
  if (!session) {
    return { ok: false, error: 'Authentication required for CMS mutations.' };
  }
  if (session.role !== 'org_admin' && session.role !== 'department_lead') {
    return { ok: false, error: 'Insufficient RBAC privileges to modify CMS content.' };
  }
  return { ok: true };
}

export async function GET() {
  return NextResponse.json({
    success: true,
    cms: redactSecrets(getServerCmsState())
  });
}

export async function POST(request: Request) {
  try {
    const rate = checkRateLimit(`cms_${getClientIp(request)}`, 40, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded for CMS requests.' },
        { status: 429 }
      );
    }

    const rawBody: unknown = await request.json();
    const parsed = CmsMutationSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid CMS payload.',
          issues: parsed.error.issues
        },
        { status: 400 }
      );
    }

    const mutation = parsed.data;
    const isPublicForm =
      mutation.action === 'submit_contact' || mutation.action === 'submit_career';

    if (!isPublicForm) {
      const authCheck = isAdminAuthorized(request);
      if (!authCheck.ok) {
        return NextResponse.json(
          { success: false, error: authCheck.error },
          { status: 403 }
        );
      }
    }

    const updated = mutateServerCmsState(mutation);
    return NextResponse.json({
      success: true,
      cms: redactSecrets(updated)
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'CMS update failed';
    return NextResponse.json(
      redactSecrets({ success: false, error: message }),
      { status: 500 }
    );
  }
}
