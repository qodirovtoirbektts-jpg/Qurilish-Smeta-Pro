// Smeta tahlili: lokal server (server.ts) va Vercel funksiyasi (api/ai-estimate.ts) shu fayldan foydalanadi.
import { GoogleGenAI } from '@google/genai';

export interface EstimateResult {
  analysis: string;
  recommendations: string[];
  optimizedBudget: number;
  riskFactors: string[];
  /** true — Gemini ishlatilmadi, umumiy maslahatlar qaytarildi */
  offline?: boolean;
}

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

// Gemini ulanmagan yoki xato bergan holat uchun umumiy maslahatlar.
// Byudjet faqat 10% zaxira qoʻshib koʻrsatiladi — bu tahlil emas.
function offlineAdvice(totalBudget: number, reason: string): EstimateResult {
  return {
    analysis: `${reason} Quyida har qanday taʼmir uchun umumiy maslahatlar berilgan.`,
    recommendations: [
      'Materiallarni 10% zaxira bilan oling — ayniqsa gʻisht, kafel va gipsokarton uchun.',
      'Devor suvogʻi uchun gipsli qorishma tezroq quriydi va kamroq sarflanadi.',
      'Hammom va oshxona polida gidroizolyatsiyani tejamang.',
    ],
    optimizedBudget: Math.round(totalBudget * 1.1),
    riskFactors: ['Mavsumiy narx oʻzgarishi', 'Yetkazib berish xarajatlari'],
    offline: true,
  };
}

const toNumber = (v: unknown, fallback: number) => {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
};
const toList = (v: unknown) => (Array.isArray(v) ? v.map(String).filter(Boolean).slice(0, 6) : []);

export async function estimate(body: any): Promise<{ status: number; json: EstimateResult | { error: string } }> {
  const projectDetails = String(body?.projectDetails ?? '').slice(0, 300);
  const totalArea = Number(body?.totalArea) || 0;
  const totalBudget = Number(body?.totalBudget) || 0;
  const materialsList = Array.isArray(body?.materialsList) ? body.materialsList.slice(0, 40) : [];

  if (totalBudget <= 0) {
    return { status: 400, json: { error: 'Avval smetani hisoblang: umumiy summa nolga teng.' } };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { status: 200, json: offlineAdvice(totalBudget, 'AI tahlili ulanmagan (serverda GEMINI_API_KEY yoʻq).') };
  }

  const prompt = `Siz tajribali qurilish muhandisi va smetachisiz. Quyidagi loyihani tahlil qiling va oʻzbek tilida (lotin yozuvi) javob bering.

Loyiha: ${projectDetails || 'Turar-joy taʼmiri'}
Umumiy maydon: ${totalArea} m²
Hisoblangan smeta: ${totalBudget} soʻm
Materiallar: ${JSON.stringify(materialsList)}

JSON qaytaring:
{
  "analysis": "2-4 gapli umumiy baho",
  "recommendations": ["aniq, amaliy 3-5 ta maslahat"],
  "optimizedBudget": soʻmda raqam (zaxira va real narxlarni hisobga olgan holda),
  "riskFactors": ["2-4 ta xavf"]
}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });
    const text = (response.text ?? '').replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(text);
    return {
      status: 200,
      json: {
        analysis: String(parsed.analysis ?? '').trim() || 'Tahlil boʻsh qaytdi.',
        recommendations: toList(parsed.recommendations),
        optimizedBudget: toNumber(parsed.optimizedBudget, Math.round(totalBudget * 1.1)),
        riskFactors: toList(parsed.riskFactors),
      },
    };
  } catch (err) {
    console.error('AI tahlil xatosi:', err);
    return { status: 200, json: offlineAdvice(totalBudget, 'AI tahlili hozir javob bermadi.') };
  }
}
