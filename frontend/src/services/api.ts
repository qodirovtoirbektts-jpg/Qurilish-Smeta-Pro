const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export async function fetchMaterialsCatalog() {
  try {
    const res = await fetch(`${API_BASE_URL}/materials`);
    if (!res.ok) throw new Error('Backend ulanishida xatolik');
    return await res.json();
  } catch (e) {
    console.warn('Backend ishlamayapti, lokal maʼlumotlar ishlatilmoqda', e);
    return null;
  }
}
