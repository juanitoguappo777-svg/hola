/**
 * 3D Horror Complex Map (Grid Coordinates)
 * 1 = Wall, 0 = Corridor, 2 = Door (Requires Key 1), 3 = Door (Requires Key 2), 4 = Exit Door (Requires Key 3)
 */

export const MAP_SIZE = 16;
export const CELL_SIZE = 4; // Each grid cell is 4x4 units in Three.js space

export const MAZE_GRID: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1], // (1,1) = Safe Room / Start
  [1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1],
  [1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 0, 1, 1, 2, 1, 1, 0, 1, 1, 1, 0, 1], // 2 = Door with Key 1
  [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1],
  [1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 3, 1, 1, 0, 1], // 3 = Door with Key 2
  [1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 4, 0, 1], // 4 = Final Escape Door (Key 3)
  [1, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export interface ItemSpawn {
  id: string;
  type: 'key1' | 'key2' | 'key3' | 'battery' | 'medkit' | 'note';
  name: string;
  gridX: number;
  gridZ: number;
  collected: boolean;
  color: number;
}

export const INITIAL_ITEMS: ItemSpawn[] = [
  { id: 'bat_1', type: 'battery', name: 'Batería de Litio', gridX: 3, gridZ: 1, collected: false, color: 0xffaa00 },
  { id: 'key_1', type: 'key1', name: 'Llave de Bronce', gridX: 1, gridZ: 5, collected: false, color: 0xd4af37 },
  { id: 'med_1', type: 'medkit', name: 'Sedante / Botiquín', gridX: 7, gridZ: 3, collected: false, color: 0x00ff88 },
  { id: 'bat_2', type: 'battery', name: 'Batería de Litio', gridX: 14, gridZ: 3, collected: false, color: 0xffaa00 },
  { id: 'key_2', type: 'key2', name: 'Llave de Plata', gridX: 9, gridZ: 7, collected: false, color: 0xcccccc },
  { id: 'med_2', type: 'medkit', name: 'Sedante / Botiquín', gridX: 3, gridZ: 9, collected: false, color: 0x00ff88 },
  { id: 'bat_3', type: 'battery', name: 'Batería de Litio', gridX: 14, gridZ: 9, collected: false, color: 0xffaa00 },
  { id: 'key_3', type: 'key3', name: 'Llave Maestra de Escape', gridX: 13, gridZ: 11, collected: false, color: 0xff3333 },
  { id: 'note_1', type: 'note', name: 'Diario de Investigación', gridX: 1, gridZ: 3, collected: false, color: 0x88ccff },
];

export interface MonsterEntity {
  id: 'bonnie' | 'screamer' | 'ibai';
  name: string;
  alias: string;
  image: string;
  x: number;
  z: number;
  speed: number;
  aggroDistance: number;
  jumpscareDistance: number;
  patrolPoints: { x: number; z: number }[];
  currentPatrolIdx: number;
  state: 'patrol' | 'chase' | 'cooldown';
  cooldownTimer: number;
}

export const INITIAL_MONSTERS: MonsterEntity[] = [
  {
    id: 'bonnie',
    name: 'Bonnie Poseído',
    alias: 'El Animatrónico del Pasillo',
    image: '/assets/aistudio/Captura_de_pantalla_2026-11-25_204814_b4f3973d.png',
    x: 6 * CELL_SIZE + CELL_SIZE / 2,
    z: 3 * CELL_SIZE + CELL_SIZE / 2,
    speed: 2.8,
    aggroDistance: 12,
    jumpscareDistance: 2.2,
    patrolPoints: [
      { x: 6 * CELL_SIZE, z: 3 * CELL_SIZE },
      { x: 10 * CELL_SIZE, z: 3 * CELL_SIZE },
      { x: 10 * CELL_SIZE, z: 7 * CELL_SIZE },
      { x: 6 * CELL_SIZE, z: 7 * CELL_SIZE },
    ],
    currentPatrolIdx: 0,
    state: 'patrol',
    cooldownTimer: 0,
  },
  {
    id: 'screamer',
    name: 'El Espectro de la Gorra',
    alias: 'El Aullador de las Sombras',
    image: '/assets/aistudio/Captura_de_pantalla_2026-11-27_195936_4b09077f.png',
    x: 2 * CELL_SIZE + CELL_SIZE / 2,
    z: 9 * CELL_SIZE + CELL_SIZE / 2,
    speed: 3.4,
    aggroDistance: 10,
    jumpscareDistance: 2.2,
    patrolPoints: [
      { x: 2 * CELL_SIZE, z: 9 * CELL_SIZE },
      { x: 4 * CELL_SIZE, z: 9 * CELL_SIZE },
      { x: 4 * CELL_SIZE, z: 13 * CELL_SIZE },
      { x: 2 * CELL_SIZE, z: 13 * CELL_SIZE },
    ],
    currentPatrolIdx: 0,
    state: 'patrol',
    cooldownTimer: 0,
  },
  {
    id: 'ibai',
    name: 'El Titán Devorador',
    alias: 'Ibai del Abismo',
    image: '/assets/aistudio/Captura_de_pantalla_2026-10-01_175240_28221b3b.png',
    x: 10 * CELL_SIZE + CELL_SIZE / 2,
    z: 11 * CELL_SIZE + CELL_SIZE / 2,
    speed: 3.0,
    aggroDistance: 14,
    jumpscareDistance: 2.5,
    patrolPoints: [
      { x: 10 * CELL_SIZE, z: 11 * CELL_SIZE },
      { x: 14 * CELL_SIZE, z: 11 * CELL_SIZE },
      { x: 14 * CELL_SIZE, z: 14 * CELL_SIZE },
      { x: 10 * CELL_SIZE, z: 14 * CELL_SIZE },
    ],
    currentPatrolIdx: 0,
    state: 'patrol',
    cooldownTimer: 0,
  },
];
