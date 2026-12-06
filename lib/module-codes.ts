export type ModuleCode =
  | "IQ" | "EQ" | "SQ" | "CQ" | "DMA"
  | "PSY" | "PA" | "BA" | "CA" | "DPT"
  | "MR" | "SM" | "DSC" | "CSE" | "FA"
  | "RI" | "LP" | "EM" | "AM" | "CLO";

export const MODULES: { n: number; name: string; code: ModuleCode; slug: string; questionCount: number }[] = [
  { n: 1,  name: "Intelligence Quotient",     code: "IQ",  slug: "logical-reasoning", questionCount: 50 },
  { n: 2,  name: "Emotional Intelligence",    code: "EQ",  slug: "emotional-intelligence", questionCount: 40 },
  { n: 3,  name: "Social Intelligence",       code: "SQ",  slug: "verbal-insight", questionCount: 30 },
  { n: 4,  name: "Creative Intelligence",     code: "CQ",  slug: "pattern-spatial", questionCount: 30 },
  { n: 5,  name: "Decision-Making Ability",   code: "DMA", slug: "decision-making", questionCount: 40 },
  { n: 6,  name: "Psychological Profile",     code: "PSY", slug: "numerical-reasoning", questionCount: 60 },
  { n: 7,  name: "Personality Assessment",    code: "PA",  slug: "big-five", questionCount: 50 },
  { n: 8,  name: "Behavioural Assessment",     code: "BA",  slug: "communication-style", questionCount: 40 },
  { n: 9,  name: "Character Assessment",      code: "CA",  slug: "growth-mindset", questionCount: 40 },
  { n: 10, name: "Dark Personality Traits",   code: "DPT", slug: "conflict-style", questionCount: 30 },
  { n: 11, name: "Mental Resilience",         code: "MR",  slug: "resilience", questionCount: 30 },
  { n: 12, name: "Stress Management",          code: "SM",  slug: "stress-response", questionCount: 20 },
  { n: 13, name: "Discipline & Self-Control",  code: "DSC", slug: "habits-discipline", questionCount: 30 },
  { n: 14, name: "Confidence & Self-Esteem",   code: "CSE", slug: "self-worth", questionCount: 30 },
  { n: 15, name: "Focus & Attention",          code: "FA",  slug: "focus-attention", questionCount: 20 },
  { n: 16, name: "Relationship Intelligence",  code: "RI",  slug: "attachment-style", questionCount: 40 },
  { n: 17, name: "Leadership Potential",       code: "LP",  slug: "social-energy", questionCount: 40 },
  { n: 18, name: "Entrepreneurial Mindset",    code: "EM",  slug: "creative-style", questionCount: 40 },
  { n: 19, name: "Ambition & Motivation",      code: "AM",  slug: "grit", questionCount: 30 },
  { n: 20, name: "Career & Life Orientation",  code: "CLO", slug: "values-compass", questionCount: 30 },
];

export const CODE_BY_SLUG: Record<string, ModuleCode> = Object.fromEntries(
  MODULES.map((m) => [m.slug, m.code])
) as Record<string, ModuleCode>;

export const MODULE_BY_CODE: Record<string, (typeof MODULES)[number]> = Object.fromEntries(
  MODULES.map((m) => [m.code, m])
);

export const SLUG_BY_CODE: Record<string, string> = Object.fromEntries(
  MODULES.map((m) => [m.code, m.slug])
);

export function moduleCodeForSlug(slug: string): ModuleCode | undefined {
  return CODE_BY_SLUG[slug];
}

export function slugForCode(code: string): string | undefined {
  return SLUG_BY_CODE[code.toUpperCase()];
}

export function codeFromParam(param: string): ModuleCode | undefined {
  const up = param.toUpperCase();
  if (MODULE_BY_CODE[up]) return up as ModuleCode;
  return CODE_BY_SLUG[param];
}

export function slugFromParam(param: string): string | undefined {
  const up = param.toUpperCase();
  if (SLUG_BY_CODE[up]) return SLUG_BY_CODE[up];
  // allow legacy slug
  if (CODE_BY_SLUG[param]) return param;
  return undefined;
}
