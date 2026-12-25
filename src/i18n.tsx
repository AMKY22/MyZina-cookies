import { createContext, useContext, useEffect, useState } from 'react'

export type Lang = 'fr' | 'ar'
export type L = { fr: string; ar: string }

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: 'fr',
  setLang: () => {},
})

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr')
  useEffect(() => {
    const saved = localStorage.getItem('myzina-lang')
    if (saved === 'ar' || saved === 'fr') setLangState(saved)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  const setLang = (l: Lang) => {
    setLangState(l)
    localStorage.setItem('myzina-lang', l)
  }
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>
}

export const useLang = () => useContext(Ctx)

export const tr = (l: L, lang: Lang) => l[lang]

export const UI = {
  home: { fr: 'Accueil', ar: 'الرئيسية' },
  cookies: { fr: 'Nos cookies', ar: 'كوكيزنا' },
  events: { fr: 'Fêtes & pros', ar: 'المناسبات والمحترفون' },
  order: { fr: 'Commander', ar: 'اطلب الآن' },
  contactUs: { fr: 'Nous contacter', ar: 'تواصل معنا' },
  tagline: { fr: 'Cookies fourrés au chocolat', ar: 'كوكيز محشي بالشوكولاتة' },
  heroTitle: { fr: 'Le plaisir commence dès la première bouchée.', ar: 'المتعة تبدأ من اللقمة الأولى.' },
  heroSub: { fr: 'Cookies fourrés au chocolat.', ar: 'كوكيز محشي بالشوكولاتة.' },
  discover: { fr: 'Nos cookies', ar: 'كوكيزنا' },
  ourCookies: { fr: 'Nos cookies', ar: 'كوكيزنا' },
  priceNote: { fr: 'Le tarif se confirme à la commande.', ar: 'يتم تأكيد السعر عند الطلب.' },
  occasionsTitle: { fr: 'Pour toutes vos occasions', ar: 'لكل مناسباتكم' },
  cards: {
    fr: [
      ['Fêtes & événements', 'Une boîte à poser au milieu de la table.', 'Commander', 'Fête / événement'],
      ['Commerces', 'Un cookie gourmand pour vos clients.', 'Nous contacter', 'Supérette / commerce'],
      ['Grossistes', 'Décrivez le volume, on vous répond.', 'Demander une offre', 'Grossiste'],
    ],
    ar: [
      ['الحفلات والمناسبات', 'علبة توضع في وسط المائدة.', 'اطلب الآن', 'Fête / événement'],
      ['المتاجر', 'كوكيز شهي لزبائنكم.', 'تواصل معنا', 'Supérette / commerce'],
      ['تجار الجملة', 'حدد الكمية وسنرد عليك.', 'اطلب عرضاً', 'Grossiste'],
    ],
  },
  faqTitle: { fr: 'Questions', ar: 'أسئلة' },
  faq: {
    fr: [
      ['Vous livrez où ?', 'Indiquez votre adresse et votre wilaya dans le formulaire. On vous confirme la livraison.'],
      ['Comment sont calculés les prix ?', 'Le prix de chaque cookie et du carton de 30 est affiché. La livraison dépend de votre zone et s’ajoute au total de la commande.'],
      ['Y a-t-il des conservateurs ou des additifs ?', 'Sans additifs ajoutés ni colorants. Des cookies artisanaux et délicieux.'],
    ],
    ar: [
      ['أين توصلون؟', 'اكتب عنوانك وولايتك في النموذج وسنؤكد لك التوصيل.'],
      ['كيف تُحسب الأسعار؟', 'سعر كل كوكيز وسعر كرتون 30 قطعة معروضان. التوصيل يعتمد على منطقتك ويُضاف إلى مجموع الطلب.'],
      ['هل يحتوي على مواد حافظة أو إضافات؟', 'بدون إضافات ولا ملونات. كوكيز حرفية ولذيذة.'],
    ],
  },
  hungry: { fr: 'Une petite faim ?', ar: 'تشعر بالجوع؟' },
  orderNow: { fr: 'Commander', ar: 'اطلب الآن' },
  delivery: { fr: 'Livraison', ar: 'التوصيل' },
  returns: { fr: 'Retours', ar: 'الإرجاع' },
  rights: { fr: 'Tous droits réservés.', ar: 'جميع الحقوق محفوظة.' },
  addressLines: {
    fr: ['Sarl Myzina Home', '14 Route des Roses, Vieux Ain Naadja, Djasr Kasentina, Alger'],
    ar: ['Sarl Myzina Home', '14 طريق الورود، عين النعجة القديمة، جسر قسنطينة، الجزائر'],
  },
  chooseFormat: { fr: 'Format', ar: 'الحجم' },
  formats: {
    fr: ['À l’unité', 'Quantité souhaitée', 'Carton de 30 pièces'],
    ar: ['بالوحدة', 'الكمية المطلوبة', 'كرتون 30 قطعة'],
  },
  guarantee: {
    fr: "Pas généreux ? On remplace ou on rembourse.",
    ar: 'غير سخي؟ نبدّل أو نعيد المال.',
  },
  eventsTitle: { fr: 'Fêtes & pros', ar: 'المناسبات والمحترفون' },
  eventsSub: { fr: 'Décrivez votre commande, on vous répond avec le tarif.', ar: 'صف طلبك وسنرد عليك بالسعر.' },
  orderTitle: { fr: 'Commander', ar: 'اطلب' },
  orderSub: { fr: 'Choisissez le cookie, la quantité et votre zone de livraison. On confirme votre commande rapidement.', ar: 'اختر نوع الكوكيز والكمية ومنطقة التوصيل وسنؤكد طلبك بسرعة.' },
  callUs: { fr: 'Appelez-nous', ar: 'اتصل بنا' },
  writeUs: { fr: 'Écrivez-nous', ar: 'راسلنا' },
  workshop: { fr: 'Atelier', ar: 'الورشة' },
  describe: { fr: 'Ou remplissez le formulaire.', ar: 'أو املأ النموذج.' },
  fName: { fr: 'Nom et prénom', ar: 'الاسم الكامل' },
  fPhone: { fr: 'Téléphone', ar: 'الهاتف' },
  fEmail: { fr: 'Email', ar: 'البريد الإلكتروني' },
  fWho: { fr: 'Vous êtes', ar: 'أنت' },
  fProduct: { fr: 'Produit souhaité', ar: 'المنتج المطلوب' },
  fQty: { fr: 'Quantité', ar: 'الكمية' },
  fAddr: { fr: 'Adresse / Wilaya', ar: 'العنوان / الولاية' },
  fMsg: { fr: 'Message', ar: 'رسالة' },
  fSend: { fr: 'Envoyer ma commande', ar: 'إرسال طلبي' },
  who: {
    fr: ['Particulier', 'Fête / événement', 'Supérette / commerce', 'Grossiste'],
    ar: ['فرد', 'حفلة / مناسبة', 'متجر / سوبرماركت', 'تاجر جملة'],
  },
  all: { fr: 'Tous nos cookies', ar: 'كل أنواع الكوكيز' },
  shipTitle: { fr: 'Livraison', ar: 'التوصيل' },
  shipText: {
    fr: ['Les cookies MyZina sont des produits frais. Indiquez votre adresse et votre wilaya dans le formulaire de commande. On vous confirme ensuite la livraison.'],
    ar: ['كوكيز MyZina منتجات طازجة. اكتب عنوانك وولايتك في نموذج الطلب وسنؤكد لك التوصيل بعد ذلك.'],
  },
  retTitle: { fr: 'Retours', ar: 'الإرجاع' },
  retText: {
    fr: ["Si le cookie n'est pas généreux à l'arrivée, écrivez-nous. On le remplace ou on rembourse."],
    ar: ['إذا لم يكن الكوكيز سخياً عند الوصول، راسلنا. نبدله أو نعيد لك المال.'],
  },
  fCookies: { fr: 'Vos cookies', ar: 'الكوكيز الخاص بك' },
  minMsg: { fr: 'Minimum {n} cookies par commande ({c} choisis pour l’instant).', ar: 'الحد الأدنى {n} كوكيز للطلب (اخترت {c} حاليا).' },
  pieces: { fr: 'cookies', ar: 'كوكيز' },
  perPiece: { fr: 'la pièce', ar: 'للقطعة' },
  perCarton: { fr: 'le carton de 30 pièces', ar: 'للكرتون (30 قطعة)' },
  fZone: { fr: 'Zone de livraison', ar: 'منطقة التوصيل' },
  otherZone: { fr: 'Autre ville / wilaya (tarif à confirmer)', ar: 'مدينة / ولاية أخرى (السعر يُؤكَّد)' },
  sSubtotal: { fr: 'Sous-total', ar: 'المجموع الجزئي' },
  sDiscount: { fr: 'Remise', ar: 'التخفيض' },
  sDelivery: { fr: 'Livraison', ar: 'التوصيل' },
  sTotal: { fr: 'Total', ar: 'المجموع' },
  sFree: { fr: 'Gratuite', ar: 'مجاني' },
  sConfirm: { fr: 'À confirmer', ar: 'يُؤكَّد' },
  sNote: { fr: 'Montant indicatif, on vous confirme le total avant la livraison.', ar: 'المبلغ تقريبي، نؤكد لك المجموع قبل التوصيل.' },
  boxesTitle: { fr: 'Nos cartons', ar: 'كراتيننا' },
  seeCookie: { fr: 'Voir le cookie', ar: 'شاهد الكوكيز' },
  privacy: { fr: 'Confidentialité', ar: 'الخصوصية' },
  privTitle: { fr: 'Politique de confidentialité', ar: 'سياسة الخصوصية' },
  privText: {
    fr: [
      "Quand vous remplissez le formulaire de commande, vous nous donnez votre nom, votre numéro de téléphone, votre email (facultatif), votre adresse ou wilaya et votre message.",
      'On utilise ces informations uniquement pour répondre à votre demande, confirmer le tarif et organiser la livraison.',
      'Le formulaire est envoyé par le service Formspree, qui nous transmet votre message par email. On ne vend pas vos informations et on ne les partage avec personne d’autre que ce qu’il faut pour livrer votre commande.',
      'Le site retient votre choix de langue (français ou arabe) dans votre navigateur. Il utilise aussi Google Analytics, qui dépose des cookies pour mesurer les visites et les étapes d’une commande, sans recevoir ce que vous tapez dans le formulaire.',
      'Pour consulter, corriger ou faire supprimer vos informations, écrivez-nous à l’adresse email indiquée en bas de page.',
    ],
    ar: [
      'عندما تملأ نموذج الطلب، تعطينا اسمك ورقم هاتفك وبريدك الإلكتروني (اختياري) وعنوانك أو ولايتك ورسالتك.',
      'نستعمل هذه المعلومات فقط للرد على طلبك وتأكيد السعر وتنظيم التوصيل.',
      'يُرسل النموذج عبر خدمة Formspree التي توصل لنا رسالتك بالبريد الإلكتروني. لا نبيع معلوماتك ولا نشاركها مع أي جهة إلا بالقدر اللازم لتوصيل طلبك.',
      'يحفظ الموقع اختيارك للغة (الفرنسية أو العربية) في متصفحك. ويستعمل أيضاً Google Analytics الذي يضع ملفات تعريف الارتباط لقياس الزيارات ومراحل الطلب، دون أن يستلم ما تكتبه في النموذج.',
      'لمعرفة معلوماتك أو تصحيحها أو حذفها، راسلنا على البريد الإلكتروني المذكور أسفل الصفحة.',
    ],
  },
  boxTitle: { fr: 'Carton de 30 pièces', ar: 'كرتون 30 قطعة' },
  boxSub: { fr: 'Cookies emballés individuellement, 50g chacun.', ar: 'كوكيز معبأ بشكل فردي، 50غ للقطعة.' },
  sent: { fr: 'Merci ! Votre commande est envoyée. On vous répond avec le tarif.', ar: 'شكراً! تم إرسال طلبك. سنرد عليك بالسعر.' },
  sendErr: { fr: 'Envoi impossible. Réessayez ou appelez-nous.', ar: 'تعذر الإرسال. حاول مرة أخرى أو اتصل بنا.' },
  callNow: { fr: 'Appeler', ar: 'اتصل' },
} satisfies Record<string, any>
