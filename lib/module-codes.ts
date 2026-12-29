export type ModuleCode =
  | "IQ" | "EQ" | "SQ" | "CQ" | "DMA"
  | "PSY" | "PA" | "BA" | "CA" | "DPT"
  | "MR" | "SM" | "DSC" | "CSE" | "FA"
  | "RI" | "LP" | "EM" | "AM" | "CLO"
  | "MI" | "SS" | "AC" | "MD" | "CE" | "EC" | "AU" | "RF";

export const MODULES: { n: number; name: string; code: ModuleCode; slug: string; questionCount: number }[] = [
  { n: 1,  name: "Are You Actually Intelligent?", code: "IQ",  slug: "logical-reasoning", questionCount: 50 },
  { n: 2,  name: "Are You Emotionally Intelligent or Just Sensitive?", code: "EQ",  slug: "emotional-intelligence", questionCount: 40 },
  { n: 3,  name: "Can You Read People Better Than They Read You?", code: "SQ",  slug: "verbal-insight", questionCount: 30 },
  { n: 4,  name: "Is Your Mind Wired Differently?", code: "CQ",  slug: "pattern-spatial", questionCount: 30 },
  { n: 5,  name: "Do You Make Smart Decisions or Costly Mistakes?", code: "DMA", slug: "decision-making", questionCount: 40 },
  { n: 6,  name: "What Is Really Going On Inside Your Head?", code: "PSY", slug: "numerical-reasoning", questionCount: 60 },
  { n: 7,  name: "Who Are You When Nobody Is Watching?", code: "PA",  slug: "big-five", questionCount: 50 },
  { n: 8,  name: "Are Your Actions Exposing Who You Really Are?", code: "BA",  slug: "communication-style", questionCount: 40 },
  { n: 9,  name: "Are You Built to Grow or Destined to Stay Average?", code: "CA",  slug: "growth-mindset", questionCount: 40 },
  { n: 10, name: "Is There a Dark Side to Your Personality?", code: "DPT", slug: "conflict-style", questionCount: 30 },
  { n: 11, name: "How Mentally Unbreakable Are You?", code: "MR",  slug: "resilience", questionCount: 30 },
  { n: 12, name: "Do You Break Under Pressure?", code: "SM",  slug: "stress-response", questionCount: 20 },
  { n: 13, name: "Are You the Master of Your Mind or Its Slave?", code: "DSC", slug: "habits-discipline", questionCount: 30 },
  { n: 14, name: "Do You Know Your Own Worth?", code: "CSE", slug: "self-worth", questionCount: 30 },
  { n: 15, name: "Can You Control Your Attention in a Distracted World?", code: "FA",  slug: "focus-attention", questionCount: 20 },
  { n: 16, name: "Why Do Your Relationships Turn Out the Way They Do?", code: "RI",  slug: "attachment-style", questionCount: 40 },
  { n: 17, name: "Were You Born to Lead or Follow?", code: "LP",  slug: "social-energy", questionCount: 40 },
  { n: 18, name: "Do You Have a Billionaire's Mindset?", code: "EM",  slug: "creative-style", questionCount: 40 },
  { n: 19, name: "Are You Hungry Enough to Succeed?", code: "AM",  slug: "grit", questionCount: 30 },
  { n: 20, name: "Are You Living the Life You Were Built For?", code: "CLO", slug: "values-compass", questionCount: 30 },
  { n: 21, name: "Are You a Good Person or Just Good at Looking Like One?", code: "MI", slug: "moral-intelligence", questionCount: 40 },
  { n: 22, name: "Do You Want to Be Successful or Just Look Successful?", code: "SS", slug: "success-status", questionCount: 40 },
  { n: 23, name: "Are You Full of Excuses or Actually Taking Responsibility?", code: "AC", slug: "accountability", questionCount: 40 },
  { n: 24, name: "Are You Man Enough to Define Manhood for Yourself?", code: "MD", slug: "manhood-definition", questionCount: 40 },
  { n: 25, name: "Can You Genuinely Be Happy When Someone Else Wins?", code: "CE", slug: "competitive-envy", questionCount: 40 },
  { n: 26, name: "Would You Betray Your Principles If Nobody Found Out?", code: "EC", slug: "ethical-consistency", questionCount: 40 },
  { n: 27, name: "How Much of Your Life Is Just an Act?", code: "AU", slug: "authenticity", questionCount: 40 },
  { n: 28, name: "Are You Playing Safe Because You're Wise or Because You're Afraid?", code: "RF", slug: "risk-fear", questionCount: 40 },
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
  return MODULE_BY_CODE[up] ? (up as ModuleCode) : undefined;
}

export function slugFromParam(param: string): string | undefined {
  return SLUG_BY_CODE[param.toUpperCase()] ?? (CODE_BY_SLUG[param] ? param : undefined);
}
