import {
  Github, Linkedin, Twitter, Instagram, Facebook, Youtube, Mail, Globe,
  Link as LinkIcon, Send, MessageCircle, Music,
} from 'lucide-react';

const MAP: Record<string, typeof LinkIcon> = {
  link: LinkIcon,
  github: Github,
  linkedin: Linkedin,
  twitter: Twitter,
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
  mail: Mail,
  globe: Globe,
  send: Send,
  message: MessageCircle,
  music: Music,
};

export function SocialIcon({ name, className }: { name: string; className?: string }) {
  const Icon = MAP[(name || '').toLowerCase()] ?? LinkIcon;
  return <Icon className={className} aria-hidden="true" />;
}
