// Professional experience, newest first. The single source for the Experience
// index, the mega menu, the About Me summaries and the CV mapping; case studies
// in src/content/experience refer to an employer by `key`.
export type Employer = {
  key: string;
  name: string;
  /** Department or team, when it helps place the work. */
  unit?: string;
  role: string;
  /** YYYY-MM */
  start: string;
  /** YYYY-MM */
  end: string;
  location: string;
  /** One plain sentence on what the role covered. */
  scope: string;
  domains: string[];
};

export const employers: Employer[] = [
  {
    key: "renault",
    name: "Renault Group",
    role: "R&D AI Engineer",
    start: "2025-09",
    end: "2026-09",
    location: "Guyancourt, France",
    scope: "I built and evaluated adaptive speech, image-to-text and AI model-serving prototypes.",
    domains: ["Speech AI", "LLM inference", "Multimodal assistants"],
  },
  {
    key: "ibisc",
    name: "IBISC Laboratory",
    role: "Deep Learning Research Intern",
    start: "2025-05",
    end: "2025-09",
    location: "Évry, France",
    scope: "I tested ways to reduce the search for training settings and applied them to models with multiple objectives.",
    domains: ["Optimisation", "Multi-objective learning", "Deep learning"],
  },
  {
    key: "ensiie",
    name: "ENSIIE",
    role: "Data Science Research Intern",
    start: "2024-06",
    end: "2024-08",
    location: "Évry, France",
    scope: "I prepared data from an ageing survey and used it to study how frailty changes over time.",
    domains: ["Data engineering", "Health data analysis"],
  },
  {
    key: "paris-partners",
    name: "Paris Partners Softwares",
    role: "Full Stack Web Application Developer",
    start: "2023-05",
    end: "2023-07",
    location: "Courbevoie, France",
    scope: "I built a web interface for managing projects, members and access permissions.",
    domains: ["Web development", "Databases"],
  },
];
