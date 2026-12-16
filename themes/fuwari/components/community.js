import { siteConfig } from '@/lib/config'
import CONFIG from '../config'

export function getCommunityLinks() {
  return [
    {
      id: 'community-telegram',
      name: 'Telegram 交流群',
      label: 'Telegram',
      icon: 'fab fa-telegram',
      href: siteConfig('CONTACT_TELEGRAM') || siteConfig('FUWARI_COMMUNITY_TELEGRAM', '', CONFIG)
    },
    {
      id: 'community-qq',
      name: 'QQ 数字游民交流群',
      label: 'QQ',
      icon: 'fab fa-qq',
      href: siteConfig('CONTACT_QQ') || siteConfig('FUWARI_COMMUNITY_QQ', '', CONFIG)
    }
  ].filter(link => link.href)
}
