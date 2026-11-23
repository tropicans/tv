import { Router, Request, Response, NextFunction } from "express";
import crypto from "crypto";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "setneg-corporate-tv-secret-key-123456";

export function signToken(payload: any): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${header}.${data}`)
    .digest("base64url");
  return `${header}.${data}.${signature}`;
}

export function verifyToken(token: string): any {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, data, signature] = parts;
    if (!header || !data || !signature) return null;
    const expectedSignature = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(`${header}.${data}`)
      .digest("base64url");
    if (signature !== expectedSignature) return null;
    
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (payload.exp && Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch (e) {
    return null;
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ status: "error", message: "Unauthorized: Missing token" });
    return;
  }
  const token = authHeader.split(" ")[1];
  if (!token) {
    res.status(401).json({ status: "error", message: "Unauthorized: Missing token payload" });
    return;
  }
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ status: "error", message: "Unauthorized: Invalid or expired token" });
    return;
  }
  (req as any).user = payload;
  next();
}

// 0. Public Auth Config
router.get("/config", (req: Request, res: Response) => {
  res.json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || null
  });
});

// 1. Passwordless Admin Email Login
router.post("/login", async (req: Request, res: Response) => {
  const { email } = req.body;
  
  const adminEmails = (process.env.ADMIN_GOOGLE_EMAIL || "admin@example.com")
    .split(",")
    .map(e => e.toLowerCase().trim())
    .filter(Boolean);
  
  if (!email) {
    res.status(400).json({ status: "error", message: "Email wajib diisi" });
    return;
  }

  const cleanEmail = email.toLowerCase().trim();
  if (adminEmails.includes(cleanEmail)) {
    const token = signToken({
      email: cleanEmail,
      exp: Date.now() + 24 * 60 * 60 * 1000 // 24 Hours
    });
    res.json({ status: "success", token });
  } else {
    res.status(401).json({ status: "error", message: "Email tidak terdaftar sebagai Admin" });
  }
});

export function decodeJwtPayload(token: string): any {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || !parts[1]) return null;
    const jsonStr = Buffer.from(parts[1], "base64url").toString("utf8");
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

// 2. Google OAuth ID Token Verification Login
router.post("/google-login", async (req: Request, res: Response) => {
  const { idToken } = req.body;
  const adminEmails = (process.env.ADMIN_GOOGLE_EMAIL || "admin@example.com")
    .split(",")
    .map(e => e.toLowerCase().trim())
    .filter(Boolean);

  if (!idToken) {
    res.status(400).json({ status: "error", message: "ID Token Google wajib disertakan" });
    return;
  }

  try {
    let googlePayload: any = null;
    let networkError: any = null;

    try {
      const response = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (!response.ok) {
        res.status(401).json({ status: "error", message: "Token Google tidak valid" });
        return;
      }
      googlePayload = await response.json();
    } catch (err: any) {
      networkError = err;
      console.warn("[Auth] Google tokeninfo network fetch failed, attempting fallback payload decode:", err.message);
    }

    // Fallback mode when Google tokeninfo API is unreachable
    if (networkError) {
      const payload = decodeJwtPayload(idToken);

      if (!payload || typeof payload !== "object") {
        res.status(502).json({
          status: "error",
          message: "Layanan verifikasi Google tidak dapat dijangkau dan payload token tidak valid",
          detail: networkError.message || String(networkError),
        });
        return;
      }

      // Verify claims
      const validIssuers = ["accounts.google.com", "https://accounts.google.com"];
      if (!payload.iss || !validIssuers.includes(payload.iss)) {
        res.status(401).json({ status: "error", message: "Token Google tidak valid: Issuer tidak cocok" });
        return;
      }

      const expectedAud = process.env.GOOGLE_CLIENT_ID?.trim();
      if (expectedAud && expectedAud !== "undefined") {
        const audMatches = Array.isArray(payload.aud)
          ? payload.aud.includes(expectedAud)
          : payload.aud === expectedAud;
        if (!audMatches) {
          res.status(401).json({ status: "error", message: "Token Google tidak valid: Client ID tidak cocok" });
          return;
        }
      }

      const expMs = typeof payload.exp === "number" ? payload.exp * 1000 : Number(payload.exp) * 1000;
      if (!expMs || isNaN(expMs) || expMs <= Date.now()) {
        res.status(401).json({ status: "error", message: "Token Google telah kadaluarsa" });
        return;
      }

      const isEmailVerified = payload.email_verified === true || payload.email_verified === "true";
      if (!isEmailVerified) {
        res.status(401).json({ status: "error", message: "Email Google belum terverifikasi" });
        return;
      }

      const googleEmail = (payload.email || "").toLowerCase().trim();
      if (!googleEmail) {
        res.status(401).json({ status: "error", message: "Email tidak ditemukan dalam token Google" });
        return;
      }

      if (!adminEmails.includes(googleEmail)) {
        res.status(401).json({ status: "error", message: `Email ${googleEmail} tidak terdaftar sebagai Admin` });
        return;
      }

      const token = signToken({
        email: googleEmail,
        exp: Date.now() + 24 * 60 * 60 * 1000 // 24 Hours
      });
      res.json({ status: "success", token, email: googleEmail });
      return;
    }

    // Normal mode (Google tokeninfo fetch succeeded)
    const googleEmail = (googlePayload.email || "").toLowerCase().trim();
    const isEmailVerified = googlePayload.email_verified === "true" || googlePayload.email_verified === true;

    if (!isEmailVerified) {
      res.status(401).json({ status: "error", message: "Email Google belum terverifikasi" });
      return;
    }

    const expectedAud = process.env.GOOGLE_CLIENT_ID?.trim();
    if (expectedAud && expectedAud !== "undefined") {
      const audMatches = Array.isArray(googlePayload.aud)
        ? googlePayload.aud.includes(expectedAud)
        : googlePayload.aud === expectedAud;
      if (!audMatches) {
        res.status(401).json({ status: "error", message: "Token Google tidak valid: Client ID tidak cocok" });
        return;
      }
    }

    if (adminEmails.includes(googleEmail)) {
      const token = signToken({
        email: googleEmail,
        exp: Date.now() + 24 * 60 * 60 * 1000 // 24 Hours
      });
      res.json({ status: "success", token, email: googleEmail });
    } else {
      res.status(401).json({ status: "error", message: `Email ${googleEmail} tidak terdaftar sebagai Admin` });
    }
  } catch (error: any) {
    console.error("[Auth] Unexpected error during Google login:", error);
    res.status(500).json({ status: "error", message: "Internal server error", detail: error.message });
  }
});

// 3. Get Current User Status
router.get("/me", async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ status: "error", message: "Unauthorized" });
    return;
  }
  const token = authHeader.split(" ")[1];
  if (!token) {
    res.status(401).json({ status: "error", message: "Unauthorized" });
    return;
  }
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ status: "error", message: "Session expired" });
    return;
  }

  res.json({
    status: "success",
    email: payload.email,
    googleClientId: process.env.GOOGLE_CLIENT_ID || null
  });
});

export default router;
