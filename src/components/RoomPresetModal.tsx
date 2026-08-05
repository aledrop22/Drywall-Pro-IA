import React, { useState } from 'react';
import { 
  X, 
  Check, 
  Home, 
  Building, 
  Sparkles, 
  Ruler, 
  Plus, 
  Trash2, 
  Bed, 
  Tv, 
  Bath, 
  Utensils, 
  Flame, 
  Sun, 
  ShieldAlert, 
  Layers, 
  ChevronRight,
  Maximize2
} from 'lucide-react';
import { Room, ServiceType, PlacaType, TiranteStyle, MassaType, FitaType } from '../types';

export interface RoomPresetOption {
  id: string;
  category: 'padrao' | 'quartos' | 'molhadas' | 'gourmet_varanda' | 'decorativo_divisoria';
  name: string;
  description: string;
  serviceType: ServiceType;
  placaType: PlacaType;
  defaultLengthM: number;
  defaultWidthM: number;
  defaultAreaM2: number;
  defaultWallHeightM: number; // Pé Direito
  hasTabica: boolean;
  hasLadeAcoustica: boolean;
  badge?: string;
  badgeColor?: string;
}

export const ROOM_PRESETS: RoomPresetOption[] = [
  // Quartos e Salas
  {
    id: 'pr_sala',
    category: 'quartos',
    name: 'Sala de Estar e Jantar',
    description: 'Paredes retas, forro rebaixado continuo com tabica perimetral',
    serviceType: 'forro',
    placaType: 'ST',
    defaultLengthM: 4.5,
    defaultWidthM: 4.0,
    defaultAreaM2: 18.0,
    defaultWallHeightM: 2.70,
    hasTabica: true,
    hasLadeAcoustica: false,
    badge: 'Mais Utilizado'
  },
  {
    id: 'pr_quarto1',
    category: 'quartos',
    name: 'Quarto 1 (Suíte Casal)',
    description: 'Forro rebaixado liso, excelente acabamento para iluminação spot',
    serviceType: 'forro',
    placaType: 'ST',
    defaultLengthM: 4.0,
    defaultWidthM: 3.5,
    defaultAreaM2: 14.0,
    defaultWallHeightM: 2.70,
    hasTabica: true,
    hasLadeAcoustica: false,
  },
  {
    id: 'pr_quarto2',
    category: 'quartos',
    name: 'Quarto 2 (Dormitório)',
    description: 'Forro rebaixado para quarto de solteiro ou escritório',
    serviceType: 'forro',
    placaType: 'ST',
    defaultLengthM: 3.5,
    defaultWidthM: 3.0,
    defaultAreaM2: 10.5,
    defaultWallHeightM: 2.70,
    hasTabica: true,
    hasLadeAcoustica: false,
  },
  {
    id: 'pr_hometheater',
    category: 'quartos',
    name: 'Home Theater / Sala TV',
    description: 'Forro rebaixado com isolamento termoacústico de Lã de Rocha',
    serviceType: 'forro',
    placaType: 'ST',
    defaultLengthM: 4.0,
    defaultWidthM: 3.8,
    defaultAreaM2: 15.2,
    defaultWallHeightM: 2.70,
    hasTabica: true,
    hasLadeAcoustica: true,
    badge: 'Isolamento Acústico',
    badgeColor: 'bg-purple-100 text-purple-900 border-purple-300'
  },

  // Áreas Molhadas
  {
    id: 'pr_banheiro',
    category: 'molhadas',
    name: 'Banheiro Social / Suíte',
    description: 'Forro em Drywall com Placa RU Verde (Resistente à Umidade) e vapor',
    serviceType: 'forro',
    placaType: 'RU',
    defaultLengthM: 2.2,
    defaultWidthM: 2.0,
    defaultAreaM2: 4.4,
    defaultWallHeightM: 2.60,
    hasTabica: true,
    hasLadeAcoustica: false,
    badge: 'Placa RU Verde',
    badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300'
  },
  {
    id: 'pr_lavabo',
    category: 'molhadas',
    name: 'Lavabo / W.C. Pequeno',
    description: 'Ambiente compacto para forro rebaixado com Placa RU Verde',
    serviceType: 'forro',
    placaType: 'RU',
    defaultLengthM: 1.8,
    defaultWidthM: 1.5,
    defaultAreaM2: 2.7,
    defaultWallHeightM: 2.60,
    hasTabica: true,
    hasLadeAcoustica: false,
    badge: 'Placa RU Verde'
  },
  {
    id: 'pr_cozinha',
    category: 'molhadas',
    name: 'Cozinha e Lavanderia',
    description: 'Forro em placa hidro-resistente RU para proteção contra gordura e vapor',
    serviceType: 'forro',
    placaType: 'RU',
    defaultLengthM: 3.5,
    defaultWidthM: 2.5,
    defaultAreaM2: 8.75,
    defaultWallHeightM: 2.60,
    hasTabica: true,
    hasLadeAcoustica: false,
    badge: 'Placa RU Verde'
  },

  // Área Gourmet & Varandas (Com Variantes do Usuário)
  {
    id: 'pr_gourmet_parede',
    category: 'gourmet_varanda',
    name: 'Área Gourmet (Parede a Parede)',
    description: 'Área de churrasqueira retangular fechada, encaixada entre paredes paralelas',
    serviceType: 'forro',
    placaType: 'RU',
    defaultLengthM: 6.0,
    defaultWidthM: 3.5,
    defaultAreaM2: 21.0,
    defaultWallHeightM: 2.80,
    hasTabica: true,
    hasLadeAcoustica: false,
    badge: 'Gourmet Reto',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300'
  },
  {
    id: 'pr_gourmet_em_l',
    category: 'gourmet_varanda',
    name: 'Área Gourmet (Formato em L)',
    description: 'Layout em L contornando quinas do imóvel, com cálculo estendido de perímetro',
    serviceType: 'forro',
    placaType: 'RU',
    defaultLengthM: 6.5,
    defaultWidthM: 4.0,
    defaultAreaM2: 26.0,
    defaultWallHeightM: 2.80,
    hasTabica: true,
    hasLadeAcoustica: false,
    badge: 'Formato L Especial',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300'
  },
  {
    id: 'pr_gourmet_banheiro',
    category: 'gourmet_varanda',
    name: 'Área Gourmet com Banheiro Integrado',
    description: 'Conjunto gourmet rebaixado + lavabo acoplado com Placa RU',
    serviceType: 'forro_parede',
    placaType: 'RU',
    defaultLengthM: 7.0,
    defaultWidthM: 4.0,
    defaultAreaM2: 28.0,
    defaultWallHeightM: 2.80,
    hasTabica: true,
    hasLadeAcoustica: true,
    badge: 'Gourmet + Lavabo',
    badgeColor: 'bg-teal-100 text-teal-900 border-teal-300'
  },
  {
    id: 'pr_varanda_parede',
    category: 'gourmet_varanda',
    name: 'Varanda / Sacada (Parede a Parede)',
    description: 'Sacada retangular envidraçada, rebaixamento direto parede a parede',
    serviceType: 'forro',
    placaType: 'RU',
    defaultLengthM: 5.0,
    defaultWidthM: 2.0,
    defaultAreaM2: 10.0,
    defaultWallHeightM: 2.80,
    hasTabica: true,
    hasLadeAcoustica: false,
  },
  {
    id: 'pr_varanda_em_l',
    category: 'gourmet_varanda',
    name: 'Varanda / Sacada (Formato em L / Aberta)',
    description: 'Sacada panorâmica em L, com quinas expostas e reforço de perfis',
    serviceType: 'forro',
    placaType: 'RU',
    defaultLengthM: 5.5,
    defaultWidthM: 2.5,
    defaultAreaM2: 13.75,
    defaultWallHeightM: 2.80,
    hasTabica: true,
    hasLadeAcoustica: false,
    badge: 'Sacada L'
  },

  // Sancas & Divisórias
  {
    id: 'pr_sanca_iluminada',
    category: 'decorativo_divisoria',
    name: 'Sanca Iluminada / Cortineiro',
    description: 'Forro rebaixado decorativo com cortineiro e rasgos para fita LED',
    serviceType: 'sanca',
    placaType: 'ST',
    defaultLengthM: 4.0,
    defaultWidthM: 4.0,
    defaultAreaM2: 16.0,
    defaultWallHeightM: 2.70,
    hasTabica: true,
    hasLadeAcoustica: false,
    badge: 'Decorativo Sanca',
    badgeColor: 'bg-indigo-100 text-indigo-900 border-indigo-300'
  },
  {
    id: 'pr_parede_divisoria',
    category: 'decorativo_divisoria',
    name: 'Parede / Divisória (Dupla Face)',
    description: 'Divisória de ambiente com estruturação de montantes e guia de 48mm ou 70mm',
    serviceType: 'parede_divisoria',
    placaType: 'ST',
    defaultLengthM: 5.0,
    defaultWidthM: 0.1, // espessura
    defaultAreaM2: 13.5, // 5.0 x 2.70m altura
    defaultWallHeightM: 2.70,
    hasTabica: false,
    hasLadeAcoustica: true,
    badge: 'Parede Drywall',
    badgeColor: 'bg-blue-100 text-blue-900 border-blue-300'
  }
];

