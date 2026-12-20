import { getSessionFromCookieHeader } from "@app/lib/session";

const isServer = typeof window === "undefined";

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const authService = {
  getCurrentUser: async (request?: Request): Promise<UserSession | null> => {
    if (isServer) {
      const g = globalThis as any;
      const reqCtx = typeof g.__getRequestContext__ === "function" ? g.__getRequestContext__() : undefined;
      const req = request || reqCtx?.request || g.__currentRequest__;
      if (!req) return null;
      const cookieHeader = req.headers?.get ? req.headers.get("cookie") || "" : "";
      const secret = reqCtx?.env?.SESSION_SECRET || g.env?.SESSION_SECRET;
      const user = await getSessionFromCookieHeader(cookieHeader, secret);
      if (!user) return null;
      return {
        id: user.id || "admin",
        name: user.name || "Jamal Ibrahim Umar",
        email: user.email,
        role: user.role || "admin",
      };
    }

    try {
      const res = await fetch("/api/auth/me");
      if (!res.ok) return null;
      const data = await res.json();
      return data.user || null;
    } catch {
      return null;
    }
  },

  login: async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Invalid credentials");
    }

    return await res.json();
  },

  logout: async () => {
    await fetch("/api/auth/logout", { method: "POST" });
  },
};
