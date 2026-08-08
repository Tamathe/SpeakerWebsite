import type { Metric } from "web-vitals";
import type { ProjectId } from "./types";

export type AnalyticsEvent =
  | {
      readonly name: "nav_click";
      readonly destination: string;
      readonly location: "header" | "footer";
    }
  | {
      readonly name: "hero_cta_click";
      readonly destination: "field" | "speaking" | "contact";
    }
  | { readonly name: "field_project_select"; readonly projectId: ProjectId }
  | {
      readonly name: "project_open";
      readonly projectId: ProjectId;
      readonly source: "field" | "card" | "related";
    }
  | {
      readonly name: "story_open";
      readonly storyId: string;
      readonly source: "home" | "project" | "direct";
    }
  | {
      readonly name: "story_progress";
      readonly storyId: string;
      readonly milestone: 25 | 50 | 75 | 100;
    }
  | { readonly name: "transcript_toggle"; readonly storyId: string; readonly open: boolean }
  | { readonly name: "talk_link_click"; readonly talkId: string }
  | {
      readonly name: "note_open";
      readonly noteId: string;
      readonly source: "home" | "index" | "related";
    }
  | { readonly name: "organizer_resource_download"; readonly resourceId: string }
  | {
      readonly name: "contact_click";
      readonly context: "header" | "home" | "project" | "speaking";
    }
  | {
      readonly name: "web_vital";
      readonly metric: "CLS" | "INP" | "LCP";
      readonly value: number;
      readonly rating: Metric["rating"];
    };

declare global {
  interface WindowEventMap {
    "site:analytics": CustomEvent<AnalyticsEvent>;
  }
}

function endpoint(): string | null {
  return (
    document.querySelector<HTMLMetaElement>('meta[name="analytics-endpoint"]')?.content ||
    null
  );
}

export function track(event: AnalyticsEvent): void {
  window.dispatchEvent(new CustomEvent("site:analytics", { detail: event }));

  const target = endpoint();
  if (!target) return;

  const payload = JSON.stringify({ ...event, path: window.location.pathname });
  if (navigator.sendBeacon) {
    navigator.sendBeacon(target, new Blob([payload], { type: "application/json" }));
    return;
  }

  void fetch(target, {
    method: "POST",
    body: payload,
    headers: { "content-type": "application/json" },
    keepalive: true,
    credentials: "omit",
  });
}

function reportVital(metric: Metric): void {
  if (metric.name !== "CLS" && metric.name !== "INP" && metric.name !== "LCP") return;
  track({
    name: "web_vital",
    metric: metric.name,
    value: metric.value,
    rating: metric.rating,
  });
}

export async function observeWebVitals(): Promise<void> {
  const { onCLS, onINP, onLCP } = await import("web-vitals");
  onCLS(reportVital);
  onINP(reportVital);
  onLCP(reportVital);
}
