export interface Profile {
  name: string;
  role: string;
  bio: string;
  email: string;
  github: string;
  linkedin: string;
  profileImage: string;
  aboutParagraphs: string[];
  goals?: string;
  interests: string[];
}

export interface Education {
  degree: string;
  school: string;
  period: string;
  gpa: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  points: string[];
  tags: string[];
}

export interface Award {
  year: string;
  rank: string;
  title: string;
  event: string;
  detail: string;
}

export interface SkillCategory {
  title: string;
  skills: string[];
}

export interface Project {
  slug: string;
  cardTitle: string;
  title: string;
  description: string;
  skills: string[];
  status: string;
  date: string;
  featured: boolean;
  githubUrl: string;
  youtubeUrl: string;
  competitionUrl: string | null;
  images: string[];
  articleHtml: string;
  category: string;
}

export const BUILT_IN_SECTION_TYPES = ["hero", "about", "experience", "projects", "awards", "skills", "contact"] as const;
export const CUSTOM_SECTION_TYPES = ["text", "cards", "timeline"] as const;
export type BuiltInSectionType = (typeof BUILT_IN_SECTION_TYPES)[number];
export type CustomSectionType = (typeof CUSTOM_SECTION_TYPES)[number];

/** One entry of a custom "cards" or "timeline" section. */
export interface CustomItem {
  title: string;
  subtitle: string;
  meta: string;
  body: string;
  image: string;
  link: string;
  tags: string[];
}

export interface Section {
  id: string;
  type: BuiltInSectionType | CustomSectionType;
  visible: boolean;
  navLabel?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  /** "text" sections: paragraphs (HTML allowed). */
  paragraphs?: string[];
  /** "cards" and "timeline" sections. */
  items?: CustomItem[];
}

export interface PortfolioData {
  profile: Profile;
  education: Education;
  experience: ExperienceItem[];
  awards: Award[];
  skills: SkillCategory[];
  projects: Project[];
  sections: Section[];
}
