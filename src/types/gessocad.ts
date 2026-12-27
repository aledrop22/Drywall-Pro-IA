import { PlacaType, Room } from '../types';

export type GessoCadSyncStatus = 'local' | 'pending' | 'synced';

export interface LedPreset {
  id: string;
  label: string;
  tempK: number;
  hex: string;
}

export const LED_PRESETS: LedPreset[] = [
  { id: 'warm', label: '3000K Quente', tempK: 3000, hex: '#ffd28a' },
  { id: 'neutral', label: '4000K Neutra', tempK: 4000, hex: '#fff4dc' },
  { id: 'cool', label: '6000K Fria', tempK: 6000, hex: '#dbeafe' },
];

export const BOARD_SIZE_PRESETS = [
  { id: '120x180', label: '1,20 × 1,80 m', width: 1.2, length: 1.8 },
  { id: '120x240', label: '1,20 × 2,40 m', width: 1.2, length: 2.4 },
  { id: '120x300', label: '1,20 × 3,00 m', width: 1.2, length: 3.0 },
];

export interface GessoCadProject {
  id: string;
  roomId?: string;
  nomeComodo: string;
  largura: number;
  comprimento: number;
  peDireito: number;
  rebaixo: number;
  larguraSanca: number;
  ledAtivo: boolean;
  corLed: string;
  ledIntensidade: number;
  ledTemperaturaK: number;
  placaType: PlacaType;
  placaLargura: number;
  placaComprimento: number;
  margemPerda: number;
  precoPorM2: number;
  espacamentoF47Cm: 40 | 60;
  mostrarParedes: boolean;
  mostrarGradeF47: boolean;
  mostrarLaje: boolean;
  possuiTabica: boolean;
  opacidadePlanta: number;
  atualizadoEm: string;
}

export interface GessoCadBoardPiece {
  id: string;
  label: string;
  row: number;
  col: number;
  xStart: number; // along width (m)
  yStart: number; // along length (m)
  pieceW: number;
  pieceL: number;
  isFull: boolean;
  staggered: boolean;
}

export interface GessoCadCalculation {
  areaForro: number;
  areaComPerda: number;
  areaPlaca: number;
  qtdPlacasComPerda: number;
  boardPieces: GessoCadBoardPiece[];
  fullBoardsCount: number;
  cutBoardsCount: number;
  cutsList: GessoCadBoardPiece[];
  perimetro: number;
  tabicaBarras3m: number;
  perimetroInternoSanca: number;
  f47Linhas: number;
  f47MetrosTotais: number;
  tirantesQtd: number;
  parafusosTA25: number;
  parafusosTAP13: number;
  fitaMetros: number;
  massaKg: number;
  valorTotalEstimado: number;
  effectiveSancaWidth: number;
  alturaForro: number;
}

export function sanitizeProjectId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  return cleaned.length > 0 ? cleaned : 'gessocad_default';
}

