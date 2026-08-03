export interface AboutProfile {
  id: string;
  page_visible: boolean;
  name: string;
  name_visible: boolean;
  headline: string;
  headline_visible: boolean;
  avatar_url: string;
  avatar_visible: boolean;
  bio: string;
  bio_visible: boolean;
  why_built: string;
  why_built_visible: boolean;
  mission: string;
  mission_visible: boolean;
  platform_info: string;
  platform_info_visible: boolean;
  email: string;
  email_visible: boolean;
  location: string;
  location_visible: boolean;
  links_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface AboutLink {
  id: string;
  label: string;
  url: string;
  icon: string;
  sort_order: number;
  is_visible: boolean;
}

/** Icon keys the About page can render for a link. */
export const ABOUT_ICONS = [
  'link',
  'github',
  'linkedin',
  'twitter',
  'instagram',
  'facebook',
  'youtube',
  'mail',
  'globe',
  'send',
  'message',
  'music',
] as const;
