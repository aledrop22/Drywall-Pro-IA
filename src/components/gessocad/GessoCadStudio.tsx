import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CloudUpload, CloudDownload, CheckCircle2, WifiOff, Box, Grid, Calculator } from 'lucide-react';
import { PlacaType, Room } from '../../types';
import {
  BOARD_SIZE_PRESETS,
  calculateGessoCad,
  clampNumber,
  createDefaultProjectFromRoom,
  GessoCadProject,
  GessoCadSyncStatus,
  round2,
} from '../../types/gessocad';
import {
  deleteFloorPlanBlobLocal,
  getFloorPlanBlobLocal,
  getGessoCadProjectLocal,
  saveFloorPlanBlobLocal,
  saveGessoCadProjectLocal,
} from '../../lib/gessoCadDb';
import {
  loadGessoCadProjectFromFirestore,
  syncGessoCadProjectToFirestore,
  testFirestoreConnection,
} from '../../lib/gessoCadCloudSync';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { GessoCadPlan2D } from './GessoCadPlan2D';
import { GessoCadScene3D } from './GessoCadScene3D';

interface GessoCadStudioProps {
  room: Room;
}

// A nuvem só pode ser ligada quando houver login real e regras do Firestore por empresa.
// Até lá, os projetos 3D ficam apenas neste aparelho (IndexedDB).
const CLOUD_SYNC_ENABLED = false;

type StudioSubTab = '2d' | '3d' | 'orcamento';

