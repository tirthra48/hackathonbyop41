import { Anthropic } from "@anthropic-ai/sdk";
import type { Plan } from "../lib/ai.ts";
import type { Destination, Hotel, Tag } from "../lib/data.ts";

const FREE = "Free time to explore";
// Server-side only: reads ANTHROPIC_API_KEY. Without it the plan keeps its "Free time" slots.
const client = process.env.ANTHROPIC_API_KEY ? new Anthropic({ timeout: 60_000, maxRetries: 1 }) : null;
export const suggestionsEnabled = !!client;

const SCHEMA = {
  type: "object",
  properties: {
    suggestions: {
      type: "array",
      items: {
        type: "object",
        properties: { day: { type: "integer" }, time: { type: "string" }, title: { type: "string" } },
        required: ["day", "time", "title"],
        additionalProperties: false,
      },
    },
  },
  required: ["suggestions"],
  additionalProperties: false,
};

// Replaces every "Free time to explore" slot with a specific, free thing to do, using Claude.
// Costs stay ₹0, so the budget fit and the totals are unchanged.
export async function fillFreeTime(plan: Plan, dest: Destination, hotel: Hotel, prefs: Tag[]): Promise<Plan> {
  const gaps = plan.days.flatMap((d) => d.slots.filter((s) => s.title === FREE).map((s) => ({ day: d.n, time: s.time })));
  if (!client || !gaps.length) return plan;

  const schedule = plan.days.map((d) => `Day ${d.n}: ${d.slots.map((s) => `${s.time}: ${s.title}`).join("; ")}`).join("\n");
  try {
    const res = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system:
        "You are a local travel guide filling gaps in a trip itinerary. For each open slot, suggest one specific, real thing to do that is free " +
        "(a walk, viewpoint, temple or market to browse, park, ghat, beach, village lane). Fit the time of day, stay reasonably close to the hotel " +
        "area or that day's other plans, and don't repeat anything already on the schedule. Only name places you are confident exist. " +
        "Titles are short and concrete, at most 70 characters, with no prices.",
      messages: [{
        role: "user",
        content:
          `Destination: ${dest.name}${dest.country ? `, ${dest.country}` : ""}\nHotel area: ${hotel.area}\nInterests: ${prefs.join(", ") || "none given"}\n\n` +
          `Current schedule:\n${schedule}\n\nOpen slots to fill (one suggestion each):\n${gaps.map((g) => `Day ${g.day}, ${g.time}`).join("\n")}`,
      }],
    });
    if (res.stop_reason !== "end_turn") { console.error(`Suggestions skipped: stop_reason ${res.stop_reason}`); return plan; }
    const text = res.content.find((b) => b.type === "text")?.text ?? "";
    const out = (JSON.parse(text) as { suggestions: { day: number; time: string; title: string }[] }).suggestions;

    const days = plan.days.map((d) => {
      const slots = d.slots.map((s) => {
        if (s.title !== FREE) return s;
        const hit = out.find((x) => x.day === d.n && x.time.toLowerCase() === s.time.toLowerCase());
        const title = hit?.title.trim().slice(0, 80);
        return title ? { ...s, title, suggested: true } : s;
      });
      const main = slots.find((x) => !/^(Arrive|Check out)/.test(x.title));
      return { ...d, slots, theme: d.theme === FREE ? main?.title ?? d.theme : d.theme };
    });
    return { ...plan, days };
  } catch (e) {
    // Never block the itinerary on suggestions; log the reason only.
    console.error("Suggestions skipped:", e instanceof Anthropic.APIError ? `API ${e.status}` : (e as Error).message);
    return plan;
  }
}
