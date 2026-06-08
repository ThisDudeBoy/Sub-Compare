import type { ExportPayload, Settings, Subscription } from "@/types";

export const exportToJson = (
  subs: Subscription[],
  settings: Settings
): string => {
  const payload: ExportPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    subscriptions: subs,
  };
  return JSON.stringify(payload, null, 2);
};

export const downloadJson = (
  subs: Subscription[],
  settings: Settings,
  filename = "subscription-compare-export.json"
) => {
  const blob = new Blob([exportToJson(subs, settings)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const parseImport = (
  text: string
): { subscriptions: Subscription[]; settings?: Settings } => {
  const data = JSON.parse(text);

  // Backwards-compat: accept either an ExportPayload or a raw subscription
  // array exported by hand.
  if (Array.isArray(data)) {
    return { subscriptions: data as Subscription[] };
  }
  if (data && typeof data === "object" && Array.isArray(data.subscriptions)) {
    return {
      subscriptions: data.subscriptions as Subscription[],
      settings: data.settings as Settings | undefined,
    };
  }
  throw new Error("Invalid import file");
};
