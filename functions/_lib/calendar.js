// This week's high-impact economic events (Forex Factory public feed), cached for an hour.
import { cachedJSON, getJSON } from "./http.js";

const SOURCE = "https://nfs.faireconomy.media/ff_calendar_thisweek.json";

export function getCalendar(context) {
  return cachedJSON(context, "calendar/thisweek", 3600, async () => {
    const rows = await getJSON(SOURCE);
    const events = rows
      .filter((r) => r.impact === "High")
      .map((r) => ({ t: Date.parse(r.date), currency: r.country, title: r.title, impact: r.impact }))
      .filter((e) => Number.isFinite(e.t));
    return { events, source: "Forex Factory" };
  });
}
