export type DisciplineCategory = 'all' | 'application' | 'infrastructure' | 'investigation';

export interface DisciplineItem {
  id: string;
  title: string;
  lead: string;
  quote?: string;
  focusTitle?: string;
  focusDetail?: string;
  category: Exclude<DisciplineCategory, 'all'>;
  studyTopics: string[];
}

export interface WorldDiscoveryItem {
  index: string;
  title: string;
  description: string;
}

export interface GalleryFrame {
  id: string;
  src: string;
  alt: string;
  title: string;
  location: string;
  cameraMeta: string;
  story: string;
  gridClass: string;
}

export interface AchievementItem {
  year: string;
  title: string;
  description: string;
  context: string;
}

export interface SocialChannel {
  name: string;
  handle: string;
  url?: string;
}

export interface SiteContent {
  brandWordmark: string;
  globalBackgroundVideo: string;
  hero: {
    kicker: string;
    firstName: string;
    lastName: string;
    taglineLead: string;
    taglineHighlight: string;
    primaryCta: string;
    secondaryCta: string;
    profileImage: string;
  };
  about: {
    eyebrowNumber: string;
    eyebrowLabel: string;
    headingLead: string;
    headingAccent: string;
    subtitle: string;
    disciplines: DisciplineItem[];
  };
  world: {
    eyebrowNumber: string;
    eyebrowLabel: string;
    headingLead: string;
    headingAccent: string;
    subtitle: string;
    mindsetTitle: string;
    mindsetDescription: string;
    discoveriesTitle: string;
    discoveries: WorldDiscoveryItem[];
    quote: string;
    quoteCaption: string;
  };
  gallery: {
    eyebrowNumber: string;
    eyebrowLabel: string;
    headingLead: string;
    headingAccent: string;
    helperText: string;
    frames: GalleryFrame[];
  };
  achievements: {
    eyebrowNumber: string;
    eyebrowLabel: string;
    headingLead: string;
    headingAccent: string;
    items: AchievementItem[];
  };
  contact: {
    eyebrowNumber: string;
    eyebrowLabel: string;
    headingLead: string;
    headingAccent: string;
    email: string;
    phone: string;
    location: string;
    socialChannels: SocialChannel[];
  };
  footerText: string;
}
