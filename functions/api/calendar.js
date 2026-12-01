// GET /api/calendar – this week's high-impact economic events (e.g. US jobs report, rate decisions).
// Returns { events: [{ t, currency, title, impact }] }.
import { json, cached, getJSON } from "./_shared.js";

const SOURCE = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";

export async function onRequestGet(context) {
  return cached(context, "calendar/thisweek", 3600, async () => {
    try {
      const rows = await getJSON(SOURCE);
      const events = rows
        .filter((r) => r.impact === "High")
        .map((r) => ({ t: Date.parse(r.date), currency: r.country, title: r.title, impact: r.impact }))
        .filter((e) => Number.isFinite(e.t));
      return json({ events, source: "Forex Factory" }, 200, 3600);
    } catch (err) {
      return json({ events: [], error: String(err.message || err) }, 502);
    }
  });
}
