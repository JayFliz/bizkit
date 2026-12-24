/** The only place environment variables are read. See .env.example. */
export const config = {
  loopbackApiUrl: process.env.LOOPBACK_API_URL || "http://127.0.0.1:3001",
  sessionSecret:
    process.env.SESSION_SECRET ||
    "complex_password_at_least_32_characters_long_for_dev",
  cookieSecure: process.env.COOKIE_SECURE === "true",
  resendApiKey: process.env.RESEND_API_KEY,
  resendFrom: process.env.RESEND_FROM ?? "Bizkit <noreply@bizkit.app>",
};
