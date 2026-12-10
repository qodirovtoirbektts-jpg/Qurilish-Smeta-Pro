import { RoomItem } from '../types';

export const INITIAL_ROOMS: RoomItem[] = [
  {
    id: 'room_1',
    name: 'Mehmonxona (Гостиная)',
    length: 5.5,
    width: 4.0,
    height: 3.0,
    doorsCount: 1,
    doorWidth: 0.9,
    doorHeight: 2.1,
    windowsCount: 1,
    windowWidth: 1.8,
    windowHeight: 1.5,
    selectedWorks: {
      brickwork: false,
      brickType: 'mat_brick_pishiq',
      plaster: true,
      finishing: true, // oboy
      flooring: true,
      floorType: 'mat_laminat',
      ceiling: true,
      ceilingType: 'mat_gipsokarton'
    }
  },
  {
    id: 'room_2',
    name: 'Yotoqxona (Спальня)',
    length: 4.0,
    width: 3.5,
    height: 3.0,
    doorsCount: 1,
    doorWidth: 0.8,
    doorHeight: 2.1,
    windowsCount: 1,
    windowWidth: 1.5,
    windowHeight: 1.4,
    selectedWorks: {
      brickwork: false,
      brickType: 'mat_brick_pishiq',
      plaster: true,
      finishing: true,
      flooring: true,
      floorType: 'mat_laminat',
      ceiling: true,
      ceilingType: 'mat_gipsokarton'
    }
  },
  {
    id: 'room_3',
    name: 'Oshxona (Кухня)',
    length: 3.5,
    width: 3.0,
    height: 3.0,
    doorsCount: 1,
    doorWidth: 0.8,
    doorHeight: 2.1,
    windowsCount: 1,
    windowWidth: 1.2,
    windowHeight: 1.4,
    selectedWorks: {
      brickwork: false,
      brickType: 'mat_brick_pishiq',
      plaster: true,
      finishing: true, // bo'yoq
      flooring: true,
      floorType: 'mat_kafel',
      ceiling: true,
      ceilingType: 'mat_gipsokarton'
    }
  }
];