export function createDefaultProjectFromRoom(room: Room): GessoCadProject {
  const id = sanitizeProjectId(`gcad_${room.id}`);
  const width = clampNumber(room.widthM && room.widthM > 0 ? room.widthM : 4.0, 0.8, 30);
  const length = clampNumber(room.lengthM && room.lengthM > 0 ? room.lengthM : 5.0, 0.8, 30);
  const height = clampNumber(room.wallHeightM && room.wallHeightM >= 2.0 ? room.wallHeightM : 2.7, 2.0, 8.0);
  const maxSanca = Math.min(width, length) * 0.35;

  return {
    id,
    roomId: room.id,
    nomeComodo: (room.name || 'Ambiente Drywall').slice(0, 120),
    largura: round2(width),
    comprimento: round2(length),
    peDireito: round2(height),
    rebaixo: 0.15,
    larguraSanca: round2(clampNumber(0.4, 0.15, Math.max(0.15, maxSanca))),
    ledAtivo: true,
    corLed: '#ffd28a',
    ledIntensidade: 1.5,
    ledTemperaturaK: 3000,
    placaType: room.placaType || 'ST',
    placaLargura: clampNumber(room.placaWidthM || 1.2, 0.6, 2.4),
    placaComprimento: clampNumber(room.placaLengthM || 2.4, 1.2, 3.6),
    margemPerda: clampNumber(room.wasteMarginPercent ?? 10, 0, 40),
    precoPorM2: 95,
    espacamentoF47Cm: 60,
    mostrarParedes: true,
    mostrarGradeF47: true,
    mostrarLaje: true,
    possuiTabica: room.hasTabica !== false,
    opacidadePlanta: 0.4,
    atualizadoEm: new Date().toISOString(),
  };
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateGessoCad(project: GessoCadProject): GessoCadCalculation {
  const W = clampNumber(project.largura, 0.5, 50);
  const L = clampNumber(project.comprimento, 0.5, 50);
  const H = clampNumber(project.peDireito, 2.0, 12);
  const rebaixo = clampNumber(project.rebaixo, 0.03, Math.min(1.5, H - 1.5));
  const maxSanca = Math.max(0.1, Math.min(W, L) / 2 - 0.15);
  const effectiveSancaWidth = round2(clampNumber(project.larguraSanca, 0.1, maxSanca));

  const pw = clampNumber(project.placaLargura, 0.3, 3.0);
  const pl = clampNumber(project.placaComprimento, 0.3, 5.0);
  const areaPlaca = pw * pl;
  const areaForro = W * L;
  const areaComPerda = areaForro * (1 + clampNumber(project.margemPerda, 0, 50) / 100);
  const qtdPlacasComPerda = Math.ceil(areaComPerda / areaPlaca);

  // Staggered 50% bond pagination along the board length (rows run across width, offset on odd rows)
  const boardPieces: GessoCadBoardPiece[] = [];
  const rows = Math.max(1, Math.ceil(L / pw));
  let fullBoardsCount = 0;
  let cutBoardsCount = 0;
  let pieceIdx = 1;

  for (let r = 0; r < rows; r++) {
    const yStart = r * pw;
    const yEnd = Math.min(L, (r + 1) * pw);
    const pieceW = round2(yEnd - yStart);
    if (pieceW <= 0.005) continue;

    // Stagger odd rows by half board length (amarração desencontrada 50%)
    const isOddRow = r % 2 === 1;
    const firstLen = isOddRow ? pl / 2 : pl;
    let xCursor = 0;
    let col = 1;

    while (xCursor < W - 0.005) {
      const targetLen = col === 1 ? firstLen : pl;
      const xEnd = Math.min(W, xCursor + targetLen);
      const pieceL = round2(xEnd - xCursor);
      const isFull = Math.abs(pieceW - pw) < 0.03 && Math.abs(pieceL - pl) < 0.03;

      if (isFull) fullBoardsCount++;
      else cutBoardsCount++;

      boardPieces.push({
        id: `gc_p_${r}_${col}`,
        label: `P${pieceIdx}`,
        row: r + 1,
        col,
        xStart: round2(xCursor),
        yStart: round2(yStart),
        pieceW,
        pieceL,
        isFull,
        staggered: isOddRow,
      });

      xCursor = xEnd;
      col++;
      pieceIdx++;
    }
  }

  const cutsList = boardPieces.filter((p) => !p.isFull);
  const perimetro = round2(2 * (W + L));
  const tabicaBarras3m = project.possuiTabica ? Math.ceil(perimetro / 3) : 0;
  const innerW = Math.max(0, W - effectiveSancaWidth * 2);
  const innerL = Math.max(0, L - effectiveSancaWidth * 2);
  const perimetroInternoSanca = round2(2 * (innerW + innerL));

  // Structural profiles F47 spaced perpendicular to boards (along L)
  const spacingM = project.espacamentoF47Cm === 40 ? 0.4 : 0.6;
  const f47Linhas = Math.floor(L / spacingM) + 1;
  const f47MetrosTotais = round2(f47Linhas * W * 1.05);

  const tirantesPorLinha = Math.floor(W / 0.9) + 1;
  const tirantesQtd = f47Linhas * tirantesPorLinha;

  const parafusosTA25 = Math.round(areaForro * 14);
  const parafusosTAP13 = Math.round(tirantesQtd * 2 + (project.possuiTabica ? perimetro * 3 : 0));
  const fitaMetros = Math.ceil(areaForro * 1.6);
  const massaKg = Math.ceil(areaForro * 0.55);

  const valorTotalEstimado = round2(areaComPerda * clampNumber(project.precoPorM2, 0, 10000));

  return {
    areaForro: round2(areaForro),
    areaComPerda: round2(areaComPerda),
    areaPlaca: round2(areaPlaca),
    qtdPlacasComPerda,
    boardPieces,
    fullBoardsCount,
    cutBoardsCount,
    cutsList,
    perimetro,
    tabicaBarras3m,
    perimetroInternoSanca,
    f47Linhas,
    f47MetrosTotais,
    tirantesQtd,
    parafusosTA25,
    parafusosTAP13,
    fitaMetros,
    massaKg,
    valorTotalEstimado,
    effectiveSancaWidth,
    alturaForro: round2(H - rebaixo),
  };
}

export function getBoardColorPalette(placaType: PlacaType) {
  switch (placaType) {
    case 'RU':
      return {
        label: 'RU Verde (Úmida)',
        hex3d: 0x9cd8b4,
        fill2d: '#d1fae5',
        stroke2d: '#059669',
        text2d: '#065f46',
      };
    case 'RF':
      return {
        label: 'RF Rosa (Fogo)',
        hex3d: 0xf4b6c2,
        fill2d: '#ffe4e6',
        stroke2d: '#e11d48',
        text2d: '#9f1239',
      };
    case 'Performa':
      return {
        label: 'Performa (Acústica)',
        hex3d: 0xcab8f2,
        fill2d: '#f3e8ff',
        stroke2d: '#7c3aed',
        text2d: '#5b21b6',
      };
    case 'Cimentícia':
      return {
        label: 'Cimentícia',
        hex3d: 0x94a3b8,
        fill2d: '#e2e8f0',
        stroke2d: '#475569',
        text2d: '#1e293b',
      };
    default:
      return {
        label: 'ST Branca (Padrão)',
        hex3d: 0xe6e8ec,
        fill2d: '#f1f5f9',
        stroke2d: '#64748b',
        text2d: '#334155',
      };
  }
}
