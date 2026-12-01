// Tiny Cloudflare Worker whose only job is to ask the SignalPilot site to check for
// new signals every 5 minutes (Pages sites can't run on a timer by themselves).
//
// Settings on this worker:  SITE_URL (variable, e.g. https://signalpilot.pages.dev)
//                           CRON_SECRET (secret, same value as on the Pages project)
// Trigger: cron "*/5 * * * *"
export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run(env));
  },
  // Visiting the worker's URL only shows that it's alive. To run a check by hand, open
  // https://YOUR-SITE/api/alerts/run?key=YOUR_CRON_SECRET instead.
  async fetch() {
    return new Response("SignalPilot alert timer is running (every 5 minutes).", { headers: { "content-type": "text/plain" } });
  },
};

function run(env) {
  return fetch(`${String(env.SITE_URL).replace(/\/$/, "")}/api/alerts/run`, {
    method: "POST",
    headers: { authorization: `Bearer ${env.CRON_SECRET}` },
  });
}
