# Qurilish Smeta Pro

Xonalarning oʻlchamlaridan qurilish va taʼmir materiallari sarfi, narxi va umumiy smetasini hisoblaydigan ilova.

## Imkoniyatlar

- Xonalar: uzunlik, en, balandlik, eshik va derazalar, pol, shift va devor ishlari turi.
- Smeta: har bir material boʻyicha miqdor (zaxira foizi bilan), birlik narxi va jami summa. CSV qilib yuklab olish mumkin.
- Materiallar katalogi: narxlarni oʻzgartirish mumkin, hisob darhol yangilanadi.
- Saqlangan smetalar — brauzer xotirasida.
- AI tahlili (Gemini): smetani koʻrib chiqib, maslahat, xavflar va zaxira bilan byudjet beradi. Kalit sozlanmagan boʻlsa, «bu AI tahlili emas» degan belgi bilan umumiy maslahatlar chiqadi.

## Ishga tushirish

Node.js 20.19 yoki undan yangi versiya kerak.

```bash
npm install
cp .env.example .env    # ixtiyoriy: GEMINI_API_KEY
npm run dev             # http://localhost:3000
```

`npm run build` — dist papkasiga build, `npm start` — dist papkasidan ishga tushirish, `npm run lint` — tiplarni tekshirish.

## Tuzilishi

- `src/` — React ilova (Vite, Tailwind): kalkulyator `src/utils/calculator.ts`, katalog `src/data`
- `lib/estimateService.ts` — Gemini bilan smeta tahlili
- `api/ai-estimate.ts` — Vercel serverless funksiyasi
- `server.ts` — lokal ishga tushirish uchun Express server
- `backend/`, `ml/`, `database/`, `tests/`, `docs/` — kelajakdagi FastAPI backend va ML modeli uchun boshlangʻich fayllar va hujjatlar. Hozirgi ilova ularsiz ishlaydi.

## Vercelʼga joylash

Repo ildizini tanlang (Root Directory boʻsh), Framework — Vite; qolgani `vercel.json` faylida. AI tahlili uchun Environment Variables boʻlimiga `GEMINI_API_KEY` qoʻshing.
