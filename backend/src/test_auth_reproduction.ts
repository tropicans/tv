import test from "node:test";
import assert from "node:assert";
import express from "express";
import http from "http";
import authRoutes from "./routes/auth";

test("Backend Auth Google Login Reproduction Tests", async (t) => {
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address() as any;
  const baseUrl = `http://localhost:${address.port}/api/auth`;

  t.after(() => {
    server.close();
  });

  await t.test("Bug 4 Reproduction: when Google API fetch fails (network down/blocked), it should return proper diagnostic error status (502/503) or detailed info, not generic 500 with opaque message", async () => {
    // Save original fetch
    const originalFetch = global.fetch;

    // Simulate network failure when connecting to oauth2.googleapis.com (as happens on restricted internal server)
    global.fetch = async () => {
      throw new TypeError("fetch failed: ENOTFOUND oauth2.googleapis.com");
    };

    try {
      const res = await originalFetch(`${baseUrl}/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: "sample-token" }),
      });

      const body: any = await res.json();
      
      // We expect the server not to treat upstream network failures as an internal 500 server crash,
      // and it should provide informative diagnosis (502 Bad Gateway)
      assert.notStrictEqual(
        res.status,
        500,
        `Expected not to return 500 Internal Server Error when upstream Google is unreachable, got ${res.status}: ${JSON.stringify(body)}`
      );
      assert.strictEqual(res.status, 502);
      assert.ok(body.detail);
    } finally {
      global.fetch = originalFetch;
    }
  });

  function makeMockGoogleToken(payload: Record<string, any>): string {
    const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
    const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const fakeSig = Buffer.from("mock-signature").toString("base64url");
    return `${header}.${data}.${fakeSig}`;
  }

  await t.test("Fallback decode: accepts valid Google ID token for admin when network fails", async () => {
    const originalFetch = global.fetch;
    global.fetch = async () => {
      throw new TypeError("fetch failed: ENOTFOUND oauth2.googleapis.com");
    };

    try {
      const validToken = makeMockGoogleToken({
        iss: "accounts.google.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
        email_verified: true,
        email: "admin@example.com",
      });

      const res = await originalFetch(`${baseUrl}/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: validToken }),
      });

      assert.strictEqual(res.status, 200);
      const body: any = await res.json();
      assert.strictEqual(body.status, "success");
      assert.ok(body.token);
      assert.strictEqual(body.email, "admin@example.com");
    } finally {
      global.fetch = originalFetch;
    }
  });

  await t.test("Fallback decode: rejects expired token", async () => {
    const originalFetch = global.fetch;
    global.fetch = async () => {
      throw new TypeError("fetch failed: ENOTFOUND oauth2.googleapis.com");
    };

    try {
      const expiredToken = makeMockGoogleToken({
        iss: "https://accounts.google.com",
        exp: Math.floor(Date.now() / 1000) - 3600,
        email_verified: true,
        email: "admin@example.com",
      });

      const res = await originalFetch(`${baseUrl}/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: expiredToken }),
      });

      assert.strictEqual(res.status, 401);
      const body: any = await res.json();
      assert.match(body.message, /kadaluarsa/i);
    } finally {
      global.fetch = originalFetch;
    }
  });

  await t.test("Fallback decode: rejects non-Google issuer", async () => {
    const originalFetch = global.fetch;
    global.fetch = async () => {
      throw new TypeError("fetch failed: ENOTFOUND oauth2.googleapis.com");
    };

    try {
      const invalidIssuerToken = makeMockGoogleToken({
        iss: "https://auth.badactor.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
        email_verified: true,
        email: "admin@example.com",
      });

      const res = await originalFetch(`${baseUrl}/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: invalidIssuerToken }),
      });

      assert.strictEqual(res.status, 401);
      const body: any = await res.json();
      assert.match(body.message, /tidak valid/i);
    } finally {
      global.fetch = originalFetch;
    }
  });

  await t.test("Fallback decode: rejects unverified email", async () => {
    const originalFetch = global.fetch;
    global.fetch = async () => {
      throw new TypeError("fetch failed: ENOTFOUND oauth2.googleapis.com");
    };

    try {
      const unverifiedToken = makeMockGoogleToken({
        iss: "accounts.google.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
        email_verified: false,
        email: "admin@example.com",
      });

      const res = await originalFetch(`${baseUrl}/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: unverifiedToken }),
      });

      assert.strictEqual(res.status, 401);
      const body: any = await res.json();
      assert.match(body.message, /belum terverifikasi/i);
    } finally {
      global.fetch = originalFetch;
    }
  });

  await t.test("Fallback decode: rejects non-admin email", async () => {
    const originalFetch = global.fetch;
    global.fetch = async () => {
      throw new TypeError("fetch failed: ENOTFOUND oauth2.googleapis.com");
    };

    try {
      const nonAdminToken = makeMockGoogleToken({
        iss: "accounts.google.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
        email_verified: true,
        email: "intruder@example.com",
      });

      const res = await originalFetch(`${baseUrl}/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: nonAdminToken }),
      });

      assert.strictEqual(res.status, 401);
      const body: any = await res.json();
      assert.match(body.message, /tidak terdaftar sebagai Admin/i);
    } finally {
      global.fetch = originalFetch;
    }
  });

  await t.test("Audience validation: rejects mismatched aud when GOOGLE_CLIENT_ID is set", async () => {
    const prevClientId = process.env.GOOGLE_CLIENT_ID;
    process.env.GOOGLE_CLIENT_ID = "expected-client-id.apps.googleusercontent.com";

    const originalFetch = global.fetch;
    global.fetch = async () => {
      throw new TypeError("fetch failed: ENOTFOUND oauth2.googleapis.com");
    };

    try {
      const mismatchedAudToken = makeMockGoogleToken({
        iss: "accounts.google.com",
        aud: "wrong-client-id.apps.googleusercontent.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
        email_verified: true,
        email: "admin@example.com",
      });

      const res = await originalFetch(`${baseUrl}/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: mismatchedAudToken }),
      });

      assert.strictEqual(res.status, 401);
      const body: any = await res.json();
      assert.match(body.message, /tidak valid/i);
    } finally {
      if (prevClientId !== undefined) {
        process.env.GOOGLE_CLIENT_ID = prevClientId;
      } else {
        delete process.env.GOOGLE_CLIENT_ID;
      }
      global.fetch = originalFetch;
    }
  });

  await t.test("Normal mode: returns status, token, and email on success", async () => {
    const originalFetch = global.fetch;
    global.fetch = async (url: any) => {
      return {
        ok: true,
        json: async () => ({
          email: "admin@example.com",
          email_verified: "true",
          aud: "expected-client-id",
        }),
      } as any;
    };

    try {
      const res = await originalFetch(`${baseUrl}/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: "valid-live-token" }),
      });

      assert.strictEqual(res.status, 200);
      const body: any = await res.json();
      assert.strictEqual(body.status, "success");
      assert.ok(body.token);
      assert.strictEqual(body.email, "admin@example.com");
    } finally {
      global.fetch = originalFetch;
    }
  });
});