export interface DefaultHousePresetItem {
  id: string;
  name: string;
  serviceType: ServiceType;
  placaType: PlacaType;
  lengthM: number;
  widthM: number;
  areaM2: number;
  wallHeightM: number;
  hasTabica: boolean;
  selected: boolean;
}

export const DEFAULT_HOUSE_PRESET: DefaultHousePresetItem[] = [
  {
    id: 'dh_sala',
    name: 'Sala de Estar / Jantar',
    serviceType: 'forro',
    placaType: 'ST',
    lengthM: 4.5,
    widthM: 4.0,
    areaM2: 18.0,
    wallHeightM: 2.70,
    hasTabica: true,
    selected: true,
  },
  {
    id: 'dh_cozinha',
    name: 'Cozinha',
    serviceType: 'forro',
    placaType: 'RU',
    lengthM: 3.5,
    widthM: 2.5,
    areaM2: 8.75,
    wallHeightM: 2.60,
    hasTabica: true,
    selected: true,
  },
  {
    id: 'dh_banheiro',
    name: 'Banheiro Social',
    serviceType: 'forro',
    placaType: 'RU',
    lengthM: 2.2,
    widthM: 2.0,
    areaM2: 4.4,
    wallHeightM: 2.60,
    hasTabica: true,
    selected: true,
  },
  {
    id: 'dh_quarto1',
    name: 'Quarto 1 (Suíte)',
    serviceType: 'forro',
    placaType: 'ST',
    lengthM: 4.0,
    widthM: 3.5,
    areaM2: 14.0,
    wallHeightM: 2.70,
    hasTabica: true,
    selected: true,
  },
  {
    id: 'dh_quarto2',
    name: 'Quarto 2 (Dormitório)',
    serviceType: 'forro',
    placaType: 'ST',
    lengthM: 3.5,
    widthM: 3.0,
    areaM2: 10.5,
    wallHeightM: 2.70,
    hasTabica: true,
    selected: true,
  },
  {
    id: 'dh_gourmet',
    name: 'Área Gourmet Parede a Parede',
    serviceType: 'forro',
    placaType: 'RU',
    lengthM: 5.0,
    widthM: 3.0,
    areaM2: 15.0,
    wallHeightM: 2.80,
    hasTabica: true,
    selected: true,
  }
];

