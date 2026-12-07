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
    unit: "Upstream Innovation & Emerging Technologies",
    role: "R&D AI Engineer",
    start: "2025-09",
    end: "2026-09",
    location: "Guyancourt, France",
    scope: "Apprenticeship in an applied research team, building and evaluating speech, multimodal and LLM-serving prototypes for in-vehicle assistants and internal AI tools.",
    domains: ["Speech AI", "LLM inference", "Multimodal assistants"],
  },
  {
    key: "ibisc",
    name: "IBISC Laboratory",
    role: "Deep Learning Research Intern",
    start: "2025-05",
    end: "2025-09",
    location: "Évry, France",
    scope: "Research internship on learned optimisers and their use in multi-objective deep learning.",
    domains: ["Optimisation", "Multi-objective learning", "Deep learning"],
  },
  {
    key: "ensiie",
    name: "ENSIIE",
    role: "Data Science Research Intern",
    start: "2024-06",
    end: "2024-08",
    location: "Évry, France",
    scope: "Research internship turning a longitudinal ageing survey into analysis-ready data and using it to study frailty.",
    domains: ["Data engineering", "Health data analysis"],
  },
  {
    key: "paris-partners",
    name: "Paris Partners Softwares",
    role: "Full Stack Web Application Developer",
    start: "2023-05",
    end: "2023-07",
    location: "Courbevoie, France",
    scope: "Internship building an internal project-management web application.",
    domains: ["Web development", "Databases"],
  },
];
