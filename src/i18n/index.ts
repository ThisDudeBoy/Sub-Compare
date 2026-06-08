import type { Language } from "@/types";
import { fr, type TranslationKey } from "./fr";
import { en } from "./en";

export const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  fr,
  en,
};

export const interpolate = (
  template: string,
  vars?: Record<string, string | number>
): string => {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, k) =>
    Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : `{${k}}`
  );
};

export const createTranslator =
  (lang: Language) =>
  (key: string, vars?: Record<string, string | number>): string => {
    const dict = dictionaries[lang] ?? fr;
    const value = (dict as Record<string, string>)[key];
    if (!value) return key;
    return interpolate(value, vars);
  };

export type { TranslationKey };