interface RoomPresetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddRoom: (roomData: Partial<Room>) => void;
  onAddMultipleRooms: (roomsData: Partial<Room>[]) => void;
}

export const RoomPresetModal: React.FC<RoomPresetModalProps> = ({
  isOpen,
  onClose,
  onAddRoom,
  onAddMultipleRooms,
}) => {
  const [activeTab, setActiveTab] = useState<'casa_padrao' | 'presets_cards'>('casa_padrao');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');

  // Standard House Pack State with ability to remove/cancel unwanted rooms (e.g. red X on bathroom)
  const [houseItems, setHouseItems] = useState<DefaultHousePresetItem[]>(DEFAULT_HOUSE_PRESET);

  // Selected single preset for customization
  const [selectedPreset, setSelectedPreset] = useState<RoomPresetOption | null>(ROOM_PRESETS[0]);
  
  // Customization Form State (Pulls automatically from selected preset!)
  const [customName, setCustomName] = useState<string>(ROOM_PRESETS[0].name);
  const [customLengthM, setCustomLengthM] = useState<number>(ROOM_PRESETS[0].defaultLengthM);
  const [customWidthM, setCustomWidthM] = useState<number>(ROOM_PRESETS[0].defaultWidthM);
  const [customAreaM2, setCustomAreaM2] = useState<number>(ROOM_PRESETS[0].defaultAreaM2);
  const [customWallHeightM, setCustomWallHeightM] = useState<number>(ROOM_PRESETS[0].defaultWallHeightM); // Pé Direito
  const [customServiceType, setCustomServiceType] = useState<ServiceType>(ROOM_PRESETS[0].serviceType);
  const [customPlacaType, setCustomPlacaType] = useState<PlacaType>(ROOM_PRESETS[0].placaType);
  const [customHasTabica, setCustomHasTabica] = useState<boolean>(ROOM_PRESETS[0].hasTabica);
  const [customHasAcoustic, setCustomHasAcoustic] = useState<boolean>(ROOM_PRESETS[0].hasLadeAcoustica);

  if (!isOpen) return null;

  // Select a preset card -> automatically pull Pé Direito and Dimensions!
  const handleSelectPreset = (preset: RoomPresetOption) => {
    setSelectedPreset(preset);
    setCustomName(preset.name);
    setCustomLengthM(preset.defaultLengthM);
    setCustomWidthM(preset.defaultWidthM);
    setCustomAreaM2(preset.defaultAreaM2);
    setCustomWallHeightM(preset.defaultWallHeightM); // Pé Direito jalado automaticamente!
    setCustomServiceType(preset.serviceType);
    setCustomPlacaType(preset.placaType);
    setCustomHasTabica(preset.hasTabica);
    setCustomHasAcoustic(preset.hasLadeAcoustica);
  };

  // Toggle or remove room from House Pack (Red X cancel icon)
  const handleRemoveHouseItem = (itemId: string) => {
    setHouseItems(houseItems.filter(item => item.id !== itemId));
  };

  const handleUpdateHouseItem = (itemId: string, field: keyof DefaultHousePresetItem, val: any) => {
    setHouseItems(houseItems.map(item => {
      if (item.id !== itemId) return item;
      const updated = { ...item, [field]: val };
      if (field === 'lengthM' || field === 'widthM') {
        updated.areaM2 = Math.round((updated.lengthM * updated.widthM) * 100) / 100;
      }
      return updated;
    }));
  };

  // Confirm inserting House Pack
  const handleInsertHousePack = () => {
    const selectedRooms = houseItems.filter(item => item.selected);
    if (selectedRooms.length === 0) {
      alert('Selecione ao menos 1 cômodo da lista.');
      return;
    }

    const roomsToAdd: Partial<Room>[] = selectedRooms.map(item => ({
      name: item.name,
      lengthM: item.lengthM,
      widthM: item.widthM,
      areaM2: item.areaM2,
      wallHeightM: item.wallHeightM, // Pé direito
      perimeterM: Math.round(2 * (item.lengthM + item.widthM) * 100) / 100,
      serviceType: item.serviceType,
      placaType: item.placaType,
      hasTabica: item.hasTabica,
      hasLadeAcoustica: false,
    }));

    onAddMultipleRooms(roomsToAdd);
    onClose();
  };

  // Confirm inserting single customized room
  const handleInsertSingleRoom = () => {
    if (!customName.trim()) {
      alert('Informe o nome do cômodo.');
      return;
    }

    const finalLength = customLengthM || 4.0;
    const finalWidth = customWidthM || 3.5;
    const finalArea = customAreaM2 || Math.round((finalLength * finalWidth) * 100) / 100;
    const finalPerimeter = Math.round(2 * (finalLength + finalWidth) * 100) / 100;

    const newRoomData: Partial<Room> = {
      name: customName,
      lengthM: finalLength,
      widthM: finalWidth,
      areaM2: finalArea,
      wallHeightM: customWallHeightM || 2.70, // Pé direito editable
      perimeterM: finalPerimeter,
      serviceType: customServiceType,
      placaType: customPlacaType,
      hasTabica: customHasTabica,
      hasLadeAcoustica: customHasAcoustic,
    };

    onAddRoom(newRoomData);
    onClose();
  };

  const filteredPresets = ROOM_PRESETS.filter(p => {
    if (categoryFilter === 'todos') return true;
    return p.category === categoryFilter;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 rounded-2xl border border-emerald-400/30 text-emerald-400">
              <Building className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black tracking-tight">Adicionar Cômodo / Escolher Ambiente</h2>
                <span className="px-2 py-0.5 bg-emerald-500/30 text-emerald-300 text-[10px] font-black uppercase tracking-wider rounded-md border border-emerald-400/30">
                  Sem Digitar Nomes
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                Puxe o Pé Direito e metragens automaticamente com 1 clique!
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 px-6 pt-4 bg-slate-50 border-b border-slate-200 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('casa_padrao')}
            className={`py-3 px-5 font-bold text-xs flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'casa_padrao'
                ? 'border-emerald-600 text-emerald-900 bg-white shadow-2xs rounded-t-xl'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Home className="w-4 h-4 text-emerald-600" />
            <span>Casa Padrão Completa (Pacote de Cômodos)</span>
          </button>

          <button
            onClick={() => setActiveTab('presets_cards')}
            className={`py-3 px-5 font-bold text-xs flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'presets_cards'
                ? 'border-emerald-600 text-emerald-900 bg-white shadow-2xs rounded-t-xl'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>Seleção por Card de Ambiente (Área Gourmet, Varanda...)</span>
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* TAB 1: CASA PADRÃO COMPLETA (PACOTE DE CÔMODOS COM ÍCONE DE CANCELAR VERMELHO) */}
          {activeTab === 'casa_padrao' && (
            <div className="space-y-5">
              
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-emerald-950">
                <div className="space-y-1">
                  <div className="font-extrabold text-sm text-emerald-900 flex items-center gap-1.5">
                    <Home className="w-4 h-4 text-emerald-600" />
                    <span>Inclusão Rápida de Casa Padrão</span>
                  </div>
                  <p className="text-emerald-800 font-medium">
                    Abaixo está a configuração típica de uma casa residencial. Use o <strong>ícone vermelho (X)</strong> para remover cômodos indesejados (como o banheiro ou área gourmet)!
                  </p>
                </div>
                
                <button
                  onClick={handleInsertHousePack}
                  className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md shrink-0 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Inserir Todos os Selecionados ({houseItems.filter(i => i.selected).length})</span>
                </button>
              </div>

              {/* List of House Rooms with Red Cancel/Delete Icons */}
              <div className="space-y-3">
                <div className="text-xs font-black uppercase text-slate-500 tracking-wider flex items-center justify-between">
                  <span>Cômodos do Pacote Casa Padrão ({houseItems.length})</span>
                  <span className="text-[11px] text-slate-400 font-normal">Ajuste dimensões ou Pé Direito diretamente aqui</span>
                </div>

                {houseItems.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                    Todos os cômodos do pacote foram removidos.
                    <button
                      onClick={() => setHouseItems(DEFAULT_HOUSE_PRESET)}
                      className="mt-2 block mx-auto text-xs text-emerald-600 font-bold underline"
                    >
                      Restaurar Pacote Casa Padrão
                    </button>
                  </div>
                ) : (
                  houseItems.map((item, idx) => (
                    <div 
                      key={item.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 ${
                        item.selected ? 'bg-white border-slate-300 shadow-2xs' : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      {/* Left info & checkbox */}
                      <div className="flex items-center gap-3 flex-1">
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={(e) => handleUpdateHouseItem(item.id, 'selected', e.target.checked)}
                          className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
                        />
                        <div className="flex-1 min-w-[160px]">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => handleUpdateHouseItem(item.id, 'name', e.target.value)}
                            className="font-black text-sm text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-emerald-500 focus:bg-slate-50 px-1 py-0.5 rounded w-full focus:outline-none"
                          />
                          <div className="text-[11px] text-slate-500 font-medium flex items-center gap-2 mt-0.5">
                            <span className="px-2 py-0.2 bg-slate-100 rounded text-slate-700 font-bold uppercase text-[10px]">
                              Placa {item.placaType}
                            </span>
                            <span>{item.serviceType === 'forro' ? 'Forro Rebaixado' : 'Divisória'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Dimension and Pé Direito Inputs */}
                      <div className="grid grid-cols-3 gap-2 text-xs w-full md:w-auto shrink-0">
                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase">Comp (m)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={item.lengthM}
                            onChange={(e) => handleUpdateHouseItem(item.id, 'lengthM', parseFloat(e.target.value) || 0)}
                            className="w-20 p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase">Larg (m)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={item.widthM}
                            onChange={(e) => handleUpdateHouseItem(item.id, 'widthM', parseFloat(e.target.value) || 0)}
                            className="w-20 p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-emerald-700 uppercase">Pé Direito (m)</label>
                          <input
                            type="number"
                            step="0.05"
                            value={item.wallHeightM}
                            onChange={(e) => handleUpdateHouseItem(item.id, 'wallHeightM', parseFloat(e.target.value) || 2.70)}
                            className="w-20 p-1.5 bg-emerald-50 border border-emerald-300 rounded-lg text-xs font-mono font-bold text-emerald-950"
                            title="Pé Direito puxado automaticamente, editável"
                          />
                        </div>
                      </div>

                      {/* Calculated m² badge */}
                      <div className="text-right shrink-0 min-w-[70px]">
                        <div className="text-xs font-black text-emerald-900 font-mono">
                          {item.areaM2} m²
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">Área total</div>
                      </div>

                      {/* RED CANCEL / DELETE ICON BUTTON */}
                      <button
                        onClick={() => handleRemoveHouseItem(item.id)}
                        className="p-2 text-rose-500 hover:text-white hover:bg-rose-600 bg-rose-50 border border-rose-200 rounded-xl transition-all self-center shrink-0"
                        title="Cancelar / Remover este cômodo do paquete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

            </div>
          )}

          {/* TAB 2: SELEÇÃO POR CARDS DE CÔMODOS (ÁREA GOURMET EM L, VARANDA, SANCA, BANHEIRO, ETC) */}
          {activeTab === 'presets_cards' && (
            <div className="space-y-6">
              
              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                <span className="font-bold text-slate-500 uppercase text-[10px] shrink-0">Filtrar:</span>
                <button
                  onClick={() => setCategoryFilter('todos')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    categoryFilter === 'todos' ? 'bg-slate-900 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Todos ({ROOM_PRESETS.length})
                </button>
                <button
                  onClick={() => setCategoryFilter('quartos')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    categoryFilter === 'quartos' ? 'bg-slate-900 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Salas e Quartos
                </button>
                <button
                  onClick={() => setCategoryFilter('molhadas')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    categoryFilter === 'molhadas' ? 'bg-slate-900 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Áreas Molhadas (RU)
                </button>
                <button
                  onClick={() => setCategoryFilter('gourmet_varanda')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    categoryFilter === 'gourmet_varanda' ? 'bg-amber-600 text-white shadow-2xs' : 'bg-amber-50 text-amber-900 border border-amber-200'
                  }`}
                >
                  Área Gourmet e Varandas (Parede a Parede / Em L)
                </button>
                <button
                  onClick={() => setCategoryFilter('decorativo_divisoria')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    categoryFilter === 'decorativo_divisoria' ? 'bg-slate-900 text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Sancas e Paredes
                </button>
              </div>

              {/* Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredPresets.map((preset) => {
                  const isSelected = selectedPreset?.id === preset.id;

                  return (
                    <div
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between space-y-3 relative ${
                        isSelected 
                          ? 'border-emerald-600 bg-emerald-50/50 shadow-md ring-2 ring-emerald-500/20' 
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80'
                      }`}
                    >
                      {/* Card Header & Badge */}
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                            {preset.name}
                          </h4>
                          {preset.badge && (
                            <span className={`px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-md border shrink-0 ${
                              preset.badgeColor || 'bg-slate-100 text-slate-800 border-slate-300'
                            }`}>
                              {preset.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                          {preset.description}
                        </p>
                      </div>

                      {/* Dimensions & Pé Direito Banner */}
                      <div className="p-2.5 bg-slate-100/90 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs font-mono font-bold text-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500">Dimensões:</span>
                          <span>{preset.defaultLengthM}m x {preset.defaultWidthM}m</span>
                          <span className="text-emerald-800 font-extrabold">({preset.defaultAreaM2} m²)</span>
                        </div>

                        <div className="flex items-center gap-1 text-emerald-950 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                          <span className="text-[10px] text-emerald-800 font-bold uppercase">Pé Direito:</span>
                          <span>{preset.defaultWallHeightM.toFixed(2)}m</span>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* LIVE CUSTOMIZER PANEL BEFORE ADDING */}
              {selectedPreset && (
                <div className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl text-white space-y-4 shadow-xl border border-slate-700">
                  <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-emerald-400" />
                      <div>
                        <h4 className="font-black text-sm">Ajuste Rápido do Card: {selectedPreset.name}</h4>
                        <p className="text-xs text-slate-300 font-medium">
                          O Pé Direito de <strong>{customWallHeightM.toFixed(2)}m</strong> e dimensões já foram puxados automaticamente!
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleInsertSingleRoom}
                      className="py-2.5 px-5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-lg transition-all"
                    >
                      <Plus className="w-4 h-4 fill-slate-950" />
                      <span>Adicionar no Orçamento Agora</span>
                    </button>
                  </div>

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Nome Personalizado do Cômodo
                      </label>
                      <input
                        type="text"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 font-bold text-white focus:outline-none focus:border-emerald-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1">
                        Pé Direito / Altura (m)
                      </label>
                      <input
                        type="number"
                        step="0.05"
                        value={customWallHeightM}
                        onChange={(e) => setCustomWallHeightM(parseFloat(e.target.value) || 2.70)}
                        className="w-full bg-emerald-950 border border-emerald-500 rounded-xl px-3 py-2 font-mono font-black text-emerald-200 focus:outline-none"
                        title="Pé direito puxado do card, editável"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Tipo de Placa Drywall
                      </label>
                      <select
                        value={customPlacaType}
                        onChange={(e) => setCustomPlacaType(e.target.value as PlacaType)}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 font-bold text-white focus:outline-none focus:border-emerald-400"
                      >
                        <option value="ST">ST (Standard - Cinza)</option>
                        <option value="RU">RU (Resistente Umidade - Verde)</option>
                        <option value="RF">RF (Resistente Fogo - Rosa)</option>
                        <option value="Performa">Performa High Impact</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Comprimento (m)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={customLengthM}
                        onChange={(e) => {
                          const l = parseFloat(e.target.value) || 0;
                          setCustomLengthM(l);
                          setCustomAreaM2(Math.round((l * customWidthM) * 100) / 100);
                        }}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 font-mono font-bold text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Largura (m)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={customWidthM}
                        onChange={(e) => {
                          const w = parseFloat(e.target.value) || 0;
                          setCustomWidthM(w);
                          setCustomAreaM2(Math.round((customLengthM * w) * 100) / 100);
                        }}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 font-mono font-bold text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1">
                        Área Calculada (m²)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={customAreaM2}
                        onChange={(e) => setCustomAreaM2(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 font-mono font-black text-emerald-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Tipo de Serviço
                      </label>
                      <select
                        value={customServiceType}
                        onChange={(e) => setCustomServiceType(e.target.value as ServiceType)}
                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 font-bold text-white"
                      >
                        <option value="forro">Forro Rebaixado Drywall</option>
                        <option value="parede_divisoria">Parede Divisória Dupla Face</option>
                        <option value="sanca">Sanca / Sanca Iluminada</option>
                        <option value="forro_parede">Forro + Paredes Completas</option>
                      </select>
                    </div>

                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="py-2.5 px-4 bg-white hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs border border-slate-300 transition-colors"
          >
            Cancelar
          </button>

          {activeTab === 'casa_padrao' ? (
            <button
              onClick={handleInsertHousePack}
              className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Inserir Casa Padrão ({houseItems.filter(i => i.selected).length} cômodos)</span>
            </button>
          ) : (
            <button
              onClick={handleInsertSingleRoom}
              className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Inserir Cômodo Selecionado</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
