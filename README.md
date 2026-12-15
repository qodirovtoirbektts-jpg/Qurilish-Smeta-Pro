# Qurilish Smeta Pro

Xona va bino o‘lchamlaridan kelib chiqib qurilish materiallari sarfi, narxi va umumiy smetasini hisoblovchi professional full-stack platforma.

## 📁 Papka va Fayllar Tuzilmasi

```text
project-name/
├── frontend/             # React + TypeScript UI
├── backend/              # Python + FastAPI backend
├── data/                 # Raw, processed datasets va litsenziya
├── ml/                   # ML cost adjustment notebooks va inference skriptlari
├── database/             # PostgreSQL schema.sql va ER diagramma
├── tests/                # Unit, API va ML testlari
├── docs/                 # TZ, algoritm va API hujjatlari
├── .env.example          # Sozlamalar namunasi
├── docker-compose.yml    # Docker orqali to'liq ishga tushirish
└── README.md
```

## 🚀 Ishga tushirish va Vercel-ga Publish qilish

### 1. Vercel orqali Frontend-ni Publish qilish (Deploy)
Loyihani Vercel-ga joylashtirish juda oson:
1. Loyihangizni GitHub repository'ga yuklang.
2. [Vercel](https://vercel.com) saytiga kiring va **"Add New Project"** tugmasini bosing.
3. GitHub repository'ni tanlang.
4. Build sozlamalari avtomatik aniqlanadi (`vercel.json` orqali):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. **"Deploy"** tugmasini bosing!

### 2. Docker orqali to'liq tizimni ishga tushirish:
```bash
docker-compose up --build
```

### 3. Manual ishga tushirish:
- **Backend:**
  ```bash
  cd backend
  pip install -r requirements.txt
  uvicorn app.main:app --reload --port 8000
  ```
- **Frontend:**
  ```bash
  cd frontend
  npm install
  npm run dev
  ```

## 🧪 Testlarni bajarish
```bash
pytest
```

## 📄 Litsenziya
MIT License
