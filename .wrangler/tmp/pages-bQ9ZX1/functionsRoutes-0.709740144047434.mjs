import { onRequestGet as __api_alerts_run_js_onRequestGet } from "/home/user/Random-/functions/api/alerts/run.js"
import { onRequestPost as __api_alerts_run_js_onRequestPost } from "/home/user/Random-/functions/api/alerts/run.js"
import { onRequestGet as __api_alerts_status_js_onRequestGet } from "/home/user/Random-/functions/api/alerts/status.js"
import { onRequestPost as __api_alerts_subscribe_js_onRequestPost } from "/home/user/Random-/functions/api/alerts/subscribe.js"
import { onRequestPost as __api_alerts_test_js_onRequestPost } from "/home/user/Random-/functions/api/alerts/test.js"
import { onRequestPost as __api_alerts_unsubscribe_js_onRequestPost } from "/home/user/Random-/functions/api/alerts/unsubscribe.js"
import { onRequestGet as __api_telegram_setup_js_onRequestGet } from "/home/user/Random-/functions/api/telegram/setup.js"
import { onRequestPost as __api_telegram_webhook_js_onRequestPost } from "/home/user/Random-/functions/api/telegram/webhook.js"
import { onRequestGet as __api_calendar_js_onRequestGet } from "/home/user/Random-/functions/api/calendar.js"
import { onRequestGet as __api_candles_js_onRequestGet } from "/home/user/Random-/functions/api/candles.js"
import { onRequestGet as __api_health_js_onRequestGet } from "/home/user/Random-/functions/api/health.js"

export const routes = [
    {
      routePath: "/api/alerts/run",
      mountPath: "/api/alerts",
      method: "GET",
      middlewares: [],
      modules: [__api_alerts_run_js_onRequestGet],
    },
  {
      routePath: "/api/alerts/run",
      mountPath: "/api/alerts",
      method: "POST",
      middlewares: [],
      modules: [__api_alerts_run_js_onRequestPost],
    },
  {
      routePath: "/api/alerts/status",
      mountPath: "/api/alerts",
      method: "GET",
      middlewares: [],
      modules: [__api_alerts_status_js_onRequestGet],
    },
  {
      routePath: "/api/alerts/subscribe",
      mountPath: "/api/alerts",
      method: "POST",
      middlewares: [],
      modules: [__api_alerts_subscribe_js_onRequestPost],
    },
  {
      routePath: "/api/alerts/test",
      mountPath: "/api/alerts",
      method: "POST",
      middlewares: [],
      modules: [__api_alerts_test_js_onRequestPost],
    },
  {
      routePath: "/api/alerts/unsubscribe",
      mountPath: "/api/alerts",
      method: "POST",
      middlewares: [],
      modules: [__api_alerts_unsubscribe_js_onRequestPost],
    },
  {
      routePath: "/api/telegram/setup",
      mountPath: "/api/telegram",
      method: "GET",
      middlewares: [],
      modules: [__api_telegram_setup_js_onRequestGet],
    },
  {
      routePath: "/api/telegram/webhook",
      mountPath: "/api/telegram",
      method: "POST",
      middlewares: [],
      modules: [__api_telegram_webhook_js_onRequestPost],
    },
  {
      routePath: "/api/calendar",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_calendar_js_onRequestGet],
    },
  {
      routePath: "/api/candles",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_candles_js_onRequestGet],
    },
  {
      routePath: "/api/health",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_health_js_onRequestGet],
    },
  ]