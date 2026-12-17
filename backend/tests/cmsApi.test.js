process.env.NODE_ENV = 'test';
const assert = require('assert');
const crypto = require('crypto');
const http = require('http');
const app = require('../src/server');
const { sanitizeSafeUrl } = require('../src/services/cms/cmsService');

function signAdminToken() {
  const secret = process.env.JWT_SECRET || 'ricoz_sop_interactive_tutor_secure_secret_2026';
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({
      id: 'usr_test_admin',
      name: 'Shashank J',
      email: 'shashank.j8426@gmail.com',
      role: 'org_admin',
      department: 'Technology',
      exp: Date.now() + 60_000
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function requestJson(port, method, path, bodyObj, headers = {}) {
  return new Promise((resolve, reject) => {
    const body = bodyObj ? JSON.stringify(bodyObj) : '';
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
          ...headers
        }
      },
      res => {
        let data = '';
        res.on('data', c => (data += c));
        res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
      }
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function run() {
  assert.strictEqual(sanitizeSafeUrl('javascript:alert(1)'), '');
  assert.strictEqual(sanitizeSafeUrl('https://youtube.com/watch?v=abc123'), 'https://youtube.com/watch?v=abc123');
  assert.strictEqual(sanitizeSafeUrl('/services'), '/services');

  const server = app.listen(5102);
  try {
    // 1. Public GET /api/cms
    const initial = await requestJson(5102, 'GET', '/api/cms');
    assert.strictEqual(initial.status, 200);
    assert.strictEqual(initial.body.cms.siteSettings.brandName, 'VeriSOP');

    // 2. Unauthenticated admin mutation blocked (403)
    const unauth = await requestJson(5102, 'POST', '/api/cms', {
      action: 'update_settings',
      data: { brandName: 'HackedName' }
    });
    assert.strictEqual(unauth.status, 403);

    // 3. Public contact enquiry allowed and HTML stripped
    const contact = await requestJson(5102, 'POST', '/api/cms', {
      action: 'submit_contact',
      data: {
        name: 'Rahul <script>alert(1)</script>',
        email: 'rahul@company.com',
        company: 'Acme Ops',
        subject: 'Enterprise Demo',
        message: 'Interested in the Growth Pack for 35 seats.'
      }
    });
    assert.strictEqual(contact.status, 200);
    assert.ok(contact.body.cms.enquiries[0].name.includes('Rahul'));
    assert.ok(!contact.body.cms.enquiries[0].name.includes('<script>'));
    const enquiryId = contact.body.cms.enquiries[0].id;

    // 4. Authenticated org_admin can update submission status and upsert/delete blog items
    const token = signAdminToken();
    const statusUpdate = await requestJson(
      5102,
      'POST',
      '/api/cms',
      { action: 'update_submission_status', target: 'enquiries', id: enquiryId, status: 'reviewed' },
      { Authorization: `Bearer ${token}` }
    );
    assert.strictEqual(statusUpdate.status, 200);
    assert.strictEqual(statusUpdate.body.cms.enquiries[0].status, 'reviewed');

    const statusDel = await requestJson(
      5102,
      'POST',
      '/api/cms',
      { action: 'delete_submission', target: 'enquiries', id: enquiryId },
      { Authorization: `Bearer ${token}` }
    );
    assert.strictEqual(statusDel.status, 200);
    assert.strictEqual(statusDel.body.cms.enquiries.some(e => e.id === enquiryId), false);

    const upsert = await requestJson(
      5102,
      'POST',
      '/api/cms',
      {
        action: 'upsert_item',
        collection: 'blogs',
        item: {
          id: 'blog_test_1',
          title: 'Security Verified Post',
          category: 'SecOps',
          excerpt: 'Zero leaks',
          content: 'Detailed body',
          coverImageUrl: 'javascript:alert(1)',
          isAnnouncement: true
        }
      },
      { Authorization: `Bearer ${token}` }
    );
    assert.strictEqual(upsert.status, 200);
    const createdBlog = upsert.body.cms.blogs.find(b => b.id === 'blog_test_1');
    assert.ok(createdBlog);
    assert.strictEqual(createdBlog.coverImageUrl, '');
    assert.strictEqual(createdBlog.isAnnouncement, true);

    const del = await requestJson(
      5102,
      'POST',
      '/api/cms',
      { action: 'delete_item', collection: 'blogs', id: 'blog_test_1' },
      { Authorization: `Bearer ${token}` }
    );
    assert.strictEqual(del.status, 200);
    assert.ok(!del.body.cms.blogs.some(b => b.id === 'blog_test_1'));

    console.log('ALL BACKEND CMS API & SECURITY TESTS PASSED (7/7)');
  } finally {
    server.close();
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
