export interface MaterialItem {
  id: string;
  name: string;
  category: 'devor' | 'pol' | 'shift' | 'pardoz' | 'umumiy';
  unit: string; // m2, m3, dona, qop, kg, litr, p.m.
  defaultPrice: number; // UZS
  consumptionNorm: number; // qancha sarflanishi (1 m2 yoki m3 ga)
  wastePercentage: number; // zaxira foizi (masalan 5% - 15%)
  description: string;
}

export interface RoomItem {
  id: string;
  name: string;
  length: number; // m
  width: number; // m
  height: number; // m
  doorsCount: number;
  doorWidth: number;
  doorHeight: number;
  windowsCount: number;
  windowWidth: number;
  windowHeight: number;
  selectedWorks: {
    brickwork: boolean;
    brickType?: string; // pishiq gʻisht, gazoblok
    plaster: boolean;
    finishing: boolean; // oboy / boʻyoq
    flooring: boolean;
    floorType: string; // laminat, kafel, linoleum
    ceiling: boolean;
    ceilingType: string; // gipsokarton, boʻyoq
  };
}

export interface SavedEstimate {
  id: string;
  title: string;
  date: string;
  totalArea: number;
  totalCost: number;
  roomsCount: number;
  rooms: RoomItem[];
  materials: {
    materialId: string;
    name: string;
    unit: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
}
