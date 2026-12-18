import { RoomItem, MaterialItem } from '../types';

export interface CalculationResult {
  totalFloorArea: number;
  totalWallArea: number;
  totalCeilingArea: number;
  totalVolume: number;
  materialsBreakdown: {
    materialId: string;
    name: string;
    category: string;
    unit: string;
    baseQuantity: number;
    wasteQuantity: number;
    totalQuantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
  grandTotal: number;
}

export function calculateEstimate(
  rooms: RoomItem[],
  materialsCatalog: MaterialItem[],
  globalWastePercent: number = 8
): CalculationResult {
  let totalFloorArea = 0;
  let totalWallArea = 0;
  let totalCeilingArea = 0;
  let totalVolume = 0;

  // Track raw quantities needed for each material ID
  const materialQuantities: { [key: string]: number } = {};

  rooms.forEach((room) => {
    const floorArea = room.length * room.width;
    const perimeter = 2 * (room.length + room.width);
    const grossWallArea = perimeter * room.height;
    
    // Deduct doors and windows
    const doorsArea = (room.doorsCount || 0) * (room.doorWidth || 0.9) * (room.doorHeight || 2.1);
    const windowsArea = (room.windowsCount || 0) * (room.windowWidth || 1.5) * (room.windowHeight || 1.4);
    const netWallArea = Math.max(0, grossWallArea - doorsArea - windowsArea);
    const ceilingArea = floorArea;
    const volume = floorArea * room.height;

    totalFloorArea += floorArea;
    totalWallArea += netWallArea;
    totalCeilingArea += ceilingArea;
    totalVolume += volume;

    // 1. Brickwork / Walls
    if (room.selectedWorks.brickwork) {
      const brickMatId = room.selectedWorks.brickType || 'mat_brick_pishiq';
      const mat = materialsCatalog.find(m => m.id === brickMatId);
      if (mat) {
        materialQuantities[brickMatId] = (materialQuantities[brickMatId] || 0) + (netWallArea * mat.consumptionNorm);
        
        // Also add cement and sand for brickwork mortar
        const cementMat = materialsCatalog.find(m => m.id === 'mat_cement');
        const sandMat = materialsCatalog.find(m => m.id === 'mat_qum');
        if (cementMat) {
          materialQuantities['mat_cement'] = (materialQuantities['mat_cement'] || 0) + (netWallArea * 0.12);
        }
        if (sandMat) {
          materialQuantities['mat_qum'] = (materialQuantities['mat_qum'] || 0) + (netWallArea * 0.2);
        }
      }
    }

    // 2. Plaster (Suvoq)
    if (room.selectedWorks.plaster) {
      const plasterMat = materialsCatalog.find(m => m.id === 'mat_plaster_gips');
      const gruntMat = materialsCatalog.find(m => m.id === 'mat_gruntovka');
      if (plasterMat) {
        materialQuantities['mat_plaster_gips'] = (materialQuantities['mat_plaster_gips'] || 0) + (netWallArea * plasterMat.consumptionNorm);
      }
      if (gruntMat) {
        materialQuantities['mat_gruntovka'] = (materialQuantities['mat_gruntovka'] || 0) + (netWallArea * gruntMat.consumptionNorm);
      }
    }

    // 3. Wall Finishing (Oboy / Boʻyoq)
    if (room.selectedWorks.finishing) {
      const shpatMat = materialsCatalog.find(m => m.id === 'mat_shpatlyovka');
      if (shpatMat) {
        materialQuantities['mat_shpatlyovka'] = (materialQuantities['mat_shpatlyovka'] || 0) + (netWallArea * shpatMat.consumptionNorm);
      }
      // Choose wallpaper or paint
      const wallpaperMat = materialsCatalog.find(m => m.id === 'mat_oboy');
      if (wallpaperMat) {
        materialQuantities['mat_oboy'] = (materialQuantities['mat_oboy'] || 0) + (netWallArea * wallpaperMat.consumptionNorm);
      }
    }

    // 4. Flooring (Pol)
    if (room.selectedWorks.flooring) {
      // Stiyajka
      const stiyajkaMat = materialsCatalog.find(m => m.id === 'mat_stiyajka_qorishma');
      if (stiyajkaMat) {
        materialQuantities['mat_stiyajka_qorishma'] = (materialQuantities['mat_stiyajka_qorishma'] || 0) + (floorArea * stiyajkaMat.consumptionNorm);
      }

      const floorType = room.selectedWorks.floorType || 'mat_laminat';
      const floorMat = materialsCatalog.find(m => m.id === floorType);
      if (floorMat) {
        materialQuantities[floorType] = (materialQuantities[floorType] || 0) + (floorArea * floorMat.consumptionNorm);
        if (floorType === 'mat_laminat') {
          const podlMat = materialsCatalog.find(m => m.id === 'mat_podlojiya');
          if (podlMat) {
            materialQuantities['mat_podlojiya'] = (materialQuantities['mat_podlojiya'] || 0) + (floorArea * podlMat.consumptionNorm);
          }
        }
      }

      // Plintus based on perimeter
      const plintusMat = materialsCatalog.find(m => m.id === 'mat_plintus');
      if (plintusMat) {
        const netPerimeter = Math.max(0, perimeter - (room.doorsCount * (room.doorWidth || 0.9)));
        materialQuantities['mat_plintus'] = (materialQuantities['mat_plintus'] || 0) + (netPerimeter / 2.5); // 2.5m per piece
      }
    }

    // 5. Ceiling (Shift)
    if (room.selectedWorks.ceiling) {
      const ceilingType = room.selectedWorks.ceilingType || 'mat_gipsokarton';
      if (ceilingType === 'mat_gipsokarton') {
        const gipsMat = materialsCatalog.find(m => m.id === 'mat_gipsokarton');
        const karkasMat = materialsCatalog.find(m => m.id === 'mat_karkas_profil');
        if (gipsMat) {
          materialQuantities['mat_gipsokarton'] = (materialQuantities['mat_gipsokarton'] || 0) + (ceilingArea * gipsMat.consumptionNorm);
        }
        if (karkasMat) {
          materialQuantities['mat_karkas_profil'] = (materialQuantities['mat_karkas_profil'] || 0) + (ceilingArea * karkasMat.consumptionNorm);
        }
      }
    }
  });

  let grandTotal = 0;
  const materialsBreakdown = Object.entries(materialQuantities).map(([matId, baseQty]) => {
    const mat = materialsCatalog.find(m => m.id === matId);
    const unitPrice = mat ? mat.defaultPrice : 10000;
    const wastePct = mat ? mat.wastePercentage : globalWastePercent;
    
    const wasteQty = baseQty * (wastePct / 100);
    const totalQty = Math.ceil((baseQty + wasteQty) * 100) / 100;
    const totalPrice = Math.round(totalQty * unitPrice);

    grandTotal += totalPrice;

    return {
      materialId: matId,
      name: mat ? mat.name : matId,
      category: mat ? mat.category : 'umumiy',
      unit: mat ? mat.unit : 'dona',
      baseQuantity: Math.round(baseQty * 100) / 100,
      wasteQuantity: Math.round(wasteQty * 100) / 100,
      totalQuantity: totalQty,
      unitPrice,
      totalPrice
    };
  });

  return {
    totalFloorArea: Math.round(totalFloorArea * 100) / 100,
    totalWallArea: Math.round(totalWallArea * 100) / 100,
    totalCeilingArea: Math.round(totalCeilingArea * 100) / 100,
    totalVolume: Math.round(totalVolume * 100) / 100,
    materialsBreakdown,
    grandTotal
  };
}
