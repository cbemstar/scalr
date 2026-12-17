import { initBotId } from "botid/client/core"

import "@/lib/posthog-init"
import { BOT_PROTECTED_ROUTES } from "@/lib/bot-routes"

// Invisible bot check on the forms; the server side is `blockBots` in src/lib/bot-check.ts.
initBotId({ protect: BOT_PROTECTED_ROUTES.map((r) => ({ ...r })) })
