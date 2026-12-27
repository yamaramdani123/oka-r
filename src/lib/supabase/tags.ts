export const CACHE_TAGS = {
  profile: "oka-r:profile",
  about: "oka-r:about",
  skills: "oka-r:skills",
  skillCategories: "oka-r:skill-categories",
  projects: "oka-r:projects",
  experiences: "oka-r:experiences",
  education: "oka-r:education",
  certificates: "oka-r:certificates",
  websiteSettings: "oka-r:website-settings",
  socialLinks: "oka-r:social-links",
  messages: "oka-r:messages",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
