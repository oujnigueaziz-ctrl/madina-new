import coffretEnhancedImg from '../assets/images/madina_coffret_enhanced_1796945982534.jpg';
import khamrahImg from '../assets/images/madina_khamra_cafe_30ml_1796945982613.jpg';
import kayaliImg from '../assets/images/madina_kayali_marshmallow_30ml_1796945983579.jpg';
import linterditRougeImg from '../assets/images/madina_linterdit_rouge_30ml_1796945983023.jpg';
import libreImg from '../assets/images/madina_libre_30ml_1796945982525.jpg';

export type FragranceId = 'khamrah' | 'kayali' | 'rouge' | 'libre';

export interface FragranceItem {
  id: FragranceId;
  index: string;
  name: string;
  family: string;
  concentration: string;
  volume: string;
  singlePrice: number;
  image: string;
  alt: string;
  description: string;
  notes: {
    top: string;
    heart: string;
    base: string;
  };
  signature: string;
}

export interface DeliveryInfo {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
}

export const MADINA_LOGO_PATH =
  '/assets/aistudio/WhatsApp_Image_2026-11-12_at_23.31.52_dd4680da.jpeg';

export const WHATSAPP_NUMBER = '212604271411';
export const WHATSAPP_DISPLAY = '+212 604-271411';
export const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

export const HERO_COFFRET_IMAGE = {
  src: coffretEnhancedImg,
  alt: 'بوكس Madina Parfum فيه 4 قنينات 30 مل Extrait de Parfum فوق رخام الترافرتين',
};

export const ATELIER_IMAGE = {
  src: coffretEnhancedImg,
  alt: 'علبة Madina Parfum الرسمية بالخط العربي و4 قنينات 30 مل ذهبية',
};

export const FRAGRANCES: FragranceItem[] = [
  {
    id: 'khamrah',
    index: '01',
    name: 'Khamrah',
    family: 'شرقي بالتوابل',
    concentration: 'Extrait de Parfum',
    volume: '30 مل',
    singlePrice: 70,
    image: khamrahImg,
    alt: 'قنينة عطر Madina Khamrah 30 مل بغطاء ذهبي مزخرف',
    description:
      'مزيج دافئ ديال القرفة، التمر المعسل، البرالين الذهبي وخشب العنبر بثبات قوي.',
    notes: {
      top: 'القرفة، جوزة الطيب، البرغموت',
      heart: 'التمر، البرالين، مسك الروم',
      base: 'الفانيليا، حبوب التونكا، العنبر',
    },
    signature: 'تمر معسل وتوابل دافئة',
  },
  {
    id: 'kayali',
    index: '02',
    name: 'Kayali',
    family: 'فانيليا وعنبر',
    concentration: 'Extrait de Parfum',
    volume: '30 مل',
    singlePrice: 70,
    image: kayaliImg,
    alt: 'قنينة عطر Madina Kayali 30 مل ببطاقة ذهبية مزخرفة',
    description:
      'فانيليا مدغشقر الكريمية مع السكر البني الذهبي، زهرة الأوركيد والمسك الدافئ.',
    notes: {
      top: 'أوركيد الفانيليا، ياسمين',
      heart: 'السكر البني، حبوب التونكا',
      base: 'عنبر ذهبي، باتشولي حلو، مسك',
    },
    signature: 'فانيليا ذهبية وسكر بني',
  },
  {
    id: 'rouge',
    index: '03',
    name: "L'Interdit Rouge",
    family: 'زهري بالتوابل',
    concentration: 'Extrait de Parfum',
    volume: '30 مل',
    singlePrice: 70,
    image: linterditRougeImg,
    alt: "قنينة عطر Madina L'Interdit Rouge 30 مل ببطاقة حمراء ونقش ذهبي",
    description:
      'باقة زهور بيضاء مشرقة مع البرتقال الأحمر، الزنجبيل الحار وخشب الصندل.',
    notes: {
      top: 'البرتقال الأحمر، الزنجبيل',
      heart: 'التوبيروز، الياسمين، فلفل حلو',
      base: 'خشب الصندل، الباتشولي، الفيتيفير',
    },
    signature: 'زنجبيل حار وياسمين أحمر',
  },
  {
    id: 'libre',
    index: '04',
    name: 'Libre',
    family: 'زهري عطري',
    concentration: 'Extrait de Parfum',
    volume: '30 مل',
    singlePrice: 70,
    image: libreImg,
    alt: 'قنينة عطر Madina Libre 30 مل ببطاقة بيضاء وزخرفة مغربية',
    description:
      'توازن أنيق بين الخزامى العطرية وزهر البرتقال المغربي مع لمسة فانيليا ومسك.',
    notes: {
      top: 'الماندرين، البيتيتغرين، الكشمش',
      heart: 'الخزامى، زهر البرتقال، الياسمين',
      base: 'فانيليا مدغشقر، خشب الأرز، المسك',
    },
    signature: 'زهر البرتقال والخزامى الملكية',
  },
];

export const PACK_PRICE_MAD = 189;
export const SINGLE_PRICE_MAD = 70;
export const PACK_SINGLE_VALUE_MAD = 280; // 4 x 70 MAD
export const PACK_SAVINGS_MAD = PACK_SINGLE_VALUE_MAD - PACK_PRICE_MAD; // 91 MAD

export interface PackPreset {
  id: string;
  label: string;
  fragrances: FragranceId[];
}

export const PACK_PRESETS: PackPreset[] = [
  {
    id: 'signature',
    label: 'اختيار الـ 4 عطور كاملة',
    fragrances: ['khamrah', 'kayali', 'rouge', 'libre'],
  },
];

