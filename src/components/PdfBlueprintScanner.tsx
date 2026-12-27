import React, { useState } from 'react';
import { Room, ServiceType } from '../types';
import { 
  FileUp, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Ruler, 
  Plus, 
  X, 
  Building, 
  FileText,
  Layers
} from 'lucide-react';

interface PdfBlueprintScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onImportRooms: (rooms: Partial<Room>[], summaryNote?: string) => void;
}

export const PdfBlueprintScanner: React.FC<PdfBlueprintScannerProps> = ({
  isOpen,
  onClose,
  onImportRooms,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<{
    projectSummary: string;
    scaleDetected?: string;
    rooms: {
      name: string;
      areaM2: number;
      lengthM?: number;
      widthM?: number;
      wallHeightM?: number;
      suggestedType?: ServiceType;
      notes?: string;
      selected: boolean;
    }[];
  } | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setErrorMessage(null);

      // Preview URL for image or PDF
      if (selectedFile.type.startsWith('image/')) {
        setFilePreviewUrl(URL.createObjectURL(selectedFile));
      } else {
        setFilePreviewUrl(null);
      }
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setErrorMessage(null);
    setAnalysisResult(null);

    try {
      // Convert file to base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error('Não foi possível ler o arquivo enviado.'));
        reader.readAsDataURL(file);
      });

      const response = await fetch('/api/analyze-blueprint', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileBase64: base64Data,
          mimeType: file.type || 'application/pdf',
        }),
      });

      // The hosting layer can answer with a non-JSON page (e.g. file too large)
      const resData = await response.json().catch(() => ({}));

      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Falha ao analisar o arquivo da planta.');
      }

      const data = resData.data;

      setAnalysisResult({
        projectSummary: data.projectSummary || 'Planta analisada com sucesso.',
        scaleDetected: data.scaleDetected,
        rooms: (data.rooms || []).map((r: any) => ({
          name: r.name || 'Cômodo Sem Nome',
          areaM2: Number(r.areaM2) || 12.0,
          lengthM: Number(r.lengthM) || Math.sqrt(Number(r.areaM2) || 12),
          widthM: Number(r.widthM) || Math.sqrt(Number(r.areaM2) || 12),
          wallHeightM: Number(r.wallHeightM) || 2.70,
          suggestedType: (r.suggestedType as ServiceType) || 'forro',
          notes: r.notes || '',
          selected: true,
        })),
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Ocorreu um erro ao conectar ao leitor de plantas.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleRoomSelection = (index: number) => {
    if (!analysisResult) return;
    const updated = [...analysisResult.rooms];
    updated[index].selected = !updated[index].selected;
    setAnalysisResult({ ...analysisResult, rooms: updated });
  };

  const updateRoomArea = (index: number, newArea: number) => {
    if (!analysisResult) return;
    const updated = [...analysisResult.rooms];
    updated[index].areaM2 = newArea;
    setAnalysisResult({ ...analysisResult, rooms: updated });
  };

  const handleApplyImport = () => {
    if (!analysisResult) return;

    const selectedRooms = analysisResult.rooms
      .filter((r) => r.selected)
      .map((r) => ({
        name: r.name,
        areaM2: r.areaM2,
        lengthM: r.lengthM || Math.round(Math.sqrt(r.areaM2) * 100) / 100,
        widthM: r.widthM || Math.round(Math.sqrt(r.areaM2) * 100) / 100,
        wallHeightM: r.wallHeightM || 2.70,
        serviceType: r.suggestedType || 'forro',
        customNotes: `Importado de Planta PDF. ${r.notes || ''}`,
      }));

    if (selectedRooms.length === 0) {
      setErrorMessage('Selecione pelo menos um cômodo para importar.');
      return;
    }

    onImportRooms(selectedRooms, analysisResult.projectSummary);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-2xl shadow-xl text-slate-900 my-auto overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-amber-100 border border-amber-300 rounded-xl text-amber-900 font-bold">
              <Sparkles className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 leading-tight">
                Leitor Automático de Planta (PDF / Imagem)
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                A AI analisa a planta e reconhece automaticamente os metros quadrados (m²) de cada ambiente
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* File Upload Box */}
          {!analysisResult && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/30 rounded-2xl p-6 sm:p-8 text-center transition-all cursor-pointer relative group">
                <input
                  type="file"
                  accept="application/pdf,image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />

                <div className="w-14 h-14 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                  <FileUp className="w-7 h-7" />
                </div>

                <div className="font-bold text-sm text-slate-900">
                  {file ? file.name : 'Clique para selecionar a Planta Baixa (PDF ou Imagem)'}
                </div>
                <div className="text-xs text-slate-500 font-medium mt-1">
                  Suporta arquivos PDF, PNG, JPG ou WEBP de projetos arquitetônicos
                </div>

                {file && (
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{(file.size / (1024 * 1024)).toFixed(2)} MB selecionados</span>
                  </div>
                )}
              </div>

              {/* Image Preview if available */}
              {filePreviewUrl && (
                <div className="rounded-xl overflow-hidden border border-slate-200 max-h-48 bg-slate-100 flex items-center justify-center">
                  <img src={filePreviewUrl} alt="Planta Baixa" className="max-h-48 object-contain" />
                </div>
              )}

              {/* Action Button */}
              {file && (
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Analisando Planta & Calculando m² com IA...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Iniciar Reconhecimento Automático de Cômodos</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Analysis Result Table */}
          {analysisResult && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1">
                <div className="flex items-center justify-between text-emerald-900 font-bold">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Planta Processada com Sucesso
                  </span>
                  {analysisResult.scaleDetected && (
                    <span className="bg-white border border-emerald-300 px-2 py-0.5 rounded text-[10px] text-emerald-900 font-bold">
                      Escala: {analysisResult.scaleDetected}
                    </span>
                  )}
                </div>
                <p className="text-slate-700 font-medium pt-1">{analysisResult.projectSummary}</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Cômodos Detectados ({analysisResult.rooms.length})
                  </h3>
                  <span className="text-xs text-emerald-800 font-bold">
                    Você pode ajustar os m² diretamente antes de importar
                  </span>
                </div>

                <div className="space-y-2">
                  {analysisResult.rooms.map((room, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        room.selected
                          ? 'bg-white border-emerald-500 shadow-2xs'
                          : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={room.selected}
                          onChange={() => toggleRoomSelection(idx)}
                          className="w-4 h-4 rounded bg-slate-50 border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                        />
                        <div>
                          <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                            <Building className="w-3.5 h-3.5 text-amber-600" />
                            {room.name}
                          </div>
                          {room.notes && (
                            <div className="text-[11px] text-slate-500 font-medium italic">
                              {room.notes}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pl-7 sm:pl-0">
                        <div className="flex items-center gap-1 text-xs text-slate-700 font-medium">
                          <Ruler className="w-3.5 h-3.5 text-slate-400" />
                          <span>Área:</span>
                          <input
                            type="number"
                            step="0.1"
                            value={room.areaM2}
                            onChange={(e) => updateRoomArea(idx, parseFloat(e.target.value) || 0)}
                            className="w-16 px-2 py-1 bg-slate-50 border border-slate-300 rounded text-emerald-900 font-bold text-xs text-center focus:outline-none focus:border-emerald-500"
                          />
                          <span className="font-bold text-emerald-800">m²</span>
                        </div>

                        <span className="text-[10px] uppercase font-bold px-2 py-1 bg-slate-100 border border-slate-200 rounded text-slate-700">
                          {room.suggestedType === 'parede_divisoria' ? 'Divisória' : 'Forro'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action bar */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAnalysisResult(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition-colors"
                >
                  Analisar Outra Planta
                </button>

                <button
                  type="button"
                  onClick={handleApplyImport}
                  className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Importar Cômodos Selecionados para o Orçamento</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
