import { MaterialItem } from '../types';

export const DEFAULT_MATERIALS: MaterialItem[] = [
  // Devor
  {
    id: 'mat_brick_pishiq',
    name: 'Pishiq g\'isht (1-nav)',
    category: 'devor',
    unit: 'dona',
    defaultPrice: 2200,
    consumptionNorm: 51, // 1 m2 devorga (1 gʻisht qalinligida ~102 dona, yarim gʻisht ~51 dona)
    wastePercentage: 7,
    description: 'Standart qizil pishiq g\'isht (250x120x65 mm)'
  },
  {
    id: 'mat_gazoblok',
    name: 'Gazoblok / Penoblok (600x300x200)',
    category: 'devor',
    unit: 'dona',
    defaultPrice: 16000,
    consumptionNorm: 8.3, // 1 m2 ga
    wastePercentage: 5,
    description: 'Yengil va issiq saqlovchi devor bloki'
  },
  {
    id: 'mat_cement',
    name: 'Sement M-400 (50 kg qop)',
    category: 'umumiy',
    unit: 'qop',
    defaultPrice: 85000,
    consumptionNorm: 0.15, // qop/m2 qorishma uchun
    wastePercentage: 5,
    description: 'Qorishma va stiyajka uchun portlandsement'
  },
  {
    id: 'mat_qum',
    name: 'Qurilish qumi',
    category: 'umumiy',
    unit: 'm3',
    defaultPrice: 120000,
    consumptionNorm: 0.25, // m3 / m2
    wastePercentage: 10,
    description: 'Suvoq va qorishma uchun toza daryo qumi'
  },

  // Suvoq va pardoz
  {
    id: 'mat_plaster_gips',
    name: 'Gipsli suvoq (Rotband 30kg)',
    category: 'pardoz',
    unit: 'qop',
    defaultPrice: 72000,
    consumptionNorm: 0.35, // qop / m2 (10mm qalinlikda ~8.5 kg/m2 -> ~0.3 qop)
    wastePercentage: 5,
    description: 'Devor va shiftlarni tekislash uchun yuqori sifatli gips qorishmasi'
  },
  {
    id: 'mat_shpatlyovka',
    name: 'Finishe shpatlyovka (25kg)',
    category: 'pardoz',
    unit: 'qop',
    defaultPrice: 95000,
    consumptionNorm: 0.05, // qop / m2
    wastePercentage: 5,
    description: 'Bo\'yash yoki oboy oldidan mukammal tekislash'
  },
  {
    id: 'mat_gruntovka',
    name: 'Gruntovka (10 litr)',
    category: 'pardoz',
    unit: 'litr',
    defaultPrice: 15000,
    consumptionNorm: 0.15, // litr / m2
    wastePercentage: 5,
    description: 'Sirtni mustahkamlash va bo\'yoq yopishishini yaxshilash'
  },
  {
    id: 'mat_boyoq',
    name: 'Interyer bo\'yog\'i (Emulsiya 14kg)',
    category: 'pardoz',
    unit: 'qop', // paqir/qop oʻrniga
    defaultPrice: 240000,
    consumptionNorm: 0.08, // paqir / m2 (2 qavat uchun)
    wastePercentage: 7,
    description: 'Yuqori sifatli yuviladigan devor bo\'yog\'i'
  },
  {
    id: 'mat_oboy',
    name: 'Devor oboyi (1 ruvon - 10m)',
    category: 'pardoz',
    unit: 'dona',
    defaultPrice: 120000,
    consumptionNorm: 0.2, // rulo / m2 (xona perimetri va balandligiga qarab)
    wastePercentage: 10,
    description: 'Standart 1.06m x 10m vinil oboy'
  },

  // Pol
  {
    id: 'mat_stiyajka_qorishma',
    name: 'Sement-qum stiyajkasi',
    category: 'pol',
    unit: 'm3',
    defaultPrice: 450000,
    consumptionNorm: 0.05, // 5 sm qalinlikda m3 / m2
    wastePercentage: 8,
    description: 'Polni tekislash va mustahkamlash'
  },
  {
    id: 'mat_podlojiya',
    name: 'Pol osti podlojiyasi (3mm)',
    category: 'pol',
    unit: 'm2',
    defaultPrice: 6000,
    consumptionNorm: 1.05,
    wastePercentage: 5,
    description: 'Laminat osti uchun issiqlik va ovoz izolyatsiyasi'
  },
  {
    id: 'mat_laminat',
    name: 'Laminat (33-klass, 8mm)',
    category: 'pol',
    unit: 'm2',
    defaultPrice: 95000,
    consumptionNorm: 1.0,
    wastePercentage: 7,
    description: 'Aşınmaya bardoshli laminat qoplama'
  },
  {
    id: 'mat_kafel',
    name: 'Kafel / Metlax (1-nav)',
    category: 'pol',
    unit: 'm2',
    defaultPrice: 115000,
    consumptionNorm: 1.0,
    wastePercentage: 10,
    description: 'Hammom, oshxona va koridor uchun kafel'
  },
  {
    id: 'mat_plintus',
    name: 'Plintus (Poliuretan / MDF 2.5m)',
    category: 'pol',
    unit: 'dona',
    defaultPrice: 28000,
    consumptionNorm: 0.4, // p.m / m2 taxminan
    wastePercentage: 10,
    description: 'Pol va devor tutashgan qism uchun'
  },

  // Shift
  {
    id: 'mat_gipsokarton',
    name: 'Gipsokarton listi (12.5mm)',
    category: 'shift',
    unit: 'dona',
    defaultPrice: 55000,
    consumptionNorm: 0.35, // dona / m2 (list oʻlchami ~3m2, zapas bilan)
    wastePercentage: 8,
    description: 'Shift va devor uchun standard GKL'
  },
  {
    id: 'mat_karkas_profil',
    name: 'CD va UD profillar toʻplami',
    category: 'shift',
    unit: 'p.m.',
    defaultPrice: 14000,
    consumptionNorm: 1.8, // p.m / m2
    wastePercentage: 10,
    description: 'Gipsokarton uchun metall karkas'
  }
];
