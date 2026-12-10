# API Dokumentatsiyasi (`api.md`)

FastAPI backend quyidagi asosiy endpointlarni taqdim etadi:

### 1. Materiallar katalogini olish
- **GET** `/api/v1/materials`
- **Javob:** Barcha mavjud materiallar, ularning narxi va sarf me'yori ro'yxati.

### 2. Smeta hisoblash
- **POST** `/api/v1/calculate`
- **Body:** `CalculationRequest` (loyiha nomi, xonalar ro'yxati, global zaxira foizi).
- **Javob:** `CalculationResponse` (maydonlar, materiallar parchalanishi, umumiy va ML tuzatilgan smeta).

### 3. CSV eksport
- **POST** `/api/v1/export/csv`
- **Body:** `CalculationRequest`
- **Javob:** `.csv` fayl ko'rinishidagi hisobot.
