
export enum ToolType {
  IDEA = 'IDEA',
  PROMPT = 'PROMPT',
  CAPTION = 'CAPTION',
  AD = 'AD',
  WEBSITE = 'WEBSITE',
  POSTER = 'POSTER',
  LOGO = 'LOGO',
  CAROUSEL = 'CAROUSEL',
  PROMPT_ARCHITECT = 'PROMPT_ARCHITECT',
  BILLBOARD = 'BILLBOARD'
}

export enum Platform {
  INSTAGRAM = 'Instagram',
  TIKTOK = 'TikTok',
  LINKEDIN = 'LinkedIn',
  TWITTER = 'Twitter/X',
  YOUTUBE = 'YouTube'
}

export enum AdFormat {
  FACEBOOK_FEED = 'Facebook/Instagram Feed',
  STORY_REEL = 'Story/Reel (Vertical)',
  GOOGLE_SEARCH = 'Google Search Text',
  EMAIL_NEWSLETTER = 'Email Newsletter'
}

export interface GenerationResult {
  text: string;
  timestamp: number;
  tool: ToolType;
}

export interface NavItem {
  id: ToolType;
  label: string;
  icon: string;
  description: string;
}
