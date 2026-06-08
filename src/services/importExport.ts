import type { ExportPayload, Settings, Subscription } from "@/types";
import { validateSubscriptions } from "./validation";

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

export interface ParsedImport {
  subscriptions: Subscription[];
  settings?: Settings;
  errors: string[];
}

export const parseImport = (text: string): ParsedImport => {
  const data = JSON.parse(text);

  let raw: unknown;
  let settings: Settings | undefined;

  if (Array.isArray(data)) {
    raw = data;
  } else if (data && typeof data === "object" && Array.isArray(data.subscriptions)) {
    raw = data.subscriptions;
    settings = data.settings as Settings | undefined;
  } else {
    throw new Error("Invalid import file");
  }

  const { valid, errors } = validateSubscriptions(raw);
  return { subscriptions: valid, settings, errors };
};

export const readFileAsText = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Read failed"));
    reader.readAsText(file);
  });
