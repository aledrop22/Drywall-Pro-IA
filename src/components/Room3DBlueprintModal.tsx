import React, { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { 
  X, 
  Ruler, 
  Eye, 
  Layers, 
  Box, 
  Printer, 
  Download, 
  Maximize2, 
  Sparkles, 
  RotateCw, 
  Grid, 
  Scissors, 
  CheckCircle2, 
  HardHat, 
  ShieldCheck, 
  Info, 
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Sliders,
  Copy,
  Check,
  Compass,
  Building2
} from 'lucide-react';
import { Room, ServiceType, PlacaType } from '../types';

// Three.js só é baixado quando a aba 3D é aberta
const GessoCadStudio = lazy(() =>
  import('./gessocad/GessoCadStudio').then((m) => ({ default: m.GessoCadStudio }))
);

interface Room3DBlueprintModalProps {
  room: Room | null;
  isOpen: boolean;
  onClose: () => void;
  allRooms?: Room[];
  companyName?: string;
}

export const Room3DBlueprintModal: React.FC<Room3DBlueprintModalProps> = ({
  room: initialRoom,
  isOpen,
  onClose,
  allRooms = [],
  companyName = 'Gesso & Drywall Pro'
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(initialRoom?.id || '');
  const [viewTab, setViewTab] = useState<'planta_2d' | 'corte_3d' | 'perfil_corte' | 'visao_tecnico' | 'gessocad_3d'>('planta_2d');
  
  // 3D Controls
  const [rotationAnglePreset, setRotationAnglePreset] = useState<'iso' | 'front' | 'top'>('iso');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showFasteners, setShowFasteners] = useState<boolean>(true);
  const [showStructureGrid, setShowStructureGrid] = useState<boolean>(true);
  const [showWalls, setShowWalls] = useState<boolean>(true);
  const [isTechnicianOnlyView, setIsTechnicianOnlyView] = useState<boolean>(false);
  const [copiedTechLink, setCopiedTechLink] = useState<boolean>(false);

  // Profile F47 Spacing (40cm or 60cm center to center)
  const [profileSpacingCm, setProfileSpacingCm] = useState<number>(60); // 60cm standard for drywall ceiling

  const modalRef = useRef<HTMLDivElement>(null);

  // Sync selected room when prop initialRoom changes
  useEffect(() => {
    if (initialRoom?.id) {
      setSelectedRoomId(initialRoom.id);
    }
  }, [initialRoom?.id]);

  // Active room selection
  const currentRoom = allRooms.find(r => r.id === selectedRoomId) || initialRoom;

  if (!isOpen || !currentRoom) return null;

  // Geometry calculations (strictly dynamic for selected room!)
  const L = currentRoom.lengthM && currentRoom.lengthM > 0 ? currentRoom.lengthM : 4.0; // Comprimento (m)
  const W = currentRoom.widthM && currentRoom.widthM > 0 ? currentRoom.widthM : 3.5;   // Largura (m)
  const Area = currentRoom.areaM2 || Math.round((L * W) * 100) / 100;
  const H = currentRoom.wallHeightM || 2.70; // Pé Direito (m)
  const Perim = currentRoom.perimeterM || Math.round(2 * (L + W) * 100) / 100;

  // Placa dimensions
  const bw = currentRoom.placaWidthM || 1.20;
  const bl = currentRoom.placaLengthM || 2.40;
  const boardArea = bw * bl; // 2.88 m²

  // Calculate Grid for Boards
  const cols = Math.max(1, Math.ceil(W / bw));
  const rows = Math.max(1, Math.ceil(L / bl));

  // Full boards vs cuts
  let fullBoardsCount = 0;
  let cutBoardsCount = 0;
  
  const boardGrid = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const xStart = c * bw;
      const yStart = r * bl;
      const xEnd = Math.min(W, (c + 1) * bw);
      const yEnd = Math.min(L, (r + 1) * bl);
      const pieceW = Math.round((xEnd - xStart) * 100) / 100;
      const pieceL = Math.round((yEnd - yStart) * 100) / 100;
      const isFull = Math.abs(pieceW - bw) < 0.05 && Math.abs(pieceL - bl) < 0.05;

      if (isFull) fullBoardsCount++;
      else cutBoardsCount++;

      // Staggered offset for row offset (amarração desencontrada de 1.20m)
      const offset = (r % 2 === 1) ? bw / 2 : 0;

      boardGrid.push({
        id: `b_${r}_${c}`,
        row: r + 1,
        col: c + 1,
        xStart,
        yStart,
        pieceW,
        pieceL,
        isFull,
        offset,
        label: `Placa ${r * cols + c + 1}`
      });
    }
  }

  // Structural Math
  const spacingM = profileSpacingCm / 100; // 0.60m ou 0.40m
  const f47LinesCount = Math.floor(L / spacingM) + 1;
  const f47TotalMeters = Math.round(f47LinesCount * W * 1.05 * 10) / 10;
  
  // Tirantes / Reguladores every 0.90m along profiles
  const tirantesPerLine = Math.floor(W / 0.90) + 1;
  const totalTirantes = f47LinesCount * tirantesPerLine;

  // Screws
  const totalScrewsTA25 = Math.round(Area * 14); // ~14 parafusos por m²
  const totalScrewsTAP13 = Math.round(totalTirantes * 2 + Perim * 3); // ~2 parafusos por tirante + tabica

  // Waste calculation
  const calculatedPlacasNeeded = currentRoom.calculatedPlacasCount || Math.ceil((Area * (1 + (currentRoom.wasteMarginPercent || 10) / 100)) / boardArea);
  const wastePercent = currentRoom.wasteMarginPercent || 10;
  const wasteAreaM2 = Math.round((calculatedPlacasNeeded * boardArea - Area) * 100) / 100;

  // Board color styling by type
  const getPlacaColorClass = (type: PlacaType) => {
    switch (type) {
      case 'RU':
        return {
          bg: 'bg-emerald-100',
          border: 'border-emerald-500',
          text: 'text-emerald-900',
          stroke: '#059669',
          fill: '#d1fae5',
          fillCut: '#a7f3d0',
          fill3d: '#86efac',
          side3d: '#4ade80'
        };
      case 'RF':
        return {
          bg: 'bg-rose-100',
          border: 'border-rose-400',
          text: 'text-rose-900',
          stroke: '#e11d48',
          fill: '#ffe4e6',
          fillCut: '#fecdd3',
          fill3d: '#fca5a5',
          side3d: '#f87171'
        };
      case 'Performa':
        return {
          bg: 'bg-purple-100',
          border: 'border-purple-500',
          text: 'text-purple-900',
          stroke: '#7c3aed',
          fill: '#f3e8ff',
          fillCut: '#e9d5ff',
          fill3d: '#d8b4fe',
          side3d: '#c084fc'
        };
      default: // ST
        return {
          bg: 'bg-slate-100',
          border: 'border-slate-400',
          text: 'text-slate-900',
          stroke: '#64748b',
          fill: '#f1f5f9',
          fillCut: '#e2e8f0',
          fill3d: '#cbd5e1',
          side3d: '#94a3b8'
        };
    }
  };

  const placaStyle = getPlacaColorClass(currentRoom.placaType);

  const handlePrintBlueprint = () => {
    window.print();
  };

  const handleCopyTechLink = () => {
    const techSummary = `
FICHA TÉCNICA DE MONTAGEM - ${companyName.toUpperCase()}
=====================================================
AMBIENTE: ${currentRoom.name}
DIMENSÕES: ${L}m (comp) x ${W}m (larg) | Área: ${Area} m²
PÉ DIREITO: ${H.toFixed(2)}m | Perímetro: ${Perim}m
FORRO: ${currentRoom.serviceType.toUpperCase()} | PLACA: ${currentRoom.placaType}
-----------------------------------------------------
QUANTITATIVO DE MATERIAIS PARA ESTE CÔMODO:
- Placas Drywall ${currentRoom.placaType}: ${calculatedPlacasNeeded} unidades (1.20 x 2.40m)
- Perfis Metálicos F47: ${f47TotalMeters} metros (${f47LinesCount} linhas a cada ${profileSpacingCm}cm)
- Tirantes / Reguladores F530: ${totalTirantes} conjuntos
- Tabica Perimetral Branca: ${currentRoom.hasTabica ? `${Math.ceil(Perim / 3)} barras (${Perim}m)` : 'Não aplicada'}
- Parafusos TA25 Gesso: ${totalScrewsTA25} unidades
- Parafusos TAP13 Metal: ${totalScrewsTAP13} unidades
- Fita Papel Microperfurada: ${Math.ceil(Area * 1.6)} metros
- Massa Drywall: ${Math.ceil(Area * 0.55)} kg
=====================================================
Norma ABNT NBR 15758 | Projeto Gerado por GessoPro
`.trim();

    navigator.clipboard.writeText(techSummary);
    setCopiedTechLink(true);
    setTimeout(() => setCopiedTechLink(false), 3000);
  };

  // ISOMETRIC 3D CAD ENGINE MATHEMATICS
  // Converts (x, y, z) in meters to SVG screen coordinates (sx, sy)
  const getIsoCoords = (xM: number, yM: number, zM: number) => {
    // Normalization scale factor
    const maxDim = Math.max(L, W, H, 3.5);
    const scale = 220 / maxDim;

    // Center offset
    const cx = 0;
    const cy = 30;

    let isoX = 0;
    let isoY = 0;

    if (rotationAnglePreset === 'iso') {
      // Standard 30° Isometric CAD projection
      const cos30 = 0.866;
      const sin30 = 0.5;
      isoX = cx + (xM - yM) * cos30 * scale;
      isoY = cy + (xM + yM) * sin30 * scale - zM * scale * 0.85;
    } else if (rotationAnglePreset === 'front') {
      // Frontal CAD elevation (Y-Z view)
      isoX = cx + (yM - W / 2) * scale * 1.3;
      isoY = cy + (H - zM) * scale * 1.1 - 20;
    } else {
      // Top-down isometric perspective (X-Y view)
      const cos20 = 0.94;
      const sin20 = 0.34;
      isoX = cx + (xM - yM) * cos20 * scale;
      isoY = cy + (xM + yM) * sin20 * scale * 0.6 - zM * scale * 0.3;
    }

    return { x: Math.round(isoX * 10) / 10, y: Math.round(isoY * 10) / 10 };
  };

  // Helper to construct SVG polygon path from array of 3D points
  const pointsToSvgPath = (pts3D: Array<[number, number, number]>) => {
    return pts3D
      .map((pt, i) => {
        const { x, y } = getIsoCoords(pt[0], pt[1], pt[2]);
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ') + ' Z';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
      <div 
        ref={modalRef}
        className={`bg-white rounded-3xl shadow-2xl border border-slate-200 w-full ${viewTab === 'gessocad_3d' ? 'max-w-6xl' : 'max-w-5xl'} overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:border-none print:rounded-none transition-[max-width] duration-200`}
      >
        
        {/* HEADER */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex items-center justify-between border-b border-slate-800 shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/20 rounded-2xl border border-indigo-400/30 text-indigo-400 shrink-0">
              <Box className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black tracking-tight">Desenho Técnico 3D & Esquema de Montagem</h2>
                <span className="px-2.5 py-0.5 bg-indigo-500/30 text-indigo-300 text-[10px] font-black uppercase tracking-wider rounded-md border border-indigo-400/30">
                  Norma ABNT NBR 15758
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                Planta de Placas, Corte Longitudinal, Perfis F47 e Quantitativo de Fixadores
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Room Selector Dropdown */}
            {allRooms.length > 1 && (
              <select
                value={currentRoom.id}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-xs font-bold text-white rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-400"
              >
                {allRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.lengthM}x{r.widthM}m = {r.areaM2}m²)
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={handlePrintBlueprint}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-colors text-xs font-bold flex items-center gap-1.5"
              title="Imprimir Desenho Técnico"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Imprimir Planta</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* MODO TÉCNICO BAR (SOMENTE QUANTITATIVO) */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3 text-xs shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 flex items-center gap-1">
              <HardHat className="w-4 h-4 text-indigo-600" />
              <span>Ambiente: <span className="text-indigo-900 font-black">{currentRoom.name}</span></span>
            </span>
            <span className="text-slate-400">|</span>
            <span className="font-mono text-slate-700 font-bold">
              {L}m x {W}m = <strong className="text-emerald-800">{Area} m²</strong> (Pé Direito: {H.toFixed(2)}m)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsTechnicianOnlyView(!isTechnicianOnlyView)}
              className={`px-3 py-1 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
                isTechnicianOnlyView 
                  ? 'bg-amber-600 text-white shadow-xs' 
                  : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isTechnicianOnlyView ? 'Modo Técnico (Preços Ocultos)' : 'Modo Instalador (Sem Preço)'}</span>
            </button>
          </div>
        </div>

        {/* TABS SELECTOR */}
        <div className="flex items-center gap-1 px-4 sm:px-6 pt-3 bg-slate-50 border-b border-slate-200 shrink-0 overflow-x-auto print:hidden">
          <button
            onClick={() => setViewTab('planta_2d')}
            className={`py-2.5 px-4 font-extrabold text-xs flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              viewTab === 'planta_2d'
                ? 'border-indigo-600 text-indigo-900 bg-white shadow-2xs rounded-t-xl'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Grid className="w-4 h-4 text-indigo-600" />
            <span>1. Planta de Placas 2D (Paginação)</span>
          </button>

          <button
            onClick={() => setViewTab('corte_3d')}
            className={`py-2.5 px-4 font-extrabold text-xs flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              viewTab === 'corte_3d'
                ? 'border-indigo-600 text-indigo-900 bg-white shadow-2xs rounded-t-xl'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Box className="w-4 h-4 text-indigo-600" />
            <span>2. Vista Isométrica 3D (Laje e Estrutura)</span>
          </button>

          <button
            onClick={() => setViewTab('perfil_corte')}
            className={`py-2.5 px-4 font-extrabold text-xs flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              viewTab === 'perfil_corte'
                ? 'border-indigo-600 text-indigo-900 bg-white shadow-2xs rounded-t-xl'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4 text-indigo-600" />
            <span>3. Detalhe do Corte (Tirante, F47, Tabica e Junta)</span>
          </button>

          <button
            onClick={() => setViewTab('visao_tecnico')}
            className={`py-2.5 px-4 font-extrabold text-xs flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              viewTab === 'visao_tecnico'
                ? 'border-amber-600 text-amber-900 bg-white shadow-2xs rounded-t-xl'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <HardHat className="w-4 h-4 text-amber-600" />
            <span>4. Lista de Materiais e Instruções do Gessista</span>
          </button>

          <button
            onClick={() => setViewTab('gessocad_3d')}
            className={`py-2.5 px-4 font-extrabold text-xs flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              viewTab === 'gessocad_3d'
                ? 'border-emerald-600 text-emerald-900 bg-white shadow-2xs rounded-t-xl'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>5. GessoCAD 3D Interativo (Teste)</span>
          </button>
        </div>

        {/* MODAL MAIN CONTENT */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6 bg-slate-50/50">

          {/* TAB 1: PLANTA DE PLACAS 2D (GRID DE PAGINAÇÃO DAS PLACAS DE DRYWALL) */}
          {viewTab === 'planta_2d' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Controls bar */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-4">
                  <div>
                    <span className="text-slate-400 text-[10px] font-bold uppercase block">Dimensões da Placa</span>
                    <span className="font-extrabold text-slate-900 font-mono">{bw.toFixed(2)}m x {bl.toFixed(2)}m ({boardArea.toFixed(2)} m²)</span>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] font-bold uppercase block">Espaçamento Perfis F47</span>
                    <div className="flex items-center gap-1 mt-0.5">
                      <button
                        onClick={() => setProfileSpacingCm(60)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${profileSpacingCm === 60 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                      >
                        60 cm (Padrão)
                      </button>
                      <button
                        onClick={() => setProfileSpacingCm(40)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${profileSpacingCm === 40 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                      >
                        40 cm (Reforçado)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showStructureGrid}
                      onChange={(e) => setShowStructureGrid(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Mostrar Perfis F47 ({f47LinesCount} linhas)</span>
                  </label>

                  <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showFasteners}
                      onChange={(e) => setShowFasteners(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Mostrar Parafusos TA25</span>
                  </label>
                </div>
              </div>

              {/* 2D CANVAS SVG DRAWING */}
              <div className="p-6 bg-white border border-slate-200 rounded-3xl shadow-md space-y-4 flex flex-col items-center justify-center">
                <div className="text-center space-y-1">
                  <h3 className="font-black text-slate-900 text-base flex items-center justify-center gap-2">
                    <span>Planta de Teto (Vista de Cima - Layout de Paginação)</span>
                    <span className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded ${placaStyle.bg} ${placaStyle.text} border ${placaStyle.border}`}>
                      Placa {currentRoom.placaType}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Amarração desencontrada (juntas defasadas a 50%) com folga perimetral de tabica
                  </p>
                </div>

                {/* SVG GRAPHIC */}
                <div className="w-full max-w-3xl overflow-x-auto p-4 bg-slate-900/5 rounded-2xl border border-slate-200 flex justify-center">
                  <svg 
                    viewBox={`0 0 ${Math.max(600, W * 120 + 80)} ${Math.max(450, L * 120 + 80)}`}
                    className="w-full max-w-2xl h-auto font-sans select-none"
                    style={{ minWidth: '320px' }}
                  >
                    {/* Definitions */}
                    <defs>
                      <pattern id="f47Pattern" width="10" height="10" patternUnits="userSpaceOnUse">
                        <line x1="0" y1="0" x2="10" y2="0" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2,2" />
                      </pattern>
                    </defs>

                    {/* Room Boundary Box (Walls) */}
                    <g transform="translate(50, 40)">
                      
                      {/* Outer Wall Dimensions */}
                      <rect 
                        x="0" 
                        y="0" 
                        width={W * 100} 
                        height={L * 100} 
                        fill="#ffffff" 
                        stroke="#1e293b" 
                        strokeWidth="4" 
                        rx="4"
                      />

                      {/* Tabica Perimetral Shadow Line Gap */}
                      {currentRoom.hasTabica && (
                        <rect 
                          x="3" 
                          y="3" 
                          width={W * 100 - 6} 
                          height={L * 100 - 6} 
                          fill="none" 
                          stroke="#38bdf8" 
                          strokeWidth="2" 
                          strokeDasharray="4,3"
                        />
                      )}

                      {/* Profile F47 Lines */}
                      {showStructureGrid && Array.from({ length: f47LinesCount }).map((_, idx) => {
                        const yPos = idx * (spacingM * 100);
                        if (yPos > L * 100) return null;
                        return (
                          <g key={`f47_${idx}`}>
                            <line 
                              x1="0" 
                              y1={yPos} 
                              x2={W * 100} 
                              y2={yPos} 
                              stroke="#6366f1" 
                              strokeWidth="2.5" 
                              strokeDasharray="6,4"
                              opacity="0.75"
                            />
                            {/* Label */}
                            {idx === 0 && (
                              <text x={W * 100 + 8} y={yPos + 4} fill="#6366f1" fontSize="10" fontWeight="bold">Perfil F47</text>
                            )}
                          </g>
                        );
                      })}

                      {/* Placas Drywall Grid */}
                      {boardGrid.map((board) => {
                        const bx = board.xStart * 100;
                        const by = board.yStart * 100;
                        const bwPx = board.pieceW * 100;
                        const bhPx = board.pieceL * 100;

                        const widthCm = Math.round(board.pieceW * 100);
                        const lengthCm = Math.round(board.pieceL * 100);

                        // A piece needs external leader callout ONLY if it's too small/narrow to fit both lines of text inside
                        const needsExternalCallout = bwPx < 50 || bhPx < 35;

                        // Corner anchor dot for small cut pieces (top-right or bottom-right corner)
                        const isRightHalf = bx + bwPx / 2 > (W * 100) / 2;
                        const isBottomHalf = by + bhPx / 2 > (L * 100) / 2;
                        
                        const anchorX = isRightHalf ? bx + bwPx - 6 : bx + 6;
                        const anchorY = isBottomHalf ? by + bhPx - 6 : by + 6;

                        // Leader target outside board area
                        const leaderDx = isRightHalf ? 50 : -50;
                        const leaderDy = isBottomHalf ? 30 : -30;
                        const targetX = anchorX + leaderDx;
                        const targetY = anchorY + leaderDy;

                        return (
                          <g key={board.id}>
                            <rect 
                              x={bx + 2} 
                              y={by + 2} 
                              width={Math.max(8, bwPx - 4)} 
                              height={Math.max(8, bhPx - 4)} 
                              fill={board.isFull ? placaStyle.fill : '#fef3c7'} 
                              stroke={board.isFull ? placaStyle.stroke : '#d97706'} 
                              strokeWidth={board.isFull ? "2" : "2.5"} 
                              strokeDasharray={board.isFull ? "none" : "4,2"}
                              rx="2"
                            />
                            
                            {!needsExternalCallout ? (
                              /* Board fits text inside comfortably */
                              <g>
                                <text 
                                  x={bx + bwPx / 2} 
                                  y={by + bhPx / 2 - 7} 
                                  textAnchor="middle" 
                                  dominantBaseline="central" 
                                  fill={board.isFull ? placaStyle.stroke : '#b45309'} 
                                  fontSize={Math.min(11, Math.max(9, bwPx / 8))} 
                                  fontWeight="800"
                                >
                                  {board.label} {board.isFull ? '(Inteira)' : '(Corte)'}
                                </text>
                                <text 
                                  x={bx + bwPx / 2} 
                                  y={by + bhPx / 2 + 8} 
                                  textAnchor="middle" 
                                  dominantBaseline="central" 
                                  fill="#475569" 
                                  fontSize={Math.min(10, Math.max(8, bwPx / 9))} 
                                  fontWeight="bold"
                                  className="font-mono"
                                >
                                  {widthCm} x {lengthCm} cm
                                </text>
                              </g>
                            ) : (
                              /* Narrow/Small Cut Piece: Label inside + Corner Anchor Dot with Leader Arrow */
                              <g>
                                {/* Clean label centered inside box */}
                                <text 
                                  x={bx + bwPx / 2} 
                                  y={by + bhPx / 2} 
                                  textAnchor="middle" 
                                  dominantBaseline="central" 
                                  fill="#b45309" 
                                  fontSize={Math.min(10, Math.max(8, bwPx / 5))} 
                                  fontWeight="900"
                                >
                                  P{board.row}.{board.col}
                                </text>

                                {/* Anchor Dot in Corner (NOT over the label!) */}
                                <circle cx={anchorX} cy={anchorY} r="2.5" fill="#d97706" />

                                {/* Callout Leader Line from Corner */}
                                <line 
                                  x1={anchorX} 
                                  y1={anchorY} 
                                  x2={targetX} 
                                  y2={targetY} 
                                  stroke="#d97706" 
                                  strokeWidth="1.5" 
                                  strokeDasharray="2,2" 
                                />

                                {/* External Badge Callout with Dimension */}
                                <g transform={`translate(${targetX}, ${targetY})`}>
                                  <rect 
                                    x="-45" 
                                    y="-11" 
                                    width="90" 
                                    height="22" 
                                    fill="#0f172a" 
                                    stroke="#f59e0b" 
                                    strokeWidth="1.5" 
                                    rx="5" 
                                  />
                                  <text 
                                    x="0" 
                                    y="1" 
                                    textAnchor="middle" 
                                    dominantBaseline="central" 
                                    fill="#fbbf24" 
                                    fontSize="9" 
                                    fontWeight="bold" 
                                    className="font-mono"
                                  >
                                    Corte: {widthCm}x{lengthCm}cm
                                  </text>
                                </g>
                              </g>
                            )}

                            {/* Screw Dots */}
                            {showFasteners && (
                              <g>
                                <circle cx={bx + 6} cy={by + 6} r="2" fill="#0f172a" />
                                <circle cx={bx + bwPx - 6} cy={by + 6} r="2" fill="#0f172a" />
                                <circle cx={bx + 6} cy={by + bhPx - 6} r="2" fill="#0f172a" />
                                <circle cx={bx + bwPx - 6} cy={by + bhPx - 6} r="2" fill="#0f172a" />
                              </g>
                            )}
                          </g>
                        );
                      })}

                      {/* Dimension Text Top (Width W in cm & m) */}
                      <g transform="translate(0, -22)">
                        <line x1="0" y1="0" x2={W * 100} y2="0" stroke="#0f172a" strokeWidth="2" />
                        <line x1="0" y1="-5" x2="0" y2="5" stroke="#0f172a" strokeWidth="2" />
                        <line x1={W * 100} y1="-5" x2={W * 100} y2="5" stroke="#0f172a" strokeWidth="2" />
                        
                        <rect x={(W * 100) / 2 - 70} y="-12" width="140" height="18" fill="#1e293b" rx="4" />
                        <text x={(W * 100) / 2} y="-2" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                          Largura: {Math.round(W * 100)} cm ({W}m)
                        </text>
                      </g>

                      {/* Dimension Text Left (Length L in cm & m) */}
                      <g transform="translate(-22, 0)">
                        <line x1="0" y1="0" x2="0" y2={L * 100} stroke="#0f172a" strokeWidth="2" />
                        <line x1="-5" y1="0" x2="5" y2="0" stroke="#0f172a" strokeWidth="2" />
                        <line x1="-5" y1={L * 100} x2="5" y2={L * 100} stroke="#0f172a" strokeWidth="2" />
                        
                        <g transform={`translate(-10, ${(L * 100) / 2}) rotate(-90)`}>
                          <rect x="-70" y="-10" width="140" height="18" fill="#1e293b" rx="4" />
                          <text x="0" y="2" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="bold">
                            Comprimento: {Math.round(L * 100)} cm ({L}m)
                          </text>
                        </g>
                      </g>

                    </g>
                  </svg>
                </div>

                {/* Sub-Legend */}
                <div className="flex flex-wrap items-center justify-center gap-4 text-xs pt-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded border border-slate-500 bg-slate-100 inline-block"></span>
                    <span className="font-semibold text-slate-700">Placas Inteiras ({fullBoardsCount})</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 rounded border border-amber-500 bg-amber-100 inline-block"></span>
                    <span className="font-semibold text-slate-700">Cortes / Ajustes ({cutBoardsCount})</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-0.5 bg-indigo-600 inline-block"></span>
                    <span className="font-semibold text-slate-700">Perfil F47 ({f47LinesCount} eixos a cada {profileSpacingCm}cm)</span>
                  </div>

                  {currentRoom.hasTabica && (
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 h-0.5 border-t-2 border-dashed border-sky-500 inline-block"></span>
                      <span className="font-semibold text-slate-700">Tabica Perimetral ({Perim}m)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quantities summary cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-black">Placas Calculadas</span>
                  <div className="text-base font-black text-indigo-900 font-mono">
                    {calculatedPlacasNeeded} un <span className="text-xs text-slate-500 font-normal">({currentRoom.placaType})</span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium">Margem de perda: {wastePercent}% ({wasteAreaM2} m²)</p>
                </div>

                <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-black">Perfis F47</span>
                  <div className="text-base font-black text-indigo-900 font-mono">
                    {f47TotalMeters} metros
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium">{f47LinesCount} linhas a cada {profileSpacingCm}cm</p>
                </div>

                <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-black">Tirantes / Reguladores</span>
                  <div className="text-base font-black text-indigo-900 font-mono">
                    {totalTirantes} conjuntos
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium">Fixação na laje a cada ~0.90m</p>
                </div>

                <div className="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-2xs space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-black">Parafusos Gesso</span>
                  <div className="text-base font-black text-indigo-900 font-mono">
                    {totalScrewsTA25} un TA25
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium">+ {totalScrewsTAP13} un TAP13 para metal</p>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: VISTA ISOMÉTRICA 3D (CAD / REVIT / SKETCHUP DYNAMIC BIM MODEL) */}
          {viewTab === 'corte_3d' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* 3D controls */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-slate-700 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-indigo-600" />
                    <span>Modo de Câmera CAD:</span>
                  </span>
                  
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    <button
                      onClick={() => setRotationAnglePreset('iso')}
                      className={`px-3 py-1 rounded-lg font-extrabold transition-all ${
                        rotationAnglePreset === 'iso'
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      3D Isométrica BIM (Revit)
                    </button>

                    <button
                      onClick={() => setRotationAnglePreset('front')}
                      className={`px-3 py-1 rounded-lg font-extrabold transition-all ${
                        rotationAnglePreset === 'front'
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Elevação Frontal (Corte)
                    </button>

                    <button
                      onClick={() => setRotationAnglePreset('top')}
                      className={`px-3 py-1 rounded-lg font-extrabold transition-all ${
                        rotationAnglePreset === 'top'
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Perspectiva Superior (Planta 3D)
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showWalls}
                      onChange={(e) => setShowWalls(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Paredes do Cômodo</span>
                  </label>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                    <button
                      onClick={() => setZoomLevel(prev => Math.min(2.2, prev + 0.15))}
                      className="p-1 bg-white hover:bg-slate-200 rounded-lg text-slate-700 shadow-2xs"
                      title="Aumentar Zoom"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setZoomLevel(prev => Math.max(0.5, prev - 0.15))}
                      className="p-1 bg-white hover:bg-slate-200 rounded-lg text-slate-700 shadow-2xs"
                      title="Diminuir Zoom"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setZoomLevel(1); setRotationAnglePreset('iso'); }}
                      className="p-1 bg-white hover:bg-slate-200 rounded-lg text-slate-700 shadow-2xs"
                      title="Resetar Câmera"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 3D ISOMETRIC VIEW CANVAS */}
              <div className="p-6 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-3xl shadow-2xl text-white space-y-4 flex flex-col items-center justify-center relative overflow-hidden border border-slate-800">
                
                {/* Header Overlay */}
                <div className="text-center space-y-1 z-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-indigo-300 text-xs font-bold">
                    <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Visualização Paramétrica CAD 3D — {currentRoom.name}</span>
                  </div>
                  <p className="text-xs text-slate-400 font-medium max-w-lg mx-auto">
                    Dimensões Reais do Ambiente: <strong className="text-white">{L}m x {W}m x {H.toFixed(2)}m (Pé Direito)</strong> | Estrutura {profileSpacingCm}cm com Placa {currentRoom.placaType}
                  </p>
                </div>

                {/* 3D ISOMETRIC SVG DRAWING */}
                <div className="w-full max-w-3xl overflow-hidden p-2 flex justify-center z-10 min-h-[380px] items-center">
                  <svg
                    viewBox="-280 -200 560 400"
                    className="w-full max-w-2xl h-auto select-none font-sans"
                    style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)' }}
                  >
                    <defs>
                      <linearGradient id="slabTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#475569" />
                        <stop offset="100%" stopColor="#1e293b" />
                      </linearGradient>
                      
                      <linearGradient id="slabSideGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#334155" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </linearGradient>

                      <linearGradient id="wallGlassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.12" />
                        <stop offset="100%" stopColor="#0284c7" stopOpacity="0.04" />
                      </linearGradient>

                      <linearGradient id="metalF47Grad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#818cf8" />
                        <stop offset="50%" stopColor="#c7d2fe" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>

                      <linearGradient id="board3dGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={placaStyle.fill3d} stopOpacity="0.95" />
                        <stop offset="100%" stopColor={placaStyle.side3d} stopOpacity="0.85" />
                      </linearGradient>

                      <filter id="glowSubtle" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.5" />
                      </filter>
                    </defs>

                    {/* 1. ROOM WALLS (GLASS / WIREFRAME ARCHITECTURAL BOX) */}
                    {showWalls && (
                      <g id="walls_3d_box" opacity="0.85">
                        {/* Floor plane */}
                        <path 
                          d={pointsToSvgPath([[0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0]])}
                          fill="#020617"
                          stroke="#334155"
                          strokeWidth="1.5"
                          strokeDasharray="4,4"
                        />

                        {/* Back Wall (0,0,0) -> (0,W,0) -> (0,W,H) -> (0,0,H) */}
                        <path 
                          d={pointsToSvgPath([[0, 0, 0], [0, W, 0], [0, W, H], [0, 0, H]])}
                          fill="url(#wallGlassGrad)"
                          stroke="#475569"
                          strokeWidth="1.5"
                        />

                        {/* Right Back Wall (0,W,0) -> (L,W,0) -> (L,W,H) -> (0,W,H) */}
                        <path 
                          d={pointsToSvgPath([[0, W, 0], [L, W, 0], [L, W, H], [0, W, H]])}
                          fill="url(#wallGlassGrad)"
                          stroke="#475569"
                          strokeWidth="1.5"
                        />

                        {/* Front Corner Axis Lines */}
                        <line 
                          x1={getIsoCoords(0, 0, 0).x} 
                          y1={getIsoCoords(0, 0, 0).y} 
                          x2={getIsoCoords(0, 0, H).x} 
                          y2={getIsoCoords(0, 0, H).y} 
                          stroke="#64748b" 
                          strokeWidth="2" 
                        />
                        <line 
                          x1={getIsoCoords(L, 0, 0).x} 
                          y1={getIsoCoords(L, 0, 0).y} 
                          x2={getIsoCoords(L, 0, H).x} 
                          y2={getIsoCoords(L, 0, H).y} 
                          stroke="#64748b" 
                          strokeWidth="2" 
                        />
                        <line 
                          x1={getIsoCoords(0, W, 0).x} 
                          y1={getIsoCoords(0, W, 0).y} 
                          x2={getIsoCoords(0, W, H).x} 
                          y2={getIsoCoords(0, W, H).y} 
                          stroke="#64748b" 
                          strokeWidth="2" 
                        />
                      </g>
                    )}

                    {/* 2. CONCRETE CEILING SLAB (LAJE DE CONCRETO) */}
                    <g id="concrete_slab_3d" filter="url(#glowSubtle)">
                      {/* Top Face of Slab (at z = H + 0.12) */}
                      <path 
                        d={pointsToSvgPath([[0, 0, H + 0.12], [L, 0, H + 0.12], [L, W, H + 0.12], [0, W, H + 0.12]])}
                        fill="url(#slabTopGrad)"
                        stroke="#94a3b8"
                        strokeWidth="1.5"
                      />

                      {/* Front Thickness Edge of Slab */}
                      <path 
                        d={pointsToSvgPath([[0, 0, H], [L, 0, H], [L, 0, H + 0.12], [0, 0, H + 0.12]])}
                        fill="url(#slabSideGrad)"
                        stroke="#64748b"
                        strokeWidth="1.2"
                      />

                      {/* Side Thickness Edge of Slab */}
                      <path 
                        d={pointsToSvgPath([[L, 0, H], [L, W, H], [L, W, H + 0.12], [L, 0, H + 0.12]])}
                        fill="url(#slabSideGrad)"
                        stroke="#64748b"
                        strokeWidth="1.2"
                      />

                      {/* Slab Callout Badge Floating Above (Eliminating text overlap on center boards!) */}
                      {(() => {
                        const slabTopCenter = getIsoCoords(L / 2, W / 2, H + 0.12);
                        const badgeY = slabTopCenter.y - 35;
                        return (
                          <g>
                            <line 
                              x1={slabTopCenter.x} 
                              y1={slabTopCenter.y} 
                              x2={slabTopCenter.x} 
                              y2={badgeY + 12} 
                              stroke="#a5b4fc" 
                              strokeWidth="1.5" 
                              strokeDasharray="2,2" 
                            />
                            <circle cx={slabTopCenter.x} cy={slabTopCenter.y} r="3" fill="#a5b4fc" />

                            <g transform={`translate(${slabTopCenter.x}, ${badgeY})`}>
                              <rect 
                                x="-120" 
                                y="-11" 
                                width="240" 
                                height="22" 
                                fill="#0f172a" 
                                stroke="#6366f1" 
                                strokeWidth="1.5" 
                                rx="6" 
                              />
                              <text 
                                x="0" 
                                y="1" 
                                fill="#e0e7ff" 
                                fontSize="10" 
                                fontWeight="900" 
                                textAnchor="middle" 
                                dominantBaseline="central"
                                className="tracking-wider uppercase"
                              >
                                LAJE SUPERIOR ({Math.round(L*100)} x {Math.round(W*100)} cm)
                              </text>
                            </g>
                          </g>
                        );
                      })()}
                    </g>

                    {/* 3. SUSPENSION RODS & CLIPS (TIRANTES & REGULADORES F530) */}
                    <g id="tirantes_3d_grid">
                      {Array.from({ length: Math.min(6, f47LinesCount) }).map((_, li) => {
                        const xM = Math.min(L, (li + 0.5) * (L / Math.min(6, f47LinesCount)));
                        return Array.from({ length: Math.min(5, tirantesPerLine) }).map((_, ti) => {
                          const yM = Math.min(W, (ti + 0.5) * (W / Math.min(5, tirantesPerLine)));
                          const pTop = getIsoCoords(xM, yM, H);
                          const pBot = getIsoCoords(xM, yM, H - 0.15);

                          return (
                            <g key={`tir3d_${li}_${ti}`}>
                              {/* Rod Line */}
                              <line 
                                x1={pTop.x} 
                                y1={pTop.y} 
                                x2={pBot.x} 
                                y2={pBot.y} 
                                stroke="#38bdf8" 
                                strokeWidth="1.5" 
                                strokeDasharray="3,2" 
                              />
                              {/* Slab Anchor Nut */}
                              <circle cx={pTop.x} cy={pTop.y} r="2" fill="#38bdf8" />
                              {/* Spring Clip Regulador F530 */}
                              <rect 
                                x={pBot.x - 2.5} 
                                y={pBot.y - 3} 
                                width="5" 
                                height="6" 
                                fill="#f59e0b" 
                                rx="1" 
                              />
                            </g>
                          );
                        });
                      })}
                    </g>

                    {/* 4. PERFIL F47 METAL CHANNELS GRID (CANALETAS METÁLICAS) */}
                    {showStructureGrid && (
                      <g id="f47_profiles_3d">
                        {Array.from({ length: f47LinesCount }).map((_, idx) => {
                          const xM = Math.min(L, idx * spacingM);
                          const pStart = getIsoCoords(xM, 0, H - 0.14);
                          const pEnd = getIsoCoords(xM, W, H - 0.14);

                          return (
                            <line 
                              key={`f47_line_${idx}`}
                              x1={pStart.x} 
                              y1={pStart.y} 
                              x2={pEnd.x} 
                              y2={pEnd.y} 
                              stroke="url(#metalF47Grad)" 
                              strokeWidth="2.5" 
                              strokeLinecap="round"
                            />
                          );
                        })}
                      </g>
                    )}

                    {/* 5. PERIMETER TABICA / CANTONEIRA SHADOW GAP */}
                    {currentRoom.hasTabica && (
                      <path 
                        d={pointsToSvgPath([[0, 0, H - 0.15], [L, 0, H - 0.15], [L, W, H - 0.15], [0, W, H - 0.15]])}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2"
                        strokeDasharray="4,3"
                      />
                    )}

                    {/* 6. DRYWALL GYPSUM BOARDS (PLACAS DE DRYWALL REALISTAS EM 3D) */}
                    <g id="drywall_boards_3d_grid">
                      {boardGrid.map((board) => {
                        const x1 = board.xStart;
                        const y1 = board.yStart;
                        const x2 = board.xStart + board.pieceW;
                        const y2 = board.yStart + board.pieceL;
                        const z = H - 0.15;

                        const boardPath = pointsToSvgPath([[x1, y1, z], [x2, y1, z], [x2, y2, z], [x1, y2, z]]);
                        const centerCoord = getIsoCoords((x1 + x2) / 2, (y1 + y2) / 2, z);

                        return (
                          <g key={`b3d_${board.id}`}>
                            {/* Board Face */}
                            <path 
                              d={boardPath} 
                              fill={board.isFull ? "url(#board3dGrad)" : "#fef3c7"} 
                              stroke={board.isFull ? placaStyle.stroke : "#d97706"} 
                              strokeWidth={board.isFull ? "1.5" : "2"}
                              strokeDasharray={board.isFull ? "none" : "3,2"}
                              opacity={board.isFull ? "0.8" : "0.95"}
                            />

                            {/* Crisp High-Contrast Board Text Badge */}
                            <g transform={`translate(${centerCoord.x}, ${centerCoord.y})`}>
                              <rect 
                                x="-15" 
                                y="-8" 
                                width="30" 
                                height="16" 
                                fill="#0f172a" 
                                stroke={board.isFull ? "#38bdf8" : "#f59e0b"} 
                                strokeWidth="1" 
                                rx="4" 
                                opacity="0.9"
                              />
                              <text 
                                x="0" 
                                y="1" 
                                fill={board.isFull ? "#f8fafc" : "#fbbf24"} 
                                fontSize="8.5" 
                                fontWeight="900" 
                                textAnchor="middle" 
                                dominantBaseline="central"
                              >
                                P{board.row}.{board.col}
                              </text>
                            </g>

                            {/* Screw Dots in 3D */}
                            {showFasteners && (
                              <g>
                                <circle cx={getIsoCoords(x1 + 0.08, y1 + 0.08, z).x} cy={getIsoCoords(x1 + 0.08, y1 + 0.08, z).y} r="1.2" fill="#0f172a" />
                                <circle cx={getIsoCoords(x2 - 0.08, y1 + 0.08, z).x} cy={getIsoCoords(x2 - 0.08, y1 + 0.08, z).y} r="1.2" fill="#0f172a" />
                                <circle cx={getIsoCoords(x1 + 0.08, y2 - 0.08, z).x} cy={getIsoCoords(x1 + 0.08, y2 - 0.08, z).y} r="1.2" fill="#0f172a" />
                                <circle cx={getIsoCoords(x2 - 0.08, y2 - 0.08, z).x} cy={getIsoCoords(x2 - 0.08, y2 - 0.08, z).y} r="1.2" fill="#0f172a" />
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </g>

                    {/* 7. REVIT / CAD BIM DIMENSION ARROWS & ANNOTATIONS (POSITIONED OUTSIDE WIREFRAME) */}
                    <g id="cad_dimensions_3d">
                      {/* Length Dimension Arrow L (Positioned on Left Bottom) */}
                      {(() => {
                        const pStart = getIsoCoords(-0.25, 0, 0);
                        const pEnd = getIsoCoords(-0.25, W, 0);
                        const pMid = getIsoCoords(-0.35, W / 2, 0);
                        return (
                          <g>
                            <line x1={pStart.x} y1={pStart.y} x2={pEnd.x} y2={pEnd.y} stroke="#f59e0b" strokeWidth="1.5" />
                            <circle cx={pStart.x} cy={pStart.y} r="2" fill="#f59e0b" />
                            <circle cx={pEnd.x} cy={pEnd.y} r="2" fill="#f59e0b" />
                            
                            <g transform={`translate(${pMid.x - 30}, ${pMid.y})`}>
                              <rect x="-35" y="-9" width="70" height="18" fill="#0f172a" stroke="#f59e0b" strokeWidth="1" rx="4" />
                              <text x="0" y="1" fill="#fbbf24" fontSize="9" fontWeight="900" textAnchor="middle" dominantBaseline="central">
                                W: {Math.round(W * 100)}cm
                              </text>
                            </g>
                          </g>
                        );
                      })()}

                      {/* Width Dimension Arrow W (Positioned on Front Bottom) */}
                      {(() => {
                        const pStart = getIsoCoords(0, -0.25, 0);
                        const pEnd = getIsoCoords(L, -0.25, 0);
                        const pMid = getIsoCoords(L / 2, -0.35, 0);
                        return (
                          <g>
                            <line x1={pStart.x} y1={pStart.y} x2={pEnd.x} y2={pEnd.y} stroke="#f59e0b" strokeWidth="1.5" />
                            <circle cx={pStart.x} cy={pStart.y} r="2" fill="#f59e0b" />
                            <circle cx={pEnd.x} cy={pEnd.y} r="2" fill="#f59e0b" />

                            <g transform={`translate(${pMid.x}, ${pMid.y + 12})`}>
                              <rect x="-35" y="-9" width="70" height="18" fill="#0f172a" stroke="#f59e0b" strokeWidth="1" rx="4" />
                              <text x="0" y="1" fill="#fbbf24" fontSize="9" fontWeight="900" textAnchor="middle" dominantBaseline="central">
                                L: {Math.round(L * 100)}cm
                              </text>
                            </g>
                          </g>
                        );
                      })()}

                      {/* Wall Height Dimension Arrow H (Positioned on Right Front Corner) */}
                      {(() => {
                        const pStart = getIsoCoords(L + 0.2, 0, 0);
                        const pEnd = getIsoCoords(L + 0.2, 0, H);
                        const pMid = getIsoCoords(L + 0.35, 0, H / 2);
                        return (
                          <g>
                            <line x1={pStart.x} y1={pStart.y} x2={pEnd.x} y2={pEnd.y} stroke="#38bdf8" strokeWidth="1.5" />
                            <circle cx={pStart.x} cy={pStart.y} r="2" fill="#38bdf8" />
                            <circle cx={pEnd.x} cy={pEnd.y} r="2" fill="#38bdf8" />

                            <g transform={`translate(${pMid.x + 35}, ${pMid.y})`}>
                              <rect x="-35" y="-9" width="70" height="18" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" rx="4" />
                              <text x="0" y="1" fill="#7dd3fc" fontSize="9" fontWeight="900" textAnchor="middle" dominantBaseline="central">
                                H: {H.toFixed(2)}m
                              </text>
                            </g>
                          </g>
                        );
                      })()}
                    </g>

                  </svg>
                </div>

                {/* 3D Component Legend */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs w-full max-w-2xl text-slate-300 z-10 pt-2">
                  <div className="p-2 bg-slate-800/80 rounded-xl border border-slate-700/80 flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-slate-400 shrink-0"></span>
                    <span className="truncate">1. Laje de Concreto ({L}x{W}m)</span>
                  </div>

                  <div className="p-2 bg-slate-800/80 rounded-xl border border-slate-700/80 flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-sky-400 shrink-0"></span>
                    <span className="truncate">2. Tirantes ({totalTirantes} un)</span>
                  </div>

                  <div className="p-2 bg-slate-800/80 rounded-xl border border-slate-700/80 flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-indigo-400 shrink-0"></span>
                    <span className="truncate">3. Perfil F47 ({f47LinesCount} linhas)</span>
                  </div>

                  <div className="p-2 bg-slate-800/80 rounded-xl border border-slate-700/80 flex items-center gap-2">
                    <span className="w-3 h-3 rounded bg-amber-400 shrink-0"></span>
                    <span className="truncate">4. Placas {currentRoom.placaType} ({calculatedPlacasNeeded} un)</span>
                  </div>
                </div>

              </div>

              {/* Technical indicators under 3D */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-700 font-bold">
                  <Info className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Modelo Paramétrico sincronizado com as dimensões de <strong className="text-indigo-900">{currentRoom.name}</strong> ({Area} m²)</span>
                </div>

                <div className="flex items-center gap-3 font-semibold text-slate-600 text-[11px]">
                  <span>Juntas Defasadas: <strong>50% (Amarração)</strong></span>
                  <span>•</span>
                  <span>Folga Perimetral: <strong>{currentRoom.hasTabica ? 'Tabica 1.5cm' : 'Liso'}</strong></span>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: DETALHE DO CORTE TRANSVERSAL / SEÇÃO DE FIXAÇÃO */}
          {viewTab === 'perfil_corte' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              <div className="p-6 bg-white border border-slate-200 rounded-3xl shadow-md space-y-4 flex flex-col items-center justify-center">
                <div className="text-center space-y-1">
                  <h3 className="font-black text-slate-900 text-base">
                    Corte Esquemático da Estrutura de Fixação (Perfil F47, Tabica e Junta)
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Passo a passo de ancoragem na laje e amarração das placas de gesso
                  </p>
                </div>

                {/* DETAILED SECTION CUT DIAGRAM */}
                <div className="w-full max-w-3xl overflow-x-auto p-4 bg-slate-900/5 rounded-2xl border border-slate-200 flex justify-center">
                  <svg
                    viewBox="0 0 650 320"
                    className="w-full max-w-2xl h-auto select-none"
                  >
                    {/* Concrete Slab Bar */}
                    <rect x="20" y="20" width="610" height="35" fill="#64748b" rx="4" />
                    <text x="325" y="42" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">
                      LAJE DE CONCRETO (FIXAÇÃO DE BUCHAS & TIRANTES)
                    </text>

                    {/* Hanger Rods & Clips */}
                    <g>
                      <line x1="120" y1="55" x2="120" y2="160" stroke="#0284c7" strokeWidth="3" />
                      <rect x="112" y="145" width="16" height="18" fill="#f59e0b" rx="3" />

                      <line x1="325" y1="55" x2="325" y2="160" stroke="#0284c7" strokeWidth="3" />
                      <rect x="317" y="145" width="16" height="18" fill="#f59e0b" rx="3" />

                      <line x1="530" y1="55" x2="530" y2="160" stroke="#0284c7" strokeWidth="3" />
                      <rect x="522" y="145" width="16" height="18" fill="#f59e0b" rx="3" />
                    </g>

                    {/* F47 Main Profile */}
                    <rect x="60" y="160" width="530" height="20" fill="#4f46e5" rx="3" />
                    <text x="325" y="174" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
                      PERFIL F47 (ESPAÇADO A CADA {profileSpacingCm}cm)
                    </text>

                    {/* Tabica Perimetral / Wall Angle Side */}
                    {currentRoom.hasTabica ? (
                      <g>
                        <path d="M 20 150 L 60 150 L 60 200 L 20 200 Z" fill="#0ea5e9" opacity="0.8" />
                        <text x="40" y="180" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">TABICA</text>
                      </g>
                    ) : (
                      <g>
                        <rect x="20" y="150" width="40" height="50" fill="#94a3b8" />
                        <text x="40" y="180" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">CANTONEIRA</text>
                      </g>
                    )}

                    {/* Drywall Board Layer */}
                    <rect x="60" y="183" width="530" height="22" fill={placaStyle.fill} stroke={placaStyle.stroke} strokeWidth="2" rx="2" />
                    <text x="325" y="198" fill={placaStyle.stroke} fontSize="11" fontWeight="bold" textAnchor="middle">
                      PLACA DE DRYWALL {currentRoom.placaType} (12,5 mm)
                    </text>

                    {/* Screw Markers TA 25 */}
                    <g>
                      <circle cx="120" cy="194" r="3.5" fill="#0f172a" />
                      <line x1="120" y1="194" x2="120" y2="240" stroke="#0f172a" strokeWidth="1" strokeDasharray="2,2" />
                      <text x="120" y="252" fill="#0f172a" fontSize="10" fontWeight="bold" textAnchor="middle">Parafuso TA25</text>

                      <circle cx="325" cy="194" r="3.5" fill="#0f172a" />
                      <line x1="325" y1="194" x2="325" y2="240" stroke="#0f172a" strokeWidth="1" strokeDasharray="2,2" />
                      <text x="325" y="252" fill="#0f172a" fontSize="10" fontWeight="bold" textAnchor="middle">Parafuso TA25</text>

                      <circle cx="530" cy="194" r="3.5" fill="#0f172a" />
                      <line x1="530" y1="194" x2="530" y2="240" stroke="#0f172a" strokeWidth="1" strokeDasharray="2,2" />
                      <text x="530" y="252" fill="#0f172a" fontSize="10" fontWeight="bold" textAnchor="middle">Parafuso TA25</text>
                    </g>

                    {/* Joint Tape & Massa Callout */}
                    <g transform="translate(325, 203)">
                      <rect x="-40" y="0" width="80" height="4" fill="#f59e0b" rx="2" />
                      <text x="0" y="28" fill="#d97706" fontSize="10" fontWeight="bold" textAnchor="middle">
                        Junta com Fita Papel + Massa Drywall
                      </text>
                    </g>

                    {/* Rebaixamento Dimension Arrow */}
                    <g transform="translate(595, 20)">
                      <line x1="0" y1="0" x2="0" y2="180" stroke="#ef4444" strokeWidth="2" />
                      <text x="8" y="90" fill="#ef4444" fontSize="11" fontWeight="bold">
                        Rebaixamento: ~15cm
                      </text>
                    </g>
                  </svg>
                </div>

                {/* Instruction tips */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs w-full">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                    <span className="font-extrabold text-emerald-900 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Distância dos Parafusos</span>
                    </span>
                    <p className="text-emerald-800 text-[11px]">
                      Fixar os parafusos TA25 a cada <strong>15 cm nas bordas</strong> e a cada <strong>25 cm no meio</strong> da placa.
                    </p>
                  </div>

                  <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl space-y-1">
                    <span className="font-extrabold text-sky-900 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-sky-600" />
                      <span>Regulagem do Tirante</span>
                    </span>
                    <p className="text-sky-800 text-[11px]">
                      Ajustar o nível a laser através da mola do regulador F530 antes de parafusar as chapas.
                    </p>
                  </div>

                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
                    <span className="font-extrabold text-amber-900 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-amber-600" />
                      <span>Tratamento de Juntas</span>
                    </span>
                    <p className="text-amber-800 text-[11px]">
                      Aplicar a massa de drywall em 2 demãos finas, garantindo que a fita microperfurada fique sem bolhas.
                    </p>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: VISÃO DO TÉCNICO / INSTALADOR (LISTA COMPLETA DE INSUMOS E MATERIAL SEM MARGEM DE LUCRO) */}
          {viewTab === 'visao_tecnico' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              <div className="p-5 bg-gradient-to-r from-amber-900 via-amber-800 to-amber-950 text-white rounded-3xl shadow-lg border border-amber-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <HardHat className="w-5 h-5 text-amber-400" />
                    <h3 className="font-black text-base">Ficha Técnica de Execução para a Equipe de Campo</h3>
                  </div>
                  <p className="text-xs text-amber-200 font-medium">
                    Pode ser compartilhada com o gessista ou instalador autorizados para conferência do material na obra.
                  </p>
                </div>

                <button
                  onClick={handleCopyTechLink}
                  className="py-2 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 shrink-0 transition-all shadow-md"
                >
                  {copiedTechLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedTechLink ? 'Copiado!' : 'Copiar Resumo da Ficha'}</span>
                </button>
              </div>

              {/* Material List Table */}
              <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
                <div className="p-4 bg-slate-100 border-b border-slate-200 font-black text-xs text-slate-800 uppercase tracking-wider flex items-center justify-between">
                  <span>Insumos Reservados para este Ambiente ({currentRoom.name})</span>
                  <span className="text-[11px] text-slate-500 font-medium">Área total: {Area} m²</span>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  <div className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-xs">01</div>
                      <div>
                        <div className="font-extrabold text-slate-900">
                          Placas Drywall {currentRoom.placaType} (1.20 x 2.40m x 12.5mm)
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {fullBoardsCount} inteiras + {cutBoardsCount} recortes ({wastePercent}% margem de perda)
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-base text-indigo-950">{calculatedPlacasNeeded} un</span>
                    </div>
                  </div>

                  <div className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-xs">02</div>
                      <div>
                        <div className="font-extrabold text-slate-900">Perfis Metálicos F47 / Canaleta F530</div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {f47LinesCount} eixos longitudinal a cada {profileSpacingCm}cm
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-base text-indigo-950">{f47TotalMeters}m</span>
                    </div>
                  </div>

                  <div className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-xs">03</div>
                      <div>
                        <div className="font-extrabold text-slate-900">Conjuntos de Tirante de Aço + Regulador F530</div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          Fixação na laje por bucha de nylon de 6mm com gancho
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-base text-indigo-950">{totalTirantes} un</span>
                    </div>
                  </div>

                  {currentRoom.hasTabica && (
                    <div className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-xs">04</div>
                        <div>
                          <div className="font-extrabold text-slate-900">Tabica Perimetral Branca (3 metros)</div>
                          <div className="text-[11px] text-slate-500 font-medium">
                            Efeito junta de dilatação / forro flutuante
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-black text-base text-indigo-950">{Math.ceil(Perim / 3)} barras ({Perim}m)</span>
                      </div>
                    </div>
                  )}

                  <div className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-xs">05</div>
                      <div>
                        <div className="font-extrabold text-slate-900">Parafuso TA 25 (Gesso x Metal)</div>
                        <div className="text-[11px] text-slate-500 font-medium">Fosfatado ponta agulha</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-base text-indigo-950">{totalScrewsTA25} un</span>
                    </div>
                  </div>

                  <div className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-xs">06</div>
                      <div>
                        <div className="font-extrabold text-slate-900">Fita Papel Microperfurada para Juntas</div>
                        <div className="text-[11px] text-slate-500 font-medium">Tratamento de emendas entre chapas</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-base text-indigo-950">{Math.ceil(Area * 1.6)} metros</span>
                    </div>
                  </div>

                  <div className="p-3.5 flex items-center justify-between hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl font-bold text-xs">07</div>
                      <div>
                        <div className="font-extrabold text-slate-900">Massa para Drywall (Balde/Saco)</div>
                        <div className="text-[11px] text-slate-500 font-medium">Rendimento médio ~0.5kg/m²</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-black text-base text-indigo-950">{Math.ceil(Area * 0.55)} kg</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 5: GESSOCAD 3D INTERATIVO (MODELO DE TESTE COM LED PERIMETRAL, F47, 2D E OFFLINE) */}
          {viewTab === 'gessocad_3d' && (
            <div className="print:hidden">
              <Suspense fallback={<p className="p-8 text-center text-sm text-slate-500">Carregando 3D…</p>}>
                <GessoCadStudio room={currentRoom} />
              </Suspense>
            </div>
          )}

        </div>

        {/* MODAL FOOTER */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between shrink-0 print:hidden">
          <button
            onClick={onClose}
            className="py-2.5 px-4 bg-white hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs border border-slate-300 transition-colors"
          >
            Fechar Desenho
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintBlueprint}
              className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Ficha Técnica de Montagem</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
