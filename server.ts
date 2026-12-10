import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini AI if API key is present
  const apiKey = process.env.GEMINIS_API_KEY || process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });

  // API endpoint for AI construction estimation & consultation
  app.post('/api/ai-estimate', async (req, res) => {
    try {
      const { projectDetails, totalArea, totalBudget, materialsList } = req.body;

      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'dummy-key') {
        // Return structured mock AI advice if key is not configured
        return res.json({
          analysis: "AI kaliti (GEMINI_API_KEY) sozlanmagan. Standart ekspert tahlili: Loyiha hajmi yaxshi hisoblangan. Zaxira foizini 10% ga oshirish tavsiya etiladi (ayniqsa g'isht va kafel ishlari uchun).",
          recommendations: [
            "Devor suvoqi uchun sifatli gipsli qorishmadan foydalanish vaqt va materialni tejaydi.",
            "Pol uchun gidroizolyatsiya qatlamini unutmaslik muhim.",
            "Materiallarni 10% zaxira bilan xarid qilish logistika xarajatlarini kamaytiradi."
          ],
          optimizedBudget: totalBudget * 1.08,
          riskFactors: ["Mavsumiy narx o'zgarishlari", "Transport xarajatlari"]
        });
      }

      const prompt = `
Siz professional qurilish muhandisi va smeta mutaxassisisiz. Quyidagi loyiha ma'lumotlarini tahlil qilib, o'zbek tilida professional maslahat, xavf-xatarlar, tejamkorlik tavsiyalari va optimallashtirilgan byudjetni taqdim eting.

Loyiha tafsilotlari:
- Tavsif: ${projectDetails || 'Standart turar-joy ta’mirlash/qurilish ishlari'}
- Umumiy Maydon: ${totalArea || 0} m²
- Dastlabki Hisoblangan Smeta: ${totalBudget || 0} UZS
- Asosiy Materiallar: ${JSON.stringify(materialsList || [])}

Quyidagi JSON formatda javob bering:
{
  "analysis": "Loyihaning umumiy tahlili va muhandislik bahosi",
  "recommendations": ["1-maslahat", "2-maslahat", "3-maslahat"],
  "optimizedBudget": 000000,
  "riskFactors": ["Xavf 1", "Xavf 2"]
}
Javob faqat to'g'ri JSON formatida bo'lsin.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const text = response.text || '';
      // Clean up markdown code blocks if any
      const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(jsonStr);

      res.json(parsed);
    } catch (error: any) {
      console.error('AI estimation error:', error);
      res.status(500).json({
        error: 'AI tahlilini bajarishda xatolik yuz berdi',
        details: error.message,
        analysis: "Tizim vaqtincha javob bermayapti. Birozdan so'ng urinib ko'ring.",
        recommendations: ["Materiallarni sertifikatlangan do'konlardan xarid qiling.", "Mutaxassis nazoratini o'rnating."],
        optimizedBudget: req.body?.totalBudget ? req.body.totalBudget * 1.1 : 0,
        riskFactors: ["Kutilmagan qo'shimcha xarajatlar"]
      });
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const PORT = process.env.PORT || 3000;
  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
