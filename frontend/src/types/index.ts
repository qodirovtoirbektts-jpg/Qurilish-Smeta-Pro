export interface MaterialItem {
  id: string;
  name: string;
  category: 'devor' | 'pol' | 'shift' | 'pardoz' | 'umumiy';
  unit: string;
  defaultPrice: number;
  consumptionNorm: number;
  wastePercentage: number;
  description: string;
}

export interface RoomItem {
  id: string;
  name: string;
  length: number;
  width: number;
  height: number;
  doorsCount: number;
  doorWidth: number;
  doorHeight: number;
  windowsCount: number;
  windowWidth: number;
  windowHeight: number;
  selectedWorks: {
    brickwork: boolean;
    brickType?: string;
    plaster: boolean;
    finishing: boolean;
    flooring: boolean;
    floorType: string;
    ceiling: boolean;
    ceilingType: string;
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
