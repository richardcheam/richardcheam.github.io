// Helpers for the Experience section. Kept free of astro:content so node --test can load them.
import { employers, type Employer } from "../data/experience.ts";

export const experienceUrl = (slug: string) => `/experience/${slug}/`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const month = (ym: string) => {
  const [y, m] = ym.split("-");
  return `${MONTHS[Number(m) - 1]} ${y}`;
};
export const dateRange = (e: Pick<Employer, "start" | "end">) => `${month(e.start)} – ${month(e.end)}`;

export const employerByKey = (key: string) => {
  const e = employers.find((x) => x.key === key);
  if (!e) throw new Error(`Unknown employer "${key}"`);
  return e;
};

type Study = { id: string; data: { employer: string; order: number } };

/** Every employer, newest first, each with its case studies in `order`; employers without any keep an empty list. */
export function groupByEmployer<T extends Study>(entries: T[]) {
  return employers.map((employer) => ({
    employer,
    studies: entries.filter((s) => s.data.employer === employer.key).sort((a, b) => a.data.order - b.data.order),
  }));
}

export type CvRow = {
  employer: string;
  role: string;
  dates: string;
  title: string;
  contribution: string;
  skills: string[];
  short: string;
  url: string;
  evidence: string[];
};

type MappedStudy = {
  id: string;
  data: { employer: string; order: number; title: string; contribution: string; cv: { skills: string[]; short: string; evidence: string[] } };
};

/** Public mapping from each case study to its URL, for the CV project: newest employer first, then by order. URLs are absolute. */
export function cvMapping(entries: MappedStudy[], siteUrl: string): CvRow[] {
  return groupByEmployer(entries).flatMap((g) => g.studies).map(({ id, data }) => {
    const e = employerByKey(data.employer);
    return {
      employer: e.name,
      role: e.role,
      dates: dateRange(e),
      title: data.title,
      contribution: data.contribution,
      skills: data.cv.skills,
      short: data.cv.short,
      url: new URL(experienceUrl(id), siteUrl).href,
      evidence: data.cv.evidence,
    };
  });
}
