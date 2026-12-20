import { UI, type L } from './i18n'
import { EMAIL, PHONE } from './data'

export type SocialLink = { id: string; label: string; icon: string; iconUrl: string; url: string; enabled: boolean }
export type BoxSettings = { enabled: boolean; onHome: boolean; onProduct: boolean; image: string; title: L; text: L }
export type CartonPhoto = { enabled: boolean; image: string }
export type Settings = {
  phone: string
  email: string
  heroTitle: L
  heroSub: L
  priceNote: L
  social: SocialLink[]
  box: BoxSettings
  cartons: CartonPhoto[]
}

// Icons the CMS can pick from (24x24 stroke paths). "custom" uses an image URL instead.
export const ICONS: Record<string, { label: string; d: string }> = {
  facebook: { label: 'Facebook', d: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z' },
  instagram: { label: 'Instagram', d: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM17.5 6.5h.01' },
  tiktok: { label: 'TikTok', d: 'M9 12a4 4 0 1 0 4 4V3c.5 2.5 2.200 4 5 4' },
  youtube: { label: 'YouTube', d: 'M22.5 6.4a2.8 2.8 0 0 0-1.9-2C18.9 4 12 4 12 4s-6.900 0-8.600.5a2.800 2.800 0 0 0-1.900 2A29 29 0 0 0 1 11.800a29 29 0 0 0 .5 5.300A2.800 2.800 0 0 0 3.400 19c1.700.5 8.600.5 8.600.5s6.900 0 8.600-.5a2.800 2.800 0 0 0 1.900-2 29 29 0 0 0 .5-5.200 29 29 0 0 0-.5-5.400zM9.800 15l5.700-3.300L9.800 8.500z' },
  x: { label: 'X / Twitter', d: 'M23 3a10.900 10.900 0 0 1-3.100 1.500 4.500 4.500 0 0 0-7.900 3v1A10.700 10.700 0 0 1 3 4s-4 9 5 13a11.600 11.600 0 0 1-7 2c9 5 20 0 20-11.500a4.500 4.500 0 0 0-.1-.8A7.700 7.700 0 0 0 23 3z' },
  whatsapp: { label: 'WhatsApp / Chat', d: 'M21 11.500a8.400 8.400 0 0 1-.9 3.800 8.500 8.500 0 0 1-7.600 4.700 8.400 8.400 0 0 1-3.800-.9L3 21l1.900-5.700a8.400 8.400 0 0 1-.9-3.800 8.500 8.500 0 0 1 4.700-7.600 8.400 8.400 0 0 1 3.800-.9h.5a8.500 8.500 0 0 1 8 8z' },
  telegram: { label: 'Telegram', d: 'M22 2 11 13M22 2l-7 20-4-9-9-4z' },
  map: { label: 'Map / Location', d: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' },
  link: { label: 'Generic link', d: 'M10 13a5 5 0 0 0 7.500.5l3-3a5 5 0 0 0-7.100-7.100l-1.700 1.700M14 11a5 5 0 0 0-7.500-.5l-3 3a5 5 0 0 0 7.100 7.100l1.700-1.700' },
}

export const DEFAULTS: Settings = {
  phone: PHONE,
  email: EMAIL,
  heroTitle: UI.heroTitle,
  heroSub: UI.heroSub,
  priceNote: UI.priceNote,
  social: [
    { id: 'instagram', label: 'Instagram', icon: 'instagram', iconUrl: '', url: 'https://www.instagram.com/myzinacookies', enabled: true },
    { id: 'tiktok', label: 'TikTok', icon: 'tiktok', iconUrl: '', url: 'https://www.tiktok.com/@myzinacookies', enabled: true },
    { id: 'facebook', label: 'Facebook', icon: 'facebook', iconUrl: '', url: '', enabled: false },
  ],
  box: {
    enabled: true,
    onHome: true,
    onProduct: false,
    image: '/photos/box-30.webp',
    title: UI.boxTitle,
    text: UI.boxSub,
  },
  // The 3 carton photos shown on the product pages when the 30-cookie box is chosen.
  cartons: [
    { enabled: true, image: 'https://assets-2-prod.whop.com/public/uploads/2026-12-20/c09e0df9-7c52-4e05-957b-65e420089c79/image.webp' },
    { enabled: true, image: 'https://assets-2-prod.whop.com/public/uploads/2026-12-20/b23d204a-1ad3-4813-8eeb-982a6938e504/image.webp' },
    { enabled: true, image: 'https://assets-2-prod.whop.com/public/uploads/2026-12-20/4c08a013-f8f3-4059-8e17-0673a67a7005/image.webp' },
  ],
}

const str = (v: unknown, d: string, max = 300) => (typeof v === 'string' ? v.slice(0, max) : d)
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)
const lstr = (v: any, d: L, max = 300): L => ({ fr: str(v?.fr, d.fr, max), ar: str(v?.ar, d.ar, max) })
const safeUrl = (v: unknown) => {
  const s = str(v, '', 500).trim()
  return /^(https?:\/\/|tel:|mailto:)/i.test(s) ? s : ''
}
const safeImg = (v: unknown, d: string) => {
  const s = str(v, d, 500).trim()
  return /^(\/[^/\\]|https:\/\/)/.test(s) ? s : d
}

// Used on the server (before saving) and when reading, so bad data can never break the site.
export function sanitize(raw: unknown): Settings {
  const r: any = raw && typeof raw === 'object' ? raw : {}
  const social: SocialLink[] = Array.isArray(r.social)
    ? r.social.slice(0, 12).map((x: any, i: number) => ({
        id: str(x?.id, `link${i}`, 40),
        label: str(x?.label, 'Link', 40),
        icon: x?.icon === 'custom' || x?.icon in ICONS ? x.icon : 'link',
        iconUrl: safeImg(x?.iconUrl, ''),
        url: safeUrl(x?.url),
        enabled: bool(x?.enabled, true),
      }))
    : DEFAULTS.social
  const b = r.box ?? {}
  return {
    phone: str(r.phone, DEFAULTS.phone, 40),
    email: str(r.email, DEFAULTS.email, 120),
    heroTitle: lstr(r.heroTitle, DEFAULTS.heroTitle),
    heroSub: lstr(r.heroSub, DEFAULTS.heroSub),
    priceNote: lstr(r.priceNote, DEFAULTS.priceNote),
    social,
    box: {
      enabled: bool(b.enabled, DEFAULTS.box.enabled),
      onHome: bool(b.onHome, DEFAULTS.box.onHome),
      onProduct: bool(b.onProduct, DEFAULTS.box.onProduct),
      image: safeImg(b.image, DEFAULTS.box.image),
      title: lstr(b.title, DEFAULTS.box.title, 120),
      text: lstr(b.text, DEFAULTS.box.text, 400),
    },
    cartons: DEFAULTS.cartons.map((d, i) => ({
      enabled: bool(r.cartons?.[i]?.enabled, d.enabled),
      image: safeImg(r.cartons?.[i]?.image, d.image),
    })),
  }
}
