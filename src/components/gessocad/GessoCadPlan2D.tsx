import React, { useRef } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import {
  GessoCadCalculation,
  GessoCadProject,
  getBoardColorPalette,
} from '../../types/gessocad';

interface GessoCadPlan2DProps {
  project: GessoCadProject;
  calculation: GessoCadCalculation;
  floorPlanUrl: string | null;
  floorPlanName: string | null;
  onUploadFloorPlan: (file: File) => void;
  onRemoveFloorPlan: () => void;
  onOpacityChange: (opacity: number) => void;
}

export const GessoCadPlan2D: React.FC<GessoCadPlan2DProps> = ({
  project,
  calculation,
  floorPlanUrl,
  floorPlanName,
  onUploadFloorPlan,
  onRemoveFloorPlan,
  onOpacityChange,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const boardPalette = getBoardColorPalette(project.placaType);

  const scale = 90; // px per meter
  const wPx = project.largura * scale;
  const lPx = project.comprimento * scale;
  const sPx = calculation.effectiveSancaWidth * scale;
  const pad = 64;

  const spacingM = project.espacamentoF47Cm === 40 ? 0.4 : 0.6;
  const f47PositionsY: number[] = [];
  for (let y = 0.15; y < project.comprimento; y += spacingM) {
    f47PositionsY.push(y * scale);
  }

  return (
    <div className="space-y-5">
      {/* Floor-plan underlay upload toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadFloorPlan(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{floorPlanUrl ? 'Trocar planta de fundo' : 'Subir imagem da planta'}</span>
          </button>

          {floorPlanName && (
            <span className="text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
              {floorPlanName}
            </span>
          )}

          {floorPlanUrl && (
            <button
              type="button"
              onClick={onRemoveFloorPlan}
              className="px-2.5 py-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remover</span>
            </button>
          )}
        </div>

        {floorPlanUrl && (
          <label className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
            <span>Opacidade</span>
            <input
              type="range"
              min={0.1}
              max={0.85}
              step={0.05}
              value={project.opacidadePlanta}
              onChange={(e) => onOpacityChange(Number(e.target.value))}
              className="w-28 accent-indigo-600 cursor-pointer"
            />
            <span className="font-mono tabular-nums w-9 text-right">
              {Math.round(project.opacidadePlanta * 100)}%
            </span>
          </label>
        )}
      </div>

      {/* 2D SVG Plan with 50% Staggered Bond Pagination */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Planta de Paginação 2D com Amarração Desencontrada (50%)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Placa {project.placaType} · {project.placaLargura.toFixed(2)} × {project.placaComprimento.toFixed(2)} m · Perfis F47 a cada {project.espacamentoF47Cm} cm
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-xs border inline-block"
                style={{ backgroundColor: boardPalette.fill2d, borderColor: boardPalette.stroke2d }}
              />
              Inteiras ({calculation.fullBoardsCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs border border-amber-600 bg-amber-100 inline-block" />
              Cortes ({calculation.cutBoardsCount})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-0.5 bg-indigo-500 inline-block" />
              F47 ({calculation.f47Linhas})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-sky-600 inline-block" />
              Sanca ({Math.round(calculation.effectiveSancaWidth * 100)} cm)
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 flex justify-center">
          <svg
            viewBox={`0 0 ${wPx + pad * 2} ${lPx + pad * 2}`}
            className="w-full max-w-3xl h-auto select-none font-sans"
            style={{ minWidth: '300px' }}
          >
            <g transform={`translate(${pad}, ${pad})`}>
              {/* Room Background */}
              <rect
                width={wPx}
                height={lPx}
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth={3}
              />

              {/* Staggered Drywall Board Pieces */}
              {calculation.boardPieces.map((piece) => {
                const x = piece.xStart * scale;
                const y = piece.yStart * scale;
                const pwPx = piece.pieceL * scale;
                const phPx = piece.pieceW * scale;
                const canFitFullLabel = pwPx >= 64 && phPx >= 40;

                return (
                  <g key={piece.id}>
                    <rect
                      x={x + 1.5}
                      y={y + 1.5}
                      width={Math.max(4, pwPx - 3)}
                      height={Math.max(4, phPx - 3)}
                      fill={piece.isFull ? boardPalette.fill2d : '#fef3c7'}
                      fillOpacity={floorPlanUrl ? 0.72 : 1}
                      stroke={piece.isFull ? boardPalette.stroke2d : '#d97706'}
                      strokeWidth={piece.isFull ? 1.5 : 2}
                      strokeDasharray={piece.isFull ? undefined : '5 3'}
                    />
                    {canFitFullLabel ? (
                      <>
                        <text
                          x={x + pwPx / 2}
                          y={y + phPx / 2 - 6}
                          textAnchor="middle"
                          fontSize={11}
                          fontWeight="700"
                          fill={piece.isFull ? boardPalette.text2d : '#92400e'}
                        >
                          {piece.label} {piece.isFull ? 'Int.' : 'Corte'}
                        </text>
                        <text
                          x={x + pwPx / 2}
                          y={y + phPx / 2 + 9}
                          textAnchor="middle"
                          fontSize={10}
                          fill="#475569"
                          fontFamily="monospace"
                        >
                          {Math.round(piece.pieceL * 100)}×{Math.round(piece.pieceW * 100)}cm
                        </text>
                      </>
                    ) : (
                      <text
                        x={x + pwPx / 2}
                        y={y + phPx / 2 + 3}
                        textAnchor="middle"
                        fontSize={9}
                        fontWeight="700"
                        fill="#92400e"
                      >
                        {piece.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Uploaded floor-plan image underlay */}
              {floorPlanUrl && (
                <image
                  href={floorPlanUrl}
                  x={0}
                  y={0}
                  width={wPx}
                  height={lPx}
                  opacity={project.opacidadePlanta}
                  preserveAspectRatio="none"
                />
              )}

              {/* Tabica perimeter shadow gap */}
              {project.possuiTabica && (
                <rect
                  x={2.5}
                  y={2.5}
                  width={Math.max(4, wPx - 5)}
                  height={Math.max(4, lPx - 5)}
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              )}

              {/* F47 metal profile axes */}
              {project.mostrarGradeF47 &&
                f47PositionsY.map((yPos, idx) => (
                  <line
                    key={`f47_${idx}`}
                    x1={0}
                    y1={yPos}
                    x2={wPx}
                    y2={yPos}
                    stroke="#6366f1"
                    strokeWidth={1.8}
                    strokeDasharray="8 5"
                    opacity={0.78}
                  />
                ))}

              {/* Perimeter Sanca inner opening dashed border */}
              <rect
                x={sPx}
                y={sPx}
                width={Math.max(0, wPx - sPx * 2)}
                height={Math.max(0, lPx - sPx * 2)}
                fill="none"
                stroke="#0284c7"
                strokeWidth={2.5}
                strokeDasharray="7 4"
              />

              {/* Width dimension line (top) */}
              <g transform="translate(0, -24)">
                <line x1={0} y1={0} x2={wPx} y2={0} stroke="#0f172a" strokeWidth={1.5} />
                <line x1={0} y1={-6} x2={0} y2={6} stroke="#0f172a" strokeWidth={1.5} />
                <line x1={wPx} y1={-6} x2={wPx} y2={6} stroke="#0f172a" strokeWidth={1.5} />
                <rect x={wPx / 2 - 48} y={-11} width={96} height={20} rx={4} fill="#0f172a" />
                <text
                  x={wPx / 2}
                  y={3}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight="700"
                  fill="#ffffff"
                  fontFamily="monospace"
                >
                  {project.largura.toFixed(2)} m
                </text>
              </g>

              {/* Length dimension line (left) */}
              <g transform="translate(-26, 0)">
                <line x1={0} y1={0} x2={0} y2={lPx} stroke="#0f172a" strokeWidth={1.5} />
                <line x1={-6} y1={0} x2={6} y2={0} stroke="#0f172a" strokeWidth={1.5} />
                <line x1={-6} y1={lPx} x2={6} y2={lPx} stroke="#0f172a" strokeWidth={1.5} />
                <g transform={`translate(-10, ${lPx / 2}) rotate(-90)`}>
                  <rect x={-46} y={-10} width={92} height={20} rx={4} fill="#0f172a" />
                  <text
                    x={0}
                    y={4}
                    textAnchor="middle"
                    fontSize={11}
                    fontWeight="700"
                    fill="#ffffff"
                    fontFamily="monospace"
                  >
                    {project.comprimento.toFixed(2)} m
                  </text>
                </g>
              </g>
            </g>
          </svg>
        </div>

        {/* Cuts schedule table */}
        {calculation.cutsList.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Mapa de recortes necessários ({calculation.cutsList.length} peças)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2 pr-4 font-semibold">Peça</th>
                    <th className="py-2 pr-4 font-semibold">Faixa / Coluna</th>
                    <th className="py-2 pr-4 font-semibold">Medida do corte</th>
                    <th className="py-2 font-semibold">Observação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {calculation.cutsList.map((cut) => (
                    <tr key={cut.id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-1.5 pr-4 font-mono font-bold text-amber-700 dark:text-amber-400">
                        {cut.label}
                      </td>
                      <td className="py-1.5 pr-4 tabular-nums">
                        Linha {cut.row} · Col {cut.col}
                      </td>
                      <td className="py-1.5 pr-4 font-mono tabular-nums font-semibold">
                        {Math.round(cut.pieceL * 100)} × {Math.round(cut.pieceW * 100)} cm
                      </td>
                      <td className="py-1.5 text-slate-500 dark:text-slate-400">
                        {cut.staggered ? 'Amarração 50%' : 'Fechamento'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
