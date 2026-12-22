const assert = require('assert');

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

async function postJson(path, body, headers = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function getJson(path, headers = {}) {
  const res = await fetch(`${BASE_URL}${path}`, { headers });
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  console.log(`[AADHAAR TEST] Running integration tests against ${BASE_URL}...`);
  let passed = 0;

  // 1. Invalid Aadhaar (<12 digits)
  {
    const r = await postJson('/api/aadhaar/send-otp', { aadhaarNumber: '12345', consent: true, mode: 'login' });
    assert.strictEqual(r.status, 400);
    assert.strictEqual(r.data.success, false);
    passed++;
    console.log('  PASS 1: Invalid <12 digit Aadhaar rejected (400)');
  }

  // 2. Invalid non-numeric Aadhaar
  {
    const r = await postJson('/api/aadhaar/send-otp', { aadhaarNumber: '1234abcd9012', consent: true, mode: 'login' });
    assert.strictEqual(r.status, 400);
    passed++;
    console.log('  PASS 2: Non-numeric Aadhaar rejected (400)');
  }

  // 3. Missing consent
  {
    const r = await postJson('/api/aadhaar/send-otp', { aadhaarNumber: '123456789012', consent: false, mode: 'login' });
    assert.strictEqual(r.status, 400);
    passed++;
    console.log('  PASS 3: Missing consent checkbox rejected (400)');
  }

  // 4. Send OTP for demo login (123456789012 -> HEMANTH PANUGANTI)
  let loginChallenge;
  {
    const r = await postJson('/api/aadhaar/send-otp', { aadhaarNumber: '123456789012', consent: true, mode: 'login' });
    assert.strictEqual(r.status, 200, JSON.stringify(r.data));
    assert.strictEqual(r.data.maskedAadhaar, 'XXXX-XXXX-9012');
    assert.strictEqual(r.data.expiresInSeconds, 60);
    assert.ok(/^\d{6}$/.test(r.data.demoOtp));
    assert.ok(r.data.disclaimer.includes('not connected to UIDAI'));
    loginChallenge = r.data;
    passed++;
    console.log(`  PASS 4: Send OTP returned masked=${r.data.maskedAadhaar}, demoOtp=${r.data.demoOtp}`);
  }

  // 5. Resend before 60s cooldown blocked
  {
    const r = await postJson('/api/aadhaar/send-otp', {
      resendChallengeId: loginChallenge.challengeId,
      consent: true,
      mode: 'login'
    });
    assert.strictEqual(r.status, 429);
    passed++;
    console.log('  PASS 5: Immediate resend before cooldown blocked (429)');
  }

  // 6. Incorrect OTP decrements attemptsRemaining
  {
    const wrongOtp = loginChallenge.demoOtp === '000000' ? '111111' : '000000';
    const r = await postJson('/api/aadhaar/verify-otp', {
      challengeId: loginChallenge.challengeId,
      otp: wrongOtp
    });
    assert.strictEqual(r.status, 400);
    assert.strictEqual(r.data.code, 'INVALID_OTP');
    assert.strictEqual(r.data.attemptsRemaining, 4);
    passed++;
    console.log('  PASS 6: Incorrect OTP rejected with attemptsRemaining=4');
  }

  // 7. Correct OTP verifies, issues JWT, returns user + masked status
  let jwtToken;
  {
    const r = await postJson('/api/aadhaar/verify-otp', {
      challengeId: loginChallenge.challengeId,
      otp: loginChallenge.demoOtp
    });
    assert.strictEqual(r.status, 200, JSON.stringify(r.data));
    assert.strictEqual(r.data.verified, true);
    assert.ok(r.data.token);
    assert.strictEqual(r.data.profile.name, 'HEMANTH PANUGANTI');
    assert.strictEqual(r.data.verificationStatus.maskedAadhaar, 'XXXX-XXXX-9012');
    jwtToken = r.data.token;
    passed++;
    console.log('  PASS 7: Correct OTP verified and authenticated HEMANTH PANUGANTI');
  }

  // 8. Replay same challengeId rejected (deleted after verification)
  {
    const r = await postJson('/api/aadhaar/verify-otp', {
      challengeId: loginChallenge.challengeId,
      otp: loginChallenge.demoOtp
    });
    assert.strictEqual(r.status, 400);
    assert.strictEqual(r.data.code, 'NOT_FOUND');
    passed++;
    console.log('  PASS 8: OTP replay rejected (challenge deleted after verification)');
  }

  // 9. GET /api/aadhaar/verification-status returns verified status with masked ID only
  {
    const r = await getJson('/api/aadhaar/verification-status', {
      Authorization: `Bearer ${jwtToken}`
    });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.data.verified, true);
    assert.strictEqual(r.data.status, 'verified');
    assert.strictEqual(r.data.maskedAadhaar, 'XXXX-XXXX-9012');
    assert.ok(!JSON.stringify(r.data).includes('123456789012'));
    passed++;
    console.log('  PASS 9: GET /api/aadhaar/verification-status verified & masked only');
  }

  // 10. Expired OTP check (1s TTL -> wait 1.4s -> verify fails with EXPIRED)
  {
    const expAadhaar = '888877776666';
    const regEmail = `aadhaar.exp.${Date.now()}@gmail.com`;
    const sendRes = await postJson('/api/aadhaar/send-otp', {
      aadhaarNumber: expAadhaar,
      consent: true,
      mode: 'register',
      name: 'Expiry Test',
      email: regEmail,
      role: 'investor',
      ttlSeconds: 1
    });
    assert.strictEqual(sendRes.status, 200);
    await new Promise(resolve => setTimeout(resolve, 1400));
    const verRes = await postJson('/api/aadhaar/verify-otp', {
      challengeId: sendRes.data.challengeId,
      otp: sendRes.data.demoOtp
    });
    assert.strictEqual(verRes.status, 400);
    assert.strictEqual(verRes.data.code, 'EXPIRED');
    passed++;
    console.log('  PASS 10: Expired OTP rejected with EXPIRED code');
  }

  // 11. New registration + duplicate registration prevention
  const regAadhaar = String(Math.floor(700000000000 + Math.random() * 199999999999));
  const regEmail = `aadhaar.reg.${Date.now()}@gmail.com`;
  let createdUserId;
  {
    const sendRes = await postJson('/api/aadhaar/send-otp', {
      aadhaarNumber: regAadhaar,
      consent: true,
      mode: 'register',
      name: 'Demo Investor',
      email: regEmail,
      role: 'investor'
    });
    assert.strictEqual(sendRes.status, 200, JSON.stringify(sendRes.data));
    const verRes = await postJson('/api/aadhaar/verify-otp', {
      challengeId: sendRes.data.challengeId,
      otp: sendRes.data.demoOtp
    });
    assert.strictEqual(verRes.status, 200, JSON.stringify(verRes.data));
    assert.strictEqual(verRes.data.user.email, regEmail);
    createdUserId = verRes.data.user.id;
    passed++;
    console.log(`  PASS 11a: New user registered via simulated Aadhaar (${verRes.data.verificationStatus.maskedAadhaar})`);

    const dupRes = await postJson('/api/aadhaar/send-otp', {
      aadhaarNumber: regAadhaar,
      consent: true,
      mode: 'register',
      name: 'Duplicate Attempt',
      email: `dup.${Date.now()}@gmail.com`,
      role: 'investor'
    });
    assert.strictEqual(dupRes.status, 409);
    passed++;
    console.log('  PASS 11b: Duplicate Aadhaar registration blocked (409)');
  }

  // Cleanup temp user in Supabase if configured
  if (createdUserId && process.env.SUPABASE_SECRET_KEY && process.env.SUPABASE_URL) {
    await fetch(`${process.env.SUPABASE_URL.replace(/\/rest\/v1\/?$/, '')}/rest/v1/users?id=eq.${createdUserId}`, {
      method: 'DELETE',
      headers: {
        apikey: process.env.SUPABASE_SECRET_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SECRET_KEY}`
      }
    }).catch(() => {});
  }

  console.log(`\n[AADHAAR TEST] All ${passed}/12 integration checks passed!`);
}

runTests().catch(err => {
  console.error('[AADHAAR TEST] FAILED:', err);
  process.exit(1);
});