export interface ConcentrationStage {
  phase: string;
  window: string;
  extraitPct: number;
  edpPct: number;
  extraitDesc: string;
  edpDesc: string;
}

export const CONCENTRATION_STAGES: ConcentrationStage[] = [
  {
    phase: 'الفوحان الأولي',
    window: '0 – 2 س',
    extraitPct: 88,
    edpPct: 92,
    extraitDesc: 'انتشار غني ومتوازن من أول رشة بلا رائحة كحول قوية',
    edpDesc: 'انطلاقة سريعة كتخف بسرعة فالساعات الأولى',
  },
  {
    phase: 'ثبات القلب العطري',
    window: '2 – 10 س',
    extraitPct: 96,
    edpPct: 58,
    extraitDesc: 'تركيز Extrait كيبقى ثابت على البشرة طيلة النهار',
    edpDesc: 'كتنقص القوة ديالو بشكل واضح مورا 4 ساعات',
  },
  {
    phase: 'الأثر الممتد',
    window: '10 – 24 س',
    extraitPct: 84,
    edpPct: 22,
    extraitDesc: 'أثر أنيق كيبقى لاصق فالحوايج والبشرة حتى لليل',
    edpDesc: 'كيبقى أثر خفيف بزاف فآخر اليوم',
  },
];

export const AGADIR_DELIVERY_FEE_MAD = 15;
export const OTHER_CITIES_DELIVERY_FEE_MAD = 25;

const AGADIR_NORMALIZED_NAMES = new Set([
  'agadir',
  'اكادير',
  'اگادير',
  'اغادير',
]);

export function normalizeCityName(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا');
}

export interface CityDeliveryCalculation {
  hasCity: boolean;
  isAgadir: boolean;
  fee: number;
  fieldText: string;
  summaryLabel: string;
}

export function calculateCityDelivery(city: string): CityDeliveryCalculation {
  const normalized = normalizeCityName(city);
  if (!normalized) {
    return {
      hasCity: false,
      isAgadir: false,
      fee: 0,
      fieldText: 'أدخل المدينة لحساب التوصيل تلقائياً',
      summaryLabel: '',
    };
  }

  if (AGADIR_NORMALIZED_NAMES.has(normalized)) {
    return {
      hasCity: true,
      isAgadir: true,
      fee: AGADIR_DELIVERY_FEE_MAD,
      fieldText: `التوصيل داخل أكادير: ${AGADIR_DELIVERY_FEE_MAD} درهم`,
      summaryLabel: 'التوصيل داخل أكادير',
    };
  }

  return {
    hasCity: true,
    isAgadir: false,
    fee: OTHER_CITIES_DELIVERY_FEE_MAD,
    fieldText: `التوصيل خارج أكادير: ${OTHER_CITIES_DELIVERY_FEE_MAD} درهم`,
    summaryLabel: 'التوصيل خارج أكادير',
  };
}

export function validateCustomerDelivery(delivery: DeliveryInfo): string | null {
  if (!delivery.fullName.trim() || delivery.fullName.trim().length < 2) {
    return 'عافاك دخل الاسم الكامل ديالك (حرفين على الأقل).';
  }
  const phoneDigits = delivery.phone.replace(/\D/g, '');
  if (phoneDigits.length < 9) {
    return 'عافاك دخل رقم هاتف صحيح (9 أرقام على الأقل).';
  }
  const normalizedCity = normalizeCityName(delivery.city);
  if (!normalizedCity || normalizedCity.length < 2 || !/[\p{L}]/u.test(normalizedCity)) {
    return 'عافاك كتب المدينة فين بغيتي التوصيل.';
  }
  if (!delivery.address.trim() || delivery.address.trim().length < 5) {
    return 'عافاك كتب العنوان الكامل ديال التوصيل.';
  }
  return null;
}

export function buildWhatsAppUrl(message: string): string {
  return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(message)}`;
}

export function openWhatsAppLink(url: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export interface WhatsAppOrderLine {
  labelAr: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export function buildMoroccanArabicOrderMessage(params: {
  lines: WhatsAppOrderLine[];
  delivery: DeliveryInfo;
  subtotal: number;
}): string {
  const { lines, delivery, subtotal } = params;
  const deliveryCalc = calculateCityDelivery(delivery.city);
  const finalTotal = subtotal + deliveryCalc.fee;

  const productRows = lines.map(
    (line) =>
      `- ${line.qty}× ${line.labelAr} (${line.unitPrice} MAD للواحد) = ${line.lineTotal} MAD`
  );

  const feeLine = deliveryCalc.hasCity
    ? `${deliveryCalc.summaryLabel}: ${deliveryCalc.fee} DH`
    : 'التوصيل: 0 DH';

  return [
    'السلام عليكم Madina Parfum، بغيت نأكد هاد الطلبية:',
    '',
    'المنتجات المختارة:',
    ...productRows,
    '',
    'معلومات الزبون والتوصيل:',
    `- الاسم الكامل: ${delivery.fullName.trim()}`,
    `- رقم الهاتف: ${delivery.phone.trim()}`,
    `- المدينة: ${delivery.city.trim()}`,
    `- العنوان الكامل: ${delivery.address.trim()}`,
    delivery.notes.trim() ? `- ملاحظة إضافية: ${delivery.notes.trim()}` : '',
    '',
    `ثمن المنتجات: ${subtotal} DH`,
    feeLine,
    `المجموع النهائي: ${finalTotal} DH`,
  ]
    .filter((row) => row !== '')
    .join('\n');
}
