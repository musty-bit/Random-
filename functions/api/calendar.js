// GET /api/calendar – this week's high-impact economic events.
// Returns { events: [{ t, currency, title, impact }] }.
import { json } from "../_lib/http.js";
import { getCalendar } from "../_lib/calendar.js";

export async function onRequestGet(context) {
  try {
    return json(await getCalendar(context), 200, 3600);
  } catch (err) {
    return json({ events: [], error: String(err.message || err) }, 502);
  }
}
