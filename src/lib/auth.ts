import { getIronSession, SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "@/constants/session";
import { config } from "@/lib/config";

export type SessionData = {
  userId: number;
  email: string;
  name: string;
  role: "admin" | "staff";
  isLoggedIn: boolean;
};

const sessionOptions: SessionOptions = {
  password: config.sessionSecret,
  cookieName: SESSION_COOKIE_NAME,
  cookieOptions: {
    secure: config.cookieSecure,
    httpOnly: true,
    sameSite: "lax" as const,
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function requireAuth() {
  const session = await getSession();
  if (!session.isLoggedIn) {
    throw new Error("Unauthorized");
  }
  return session;
}
