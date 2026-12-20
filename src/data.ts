import type { L } from './i18n'

export type Product = {
  slug: string
  name: L
  short: L
  image: string
  formName: string
}

export const PRODUCTS: Product[] = [
  {
    slug: 'chunky-chocolat',
    name: { fr: 'Chunky fourré chocolat', ar: 'تشانكي محشي بالشوكولاتة' },
    short: { fr: 'Épais et généreux, cœur de chocolat.', ar: 'سميك وسخي، بقلب من الشوكولاتة.' },
    image: '/photos/pack-chunky.webp',
    formName: 'Chunky fourré chocolat',
  },
  {
    slug: 'chunky-au-beurre',
    name: { fr: 'Chunky au beurre fourré chocolat', ar: 'تشانكي بالزبدة محشي بالشوكولاتة' },
    short: { fr: 'Le goût du beurre, cœur de chocolat.', ar: 'طعم الزبدة، بقلب من الشوكولاتة.' },
    image: '/photos/pack-beurre.webp',
    formName: 'Chunky au beurre fourré chocolat',
  },
  {
    slug: 'chewy-cacao',
    name: { fr: 'Chewy cacao fourré chocolat', ar: 'تشيوي كاكاو محشي بالشوكولاتة' },
    short: { fr: 'Moelleux au cacao, cœur de chocolat.', ar: 'طري بالكاكاو، بقلب من الشوكولاتة.' },
    image: '/photos/pack-chewy.webp',
    formName: 'Chewy cacao fourré chocolat',
  },
]

export const PHONE = '0559 55 92 98'
export const EMAIL = 'Myzinacookies@gmail.com'
