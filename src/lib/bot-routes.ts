/**
 * Form endpoints that Vercel BotID guards. The browser list (instrumentation-client.ts) and the
 * server check (`blockBots` in bot-check.ts) must name the same POST routes, or real visitors
 * get blocked: a request to a route missing here carries no BotID headers.
 */
export const BOT_PROTECTED_ROUTES = [
  { path: "/api/renders/upload", method: "POST" },
  { path: "/api/renders/order", method: "POST" },
  { path: "/api/contact", method: "POST" },
  { path: "/api/inquiry", method: "POST" },
  { path: "/api/start", method: "POST" },
] as const