export const GessoCadStudio: React.FC<GessoCadStudioProps> = ({ room }) => {
  const isOnline = useOnlineStatus();
  const [subTab, setSubTab] = useState<StudioSubTab>('3d');
  const [project, setProject] = useState<GessoCadProject>(() => createDefaultProjectFromRoom(room));
  const [syncStatus, setSyncStatus] = useState<GessoCadSyncStatus>('local');
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const [floorPlanUrl, setFloorPlanUrl] = useState<string | null>(null);
  const [floorPlanName, setFloorPlanName] = useState<string | null>(null);
  const floorPlanUrlRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const isHydratingRef = useRef(true);

  const replaceObjectUrl = (nextUrl: string | null) => {
    if (floorPlanUrlRef.current) {
      URL.revokeObjectURL(floorPlanUrlRef.current);
    }
    floorPlanUrlRef.current = nextUrl;
    setFloorPlanUrl(nextUrl);
  };

  // Validate Firestore connectivity once when studio mounts
  useEffect(() => {
    if (CLOUD_SYNC_ENABLED && isOnline) {
      void testFirestoreConnection();
    }
  }, [isOnline]);

  // Hydrate project and floor-plan blob from IndexedDB when active room changes
  useEffect(() => {
    let active = true;
    isHydratingRef.current = true;
    const baseProject = createDefaultProjectFromRoom(room);

    (async () => {
      try {
        const stored = await getGessoCadProjectLocal(baseProject.id);
        if (!active) return;

        if (stored?.project) {
          setProject(stored.project);
          setSyncStatus(stored.syncStatus);
        } else {
          setProject(baseProject);
          setSyncStatus('local');
        }

        const storedImg = await getFloorPlanBlobLocal(baseProject.id);
        if (!active) return;
        if (storedImg?.blob) {
          replaceObjectUrl(URL.createObjectURL(storedImg.blob));
          setFloorPlanName(storedImg.fileName);
        } else {
          replaceObjectUrl(null);
          setFloorPlanName(null);
        }
      } catch (err) {
        console.warn('Falha ao ler rascunho offline do IndexedDB:', err);
        if (active) {
          setProject(baseProject);
          setSyncStatus('local');
        }
      } finally {
        if (active) {
          isHydratingRef.current = false;
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [room.id]);

  // Clean up object URL and debounce timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (floorPlanUrlRef.current) URL.revokeObjectURL(floorPlanUrlRef.current);
    };
  }, []);

  // Debounced auto-save to IndexedDB (never writes to Firestore on slider drags!)
  useEffect(() => {
    if (isHydratingRef.current) return;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);

    saveTimerRef.current = window.setTimeout(() => {
      saveGessoCadProjectLocal(project, syncStatus).catch((err) => {
        console.warn('Erro ao salvar localmente no IndexedDB:', err);
      });
    }, 250);
  }, [project, syncStatus]);

  const handleUpdateProject = <K extends keyof GessoCadProject>(
    key: K,
    value: GessoCadProject[K]
  ) => {
    setProject((prev) => ({
      ...prev,
      [key]: value,
      atualizadoEm: new Date().toISOString(),
    }));
    setSyncStatus('pending');
    setSyncFeedback(null);
  };

  const handleUploadFloorPlan = async (file: File) => {
    try {
      await saveFloorPlanBlobLocal(project.id, file, file.name);
      replaceObjectUrl(URL.createObjectURL(file));
      setFloorPlanName(file.name);
      setSyncFeedback('Imagem da planta salva no aparelho (IndexedDB).');
    } catch (err) {
      console.error('Erro ao salvar imagem da planta:', err);
      setSyncFeedback('Não foi possível salvar a imagem neste aparelho.');
    }
  };

  const handleRemoveFloorPlan = async () => {
    try {
      await deleteFloorPlanBlobLocal(project.id);
      replaceObjectUrl(null);
      setFloorPlanName(null);
      setSyncFeedback('Planta de fundo removida do aparelho.');
    } catch (err) {
      console.error('Erro ao remover imagem da planta:', err);
    }
  };

  const handleSyncToCloud = async () => {
    if (!isOnline) {
      setSyncFeedback('Sem internet agora. Tudo continua salvo offline neste aparelho.');
      return;
    }

    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      const saved = await syncGessoCadProjectToFirestore(project);
      setProject(saved);
      setSyncStatus('synced');
      await saveGessoCadProjectLocal(saved, 'synced');
      setSyncFeedback('Parâmetros sincronizados no Firestore com sucesso.');
    } catch {
      setSyncFeedback('Falha ao sincronizar com o Firestore. Rascunho segue salvo localmente.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePullFromCloud = async () => {
    if (!isOnline) {
      setSyncFeedback('Conecte-se à internet para buscar a versão salva na nuvem.');
      return;
    }

    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      const remote = await loadGessoCadProjectFromFirestore(project.id);
      if (remote) {
        setProject(remote);
        setSyncStatus('synced');
        await saveGessoCadProjectLocal(remote, 'synced');
        setSyncFeedback('Versão da nuvem carregada com sucesso.');
      } else {
        setSyncFeedback('Nenhuma versão encontrada na nuvem para este ambiente.');
      }
    } catch {
      setSyncFeedback('Não foi possível consultar o Firestore agora.');
    } finally {
      setIsSyncing(false);
    }
  };

  const calculation = useMemo(() => calculateGessoCad(project), [project]);

  const syncLabel =
    !CLOUD_SYNC_ENABLED
      ? 'Salvo neste aparelho'
      : syncStatus === 'synced'
      ? 'Sincronizado na nuvem'
      : syncStatus === 'pending'
      ? 'Alterações pendentes'
      : 'Salvo neste aparelho';

  return (
    <div className="space-y-4">
      {/* Top Studio Bar: sub-tabs + real connectivity & sync status */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          {(
            [
              { id: '3d', label: '3D Maquete e LED', icon: Box },
              { id: '2d', label: '2D Planta e Cortes', icon: Grid },
              { id: 'orcamento', label: 'Resumo e Orçamento', icon: Calculator },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
            {isOnline ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            )}
            <span className="font-semibold">{isOnline ? 'Online' : 'Offline'}</span>
            <span aria-hidden="true">·</span>
            <span>{syncLabel}</span>
          </div>

          {CLOUD_SYNC_ENABLED && (
            <>
              <button
                type="button"
                disabled={isSyncing}
                onClick={handlePullFromCloud}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                title="Buscar últimos parâmetros salvos no Firestore"
              >
                <CloudDownload className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Baixar</span>
              </button>

              <button
                type="button"
                disabled={isSyncing}
                onClick={handleSyncToCloud}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                <CloudUpload className="w-3.5 h-3.5" />
                <span>{isSyncing ? 'Sincronizando…' : 'Sincronizar Nuvem'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {syncFeedback && (
        <div className="text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2">
          {syncFeedback}
        </div>
      )}

      {/* Compact Room & Board Parameter Strip (shown on 2D and Budget; 3D uses bottom dock to keep viewport unobstructed) */}
      {subTab !== '3d' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Largura (m)</span>
            <input
              type="number"
              step={0.05}
              min={0.8}
              max={30}
              value={project.largura}
              onChange={(e) => handleUpdateProject('largura', round2(clampNumber(Number(e.target.value), 0.8, 30)))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono tabular-nums font-semibold text-slate-900 dark:text-white"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Comprimento (m)</span>
            <input
              type="number"
              step={0.05}
              min={0.8}
              max={30}
              value={project.comprimento}
              onChange={(e) => handleUpdateProject('comprimento', round2(clampNumber(Number(e.target.value), 0.8, 30)))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono tabular-nums font-semibold text-slate-900 dark:text-white"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Pé-direito (m)</span>
            <input
              type="number"
              step={0.05}
              min={2.0}
              max={8.0}
              value={project.peDireito}
              onChange={(e) => handleUpdateProject('peDireito', round2(clampNumber(Number(e.target.value), 2.0, 8.0)))}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono tabular-nums font-semibold text-slate-900 dark:text-white"
            />
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Placa</span>
            <select
              value={project.placaType}
              onChange={(e) => handleUpdateProject('placaType', e.target.value as PlacaType)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-semibold text-slate-900 dark:text-white"
            >
              <option value="ST">ST Branca</option>
              <option value="RU">RU Verde</option>
              <option value="RF">RF Rosa</option>
              <option value="Performa">Performa</option>
              <option value="Cimentícia">Cimentícia</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Dimensão placa</span>
            <select
              value={`${project.placaLargura.toFixed(2)}x${project.placaComprimento.toFixed(2)}`}
              onChange={(e) => {
                const preset = BOARD_SIZE_PRESETS.find(
                  (p) => `${p.width.toFixed(2)}x${p.length.toFixed(2)}` === e.target.value
                );
                if (preset) {
                  handleUpdateProject('placaLargura', preset.width);
                  handleUpdateProject('placaComprimento', preset.length);
                }
              }}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-semibold text-slate-900 dark:text-white"
            >
              {BOARD_SIZE_PRESETS.map((p) => (
                <option key={p.id} value={`${p.width.toFixed(2)}x${p.length.toFixed(2)}`}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Eixo F47</span>
            <select
              value={project.espacamentoF47Cm}
              onChange={(e) => handleUpdateProject('espacamentoF47Cm', Number(e.target.value) === 40 ? 40 : 60)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-semibold text-slate-900 dark:text-white"
            >
              <option value={60}>60 cm (Padrão)</option>
              <option value={40}>40 cm (Reforçado)</option>
            </select>
          </label>
        </div>
      )}

      {/* Active Sub-View */}
      {subTab === '3d' && (
        <GessoCadScene3D
          project={project}
          calculation={calculation}
          onUpdateProject={handleUpdateProject}
        />
      )}

      {subTab === '2d' && (
        <GessoCadPlan2D
          project={project}
          calculation={calculation}
          floorPlanUrl={floorPlanUrl}
          floorPlanName={floorPlanName}
          onUploadFloorPlan={handleUploadFloorPlan}
          onRemoveFloorPlan={handleRemoveFloorPlan}
          onOpacityChange={(val) => handleUpdateProject('opacidadePlanta', val)}
        />
      )}

      {subTab === 'orcamento' && (
        <div className="space-y-5">
          {/* Commercial Parameters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Nome do ambiente
              </span>
              <input
                type="text"
                maxLength={120}
                value={project.nomeComodo}
                onChange={(e) => handleUpdateProject('nomeComodo', e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-semibold text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Margem de perda (%)
              </span>
              <input
                type="number"
                min={0}
                max={40}
                step={1}
                value={project.margemPerda}
                onChange={(e) => handleUpdateProject('margemPerda', clampNumber(Number(e.target.value), 0, 40))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono tabular-nums font-semibold text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Referência R$ / m² (mat. + MO)
              </span>
              <input
                type="number"
                min={0}
                max={10000}
                step={1}
                value={project.precoPorM2}
                onChange={(e) => handleUpdateProject('precoPorM2', clampNumber(Number(e.target.value), 0, 10000))}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono tabular-nums font-semibold text-slate-900 dark:text-white"
              />
            </label>
          </div>

          {/* Key Totals */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Área líquida</div>
              <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {calculation.areaForro.toFixed(2)} m²
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                c/ perda: {calculation.areaComPerda.toFixed(2)} m²
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Placas ({project.placaType})</div>
              <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {calculation.qtdPlacasComPerda} un
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {calculation.fullBoardsCount} int. + {calculation.cutBoardsCount} recortes
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Fita de LED (sanca)</div>
              <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {calculation.perimetroInternoSanca.toFixed(2)} m
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {project.ledAtivo ? `${project.ledTemperaturaK}K ativa` : 'LED desligado'}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
              <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">Estimativa total</div>
              <div className="text-xl font-black font-mono tabular-nums text-emerald-900 dark:text-emerald-200 mt-1">
                R$ {calculation.valorTotalEstimado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5 tabular-nums">
                R$ {project.precoPorM2.toFixed(2)}/m² × {calculation.areaComPerda.toFixed(2)} m²
              </div>
            </div>
          </div>

          {/* Complete ABNT Material Takeoff */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white">
                Quantitativo técnico completo (ABNT NBR 15758)
              </h4>
              <span className="text-slate-500 dark:text-slate-400">
                Perímetro: {calculation.perimetro.toFixed(2)} m
              </span>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {[
                { label: `Placas Drywall ${project.placaType} (${project.placaLargura.toFixed(2)}×${project.placaComprimento.toFixed(2)}m)`, value: `${calculation.qtdPlacasComPerda} un` },
                { label: `Perfis F47 (${calculation.f47Linhas} eixos a cada ${project.espacamentoF47Cm} cm)`, value: `${calculation.f47MetrosTotais.toFixed(1)} m` },
                { label: 'Tirantes / Reguladores F530', value: `${calculation.tirantesQtd} conj.` },
                ...(project.possuiTabica
                  ? [{ label: `Tabica perimetral branca (barras de 3 m)`, value: `${calculation.tabicaBarras3m} barras (${calculation.perimetro.toFixed(1)} m)` }]
                  : []),
                { label: 'Parafusos TA25 (gesso × metal)', value: `${calculation.parafusosTA25} un` },
                { label: 'Parafusos TAP13 (metal × metal)', value: `${calculation.parafusosTAP13} un` },
                { label: 'Fita de papel microperfurada', value: `${calculation.fitaMetros} m` },
                { label: 'Massa para Drywall', value: `${calculation.massaKg} kg` },
                { label: 'Fita LED linear (perímetro interno da sanca)', value: `${calculation.perimetroInternoSanca.toFixed(2)} m` },
              ].map((row, idx) => (
                <div key={idx} className="px-4 py-2.5 flex items-center justify-between gap-4">
                  <span className="text-slate-700 dark:text-slate-300">{row.label}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Imagens da planta baixa e os parâmetros do projeto 3D ficam salvos apenas neste aparelho.
          </p>
        </div>
      )}
    </div>
  );
};
