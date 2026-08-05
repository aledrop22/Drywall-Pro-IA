import React, { useState } from 'react';
import { 
  Quote, 
  Room, 
  Client, 
  PlacaType, 
  ServiceType, 
  TiranteStyle, 
  MassaType, 
  FitaType, 
  MaterialPriceSetting, 
  UsageRatioSetting,
  PricingProfile,
  QuoteStatus
} from '../types';
import { PLACA_PRESETS, calculateRoomMaterials } from '../data/defaultData';
import { RoomPresetModal } from './RoomPresetModal';
import { Room3DBlueprintModal } from './Room3DBlueprintModal';
import { 
  Plus, 
  Trash2, 
  Ruler, 
  Layers, 
  Calculator, 
  Clock, 
  DollarSign, 
  Printer, 
  CheckCircle, 
  UserPlus, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  ShieldCheck, 
  Building, 
  PackageCheck,
  Search,
  FileText,
  X,
  Zap,
  Users,
  Phone,
  MapPin,
  Edit,
  Check,
  HardHat,
  Calendar,
  Building2,
  HelpCircle,
  Save,
  CheckCircle2,
  Send,
  FileCheck
} from 'lucide-react';

interface QuoteModuleProps {
  quotes: Quote[];
  clients: Client[];
  pricingProfiles?: PricingProfile[];
  activeQuoteId: string | null;
  onSelectQuote: (id: string) => void;
  onSaveQuote: (quote: Quote) => void;
  onDeleteQuote: (id: string) => void;
  onCreateClientFromQuote: (quote: Quote) => void;
  onOpenPdfScanner: () => void;
  onPrintQuote: (quote: Quote) => void;
  priceList: MaterialPriceSetting[];
  usageRatios: UsageRatioSetting;
}

export const QuoteModule: React.FC<QuoteModuleProps> = ({
  quotes,
  clients,
  pricingProfiles = [],
  activeQuoteId,
  onSelectQuote,
  onSaveQuote,
  onDeleteQuote,
  onCreateClientFromQuote,
  onOpenPdfScanner,
  onPrintQuote,
  priceList,
  usageRatios,
}) => {
  const activeQuote = quotes.find((q) => q.id === activeQuoteId) || quotes[0];

  const [expandedRoomId, setExpandedRoomId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Room Preset Modal State
  const [isRoomPresetModalOpen, setIsRoomPresetModalOpen] = useState<boolean>(false);

  // 3D Room Blueprint Modal State
  const [is3DModalOpen, setIs3DModalOpen] = useState<boolean>(false);
  const [activeBlueprintRoom, setActiveBlueprintRoom] = useState<Room | null>(null);

  // Initial Config Pop-up Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('edit');
  const [clientInputType, setClientInputType] = useState<'new' | 'existing'>('new');

  // Modal Form State
  const [formCode, setFormCode] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formSelectedClientId, setFormSelectedClientId] = useState('');
  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formPricingProfileId, setFormPricingProfileId] = useState('');
  const [formStatus, setFormStatus] = useState<QuoteStatus>('rascunho');
  const [formWorkersCount, setFormWorkersCount] = useState<number>(2);
  const [formTechsCount, setFormTechsCount] = useState<number>(1);
  const [formAssistantsCount, setFormAssistantsCount] = useState<number>(1);
  const [formTimeUnit, setFormTimeUnit] = useState<'dias' | 'horas'>('dias');
  const [formTimeValue, setFormTimeValue] = useState<number>(2);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleFinalizeQuote = (targetStatus: QuoteStatus = 'aprovado') => {
    handleUpdateCurrentQuote({
      status: targetStatus,
    });
    const statusLabels: Record<QuoteStatus, string> = {
      rascunho: 'Rascunho / Em Medição',
      medicao_realizada: 'Medição Concluída',
      enviado: 'Orçamento Enviado',
      aprovado: 'Aprovado / Finalizado',
      em_execucao: 'Obra em Execução',
      concluido: 'Concluído',
      cancelado: 'Cancelado',
    };
    triggerToast(`Orçamento ${activeQuote.code} salvo e finalizado como "${statusLabels[targetStatus]}"!`);
  };

  const handleSaveDraft = () => {
    handleUpdateCurrentQuote({});
    triggerToast(`Alterações do Orçamento ${activeQuote.code} salvas no sistema!`);
  };

  if (!activeQuote) {
    return (
      <div className="p-8 text-center text-slate-500 font-medium">
        Nenhum orçamento encontrado.
      </div>
    );
  }

  // Active pricing profile logic
  const activeProfile = pricingProfiles.find((p) => p.id === activeQuote.pricingProfileId) || pricingProfiles[0];

  // Recalculate room materials with current price table and usage ratios
  const updatedRooms: Room[] = activeQuote.rooms.map((room) => {
    const calc = calculateRoomMaterials(room, priceList, usageRatios, activeProfile);
    return {
      ...room,
      calculatedPlacasCount: calc.calculatedPlacasCount,
      materials: calc.materials,
      roomMaterialCost: calc.roomMaterialCost,
      roomLaborCost: calc.roomLaborCost,
    };
  });

  const totalAreaM2 = Math.round(updatedRooms.reduce((acc, r) => acc + (r.areaM2 || (r.lengthM * r.widthM)), 0) * 100) / 100;
  const totalMaterialCost = Math.round(updatedRooms.reduce((acc, r) => acc + r.roomMaterialCost, 0) * 100) / 100;
  const totalLaborCost = Math.round(updatedRooms.reduce((acc, r) => acc + r.roomLaborCost, 0) * 100) / 100;
  
  // Total hours estimate based on m2 or custom setting
  const calculatedHours = Math.round(updatedRooms.reduce((acc, r) => acc + (r.laborHoursEstimate || (r.areaM2 / usageRatios.m2PerHourPerWorker)), 0) * 10) / 10;
  const displayHours = activeQuote.timeUnit === 'horas' && activeQuote.estimatedTimeValue 
    ? activeQuote.estimatedTimeValue 
    : (activeQuote.timeUnit === 'dias' && activeQuote.estimatedTimeValue ? activeQuote.estimatedTimeValue * 8 : calculatedHours);

  const displayDays = Math.ceil(displayHours / 8);

  // Margin calculation
  const effectiveMargin = activeProfile ? activeProfile.targetMarginPercent : activeQuote.marginPercent;
  const subtotal = totalMaterialCost + totalLaborCost;
  const marginAmount = (subtotal * effectiveMargin) / 100;
  const rawFinalPrice = subtotal + marginAmount - (activeQuote.discountValue || 0);
  const totalFinalPrice = Math.max(0, Math.round(rawFinalPrice * 100) / 100);

  // Helper to trigger quote update
  const handleUpdateCurrentQuote = (updatedFields: Partial<Quote>) => {
    const newQuote: Quote = {
      ...activeQuote,
      ...updatedFields,
      rooms: updatedFields.rooms || updatedRooms,
      totalAreaM2,
      totalMaterialCost,
      totalLaborCost,
      totalFinalPrice,
      marginPercent: effectiveMargin,
      laborHoursTotal: displayHours,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    onSaveQuote(newQuote);
  };

  // Open Modal for Creating New Quote
  const handleOpenModalForNewQuote = () => {
    const nextNum = quotes.length + 1;
    const newCode = `ORC-2026-${String(nextNum).padStart(3, '0')}`;
    setModalMode('create');
    setFormCode(newCode);
    setFormTitle(`Orçamento Drywall #${nextNum}`);
    setClientInputType('new');
    setFormSelectedClientId('');
    setFormFirstName('');
    setFormLastName('');
    setFormPhone('');
    setFormAddress('');
    setFormPricingProfileId(pricingProfiles[0]?.id || 'prof_standard');
    setFormStatus('rascunho');
    setFormWorkersCount(2);
    setFormTechsCount(1);
    setFormAssistantsCount(1);
    setFormTimeUnit('dias');
    setFormTimeValue(2);
    setIsModalOpen(true);
  };

  // Open Modal for Editing Current Active Quote
  const handleOpenModalForEditQuote = () => {
    setModalMode('edit');
    setFormCode(activeQuote.code);
    setFormTitle(activeQuote.title);
    
    // Split name if possible
    const nameParts = (activeQuote.clientName || '').trim().split(' ');
    setFormFirstName(nameParts[0] || '');
    setFormLastName(nameParts.slice(1).join(' ') || '');
    setFormPhone(activeQuote.clientPhone || '');
    setFormAddress(activeQuote.address || '');
    
    setFormPricingProfileId(activeQuote.pricingProfileId || pricingProfiles[0]?.id || 'prof_standard');
    setFormStatus(activeQuote.status);
    setFormWorkersCount(activeQuote.workersCount || 2);
    setFormTechsCount(activeQuote.dailyTechCount || 1);
    setFormAssistantsCount(activeQuote.dailyWorkerCount || 1);
    setFormTimeUnit(activeQuote.timeUnit || 'dias');
    setFormTimeValue(activeQuote.estimatedTimeValue || (activeQuote.timeUnit === 'horas' ? displayHours : displayDays));
    
    setIsModalOpen(true);
  };

  // Save Modal Form (Standard or Quick Budget)
  const handleSaveModal = (isQuick: boolean = false) => {
    let clientName = '';
    let clientPhone = formPhone;
    let clientAddress = formAddress;
    let clientId = activeQuote.clientId;

    if (clientInputType === 'existing' && formSelectedClientId) {
      const foundClient = clients.find((c) => c.id === formSelectedClientId);
      if (foundClient) {
        clientId = foundClient.id;
        clientName = foundClient.name;
        clientPhone = foundClient.phone;
        clientAddress = foundClient.address;
      }
    } else {
      const fName = formFirstName.trim();
      const lName = formLastName.trim();
      if (!fName && !isQuick) {
        alert('Por favor, informe ao menos o primeiro nome do cliente.');
        return;
      }
      if (!formPhone && !isQuick) {
        alert('Por favor, informe o telefone/WhatsApp do cliente para poder enviar o orçamento.');
        return;
      }
      clientName = fName ? `${fName} ${lName}`.trim() : 'Cliente Rápido';
      clientPhone = formPhone || '(11) 90000-0000';
      clientAddress = formAddress || 'Endereço a definir';
    }

    const calculatedTimeInHours = formTimeUnit === 'dias' ? formTimeValue * 8 : formTimeValue;

    if (modalMode === 'create') {
      const newQuote: Quote = {
        id: 'orc_' + Date.now(),
        code: formCode || `ORC-2026-${String(quotes.length + 1).padStart(3, '0')}`,
        title: formTitle || `Orçamento de Drywall`,
        clientId: clientId || 'cli_new',
        clientName: clientName,
        clientPhone: clientPhone,
        address: clientAddress,
        city: 'São Paulo - SP',
        pricingProfileId: formPricingProfileId || pricingProfiles[0]?.id || 'prof_standard',
        status: formStatus,
        workersCount: formWorkersCount,
        dailyTechCount: formTechsCount,
        dailyWorkerCount: formAssistantsCount,
        timeUnit: formTimeUnit,
        estimatedTimeValue: formTimeValue,
        laborHoursTotal: calculatedTimeInHours,
        rooms: [
          {
            id: 'room_init_' + Date.now(),
            name: 'Sala Principal',
            lengthM: 4.0,
            widthM: 3.5,
            areaM2: 14.0,
            wallHeightM: 2.70,
            perimeterM: 15.0,
            serviceType: 'forro',
            placaWidthM: 1.20,
            placaLengthM: 2.40,
            placaType: 'ST',
            wasteMarginPercent: 10,
            tiranteStyle: 'tirante_regulador',
            massaType: 'pronta_balde',
            fitaType: 'papel_microperfurada',
            hasTabica: true,
            hasLadeAcoustica: false,
            laborHoursEstimate: calculatedTimeInHours,
            workersCount: formWorkersCount,
            calculatedPlacasCount: 5,
            materials: [],
            roomMaterialCost: 0,
            roomLaborCost: 0,
          }
        ],
        totalAreaM2: 14.0,
        totalMaterialCost: 0,
        totalLaborCost: 0,
        marginPercent: 30,
        totalFinalPrice: 0,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
      };

      onSaveQuote(newQuote);
      onSelectQuote(newQuote.id);
    } else {
      // Edit active quote
      handleUpdateCurrentQuote({
        code: formCode,
        title: formTitle,
        clientId: clientId,
        clientName: clientName,
        clientPhone: clientPhone,
        address: clientAddress,
        pricingProfileId: formPricingProfileId,
        status: formStatus,
        workersCount: formWorkersCount,
        dailyTechCount: formTechsCount,
        dailyWorkerCount: formAssistantsCount,
        timeUnit: formTimeUnit,
        estimatedTimeValue: formTimeValue,
        laborHoursTotal: calculatedTimeInHours,
      });
    }

    setIsModalOpen(false);
  };

  // Add room from Modal (Single)
  const handleAddRoomFromModal = (roomData: Partial<Room>) => {
    const newRoomNumber = updatedRooms.length + 1;
    const lengthM = roomData.lengthM || 4.0;
    const widthM = roomData.widthM || 3.5;
    const areaM2 = roomData.areaM2 || Math.round((lengthM * widthM) * 100) / 100;
    const wallHeightM = roomData.wallHeightM || 2.70; // Pé Direito
    const perimeterM = roomData.perimeterM || Math.round(2 * (lengthM + widthM) * 100) / 100;

    const baseRoom: Room = {
      id: 'room_' + Date.now(),
      name: roomData.name || `Cômodo ${newRoomNumber}`,
      lengthM,
      widthM,
      areaM2,
      wallHeightM,
      perimeterM,
      serviceType: roomData.serviceType || 'forro',
      placaWidthM: 1.20,
      placaLengthM: 2.40,
      placaType: roomData.placaType || 'ST',
      wasteMarginPercent: activeProfile ? activeProfile.materialWastePercent : 10,
      tiranteStyle: 'tirante_regulador' as TiranteStyle,
      massaType: 'pronta_balde' as MassaType,
      fitaType: 'papel_microperfurada' as FitaType,
      hasTabica: roomData.hasTabica !== undefined ? roomData.hasTabica : true,
      hasLadeAcoustica: roomData.hasLadeAcoustica || false,
      laborHoursEstimate: 6,
      workersCount: activeQuote.workersCount || 2,
      calculatedPlacasCount: 0,
      materials: [],
      roomMaterialCost: 0,
      roomLaborCost: 0,
    };

    const calc = calculateRoomMaterials(baseRoom, priceList, usageRatios, activeProfile);
    const newRoom: Room = {
      ...baseRoom,
      calculatedPlacasCount: calc.calculatedPlacasCount,
      materials: calc.materials,
      roomMaterialCost: calc.roomMaterialCost,
      roomLaborCost: calc.roomLaborCost,
    };

    const newRoomsList = [...updatedRooms, newRoom];
    setExpandedRoomId(newRoom.id);
    handleUpdateCurrentQuote({ rooms: newRoomsList });
  };

  // Add multiple rooms from Modal (Casa Padrão Pack)
  const handleAddMultipleRoomsFromModal = (roomsData: Partial<Room>[]) => {
    const newlyCreatedRooms: Room[] = roomsData.map((roomData, idx) => {
      const lengthM = roomData.lengthM || 4.0;
      const widthM = roomData.widthM || 3.5;
      const areaM2 = roomData.areaM2 || Math.round((lengthM * widthM) * 100) / 100;
      const wallHeightM = roomData.wallHeightM || 2.70; // Pé Direito
      const perimeterM = roomData.perimeterM || Math.round(2 * (lengthM + widthM) * 100) / 100;

      const baseRoom: Room = {
        id: 'room_' + Date.now() + '_' + idx,
        name: roomData.name || `Cômodo ${updatedRooms.length + idx + 1}`,
        lengthM,
        widthM,
        areaM2,
        wallHeightM,
        perimeterM,
        serviceType: roomData.serviceType || 'forro',
        placaWidthM: 1.20,
        placaLengthM: 2.40,
        placaType: roomData.placaType || 'ST',
        wasteMarginPercent: activeProfile ? activeProfile.materialWastePercent : 10,
        tiranteStyle: 'tirante_regulador' as TiranteStyle,
        massaType: 'pronta_balde' as MassaType,
        fitaType: 'papel_microperfurada' as FitaType,
        hasTabica: roomData.hasTabica !== undefined ? roomData.hasTabica : true,
        hasLadeAcoustica: roomData.hasLadeAcoustica || false,
        laborHoursEstimate: 6,
        workersCount: activeQuote.workersCount || 2,
        calculatedPlacasCount: 0,
        materials: [],
        roomMaterialCost: 0,
        roomLaborCost: 0,
      };

      const calc = calculateRoomMaterials(baseRoom, priceList, usageRatios, activeProfile);
      return {
        ...baseRoom,
        calculatedPlacasCount: calc.calculatedPlacasCount,
        materials: calc.materials,
        roomMaterialCost: calc.roomMaterialCost,
        roomLaborCost: calc.roomLaborCost,
      };
    });

    const newRoomsList = [...updatedRooms, ...newlyCreatedRooms];
    if (newlyCreatedRooms.length > 0) {
      setExpandedRoomId(newlyCreatedRooms[0].id);
    }
    handleUpdateCurrentQuote({ rooms: newRoomsList });
  };

  // Update room
  const handleUpdateRoom = (roomId: string, changes: Partial<Room>) => {
    const newRoomsList = updatedRooms.map((r) => {
      if (r.id !== roomId) return r;
      const merged = { ...r, ...changes };
      
      // Auto-recalculate perimeter if length or width changes
      if (changes.lengthM || changes.widthM) {
        merged.areaM2 = Math.round((merged.lengthM * merged.widthM) * 100) / 100;
        merged.perimeterM = Math.round((2 * (merged.lengthM + merged.widthM)) * 100) / 100;
      }

      const calc = calculateRoomMaterials(merged, priceList, usageRatios, activeProfile);
      return {
        ...merged,
        calculatedPlacasCount: calc.calculatedPlacasCount,
        materials: calc.materials,
        roomMaterialCost: calc.roomMaterialCost,
        roomLaborCost: calc.roomLaborCost,
      };
    });

    handleUpdateCurrentQuote({ rooms: newRoomsList });
  };

  // Delete room
  const handleDeleteRoom = (roomId: string) => {
    if (updatedRooms.length <= 1) {
      alert('O orçamento deve ter pelo menos 1 cômodo.');
      return;
    }
    const newRoomsList = updatedRooms.filter((r) => r.id !== roomId);
    handleUpdateCurrentQuote({ rooms: newRoomsList });
  };

  const filteredQuotes = quotes.filter(
    (q) =>
      q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-24 relative">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-950 text-emerald-100 border border-emerald-500/50 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Top Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        
        {/* Quote Selector & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar orçamento por código, cliente ou título..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={activeQuote.id}
              onChange={(e) => onSelectQuote(e.target.value)}
              className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500 max-w-[220px] truncate"
            >
              {filteredQuotes.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.code} - {q.clientName} ({q.rooms.length} cômodos)
                </option>
              ))}
            </select>

            <button
              onClick={handleOpenModalForNewQuote}
              className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Orçamento (Pop-up)</span>
            </button>
          </div>
        </div>

        {/* Action Shortcuts */}
        <div className="flex items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
          <button
            onClick={onOpenPdfScanner}
            className="py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Importar Planta PDF</span>
          </button>

          <button
            onClick={() => onPrintQuote(activeQuote)}
            className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>Gerar Proposta PDF</span>
          </button>

          <button
            onClick={() => onCreateClientFromQuote(activeQuote)}
            className="py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            title="Criar um cadastro de cliente permanente a partir dos dados deste orçamento"
          >
            <UserPlus className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">Criar Cliente</span>
          </button>
        </div>

      </div>

      {/* Main Quote Summary Header Card with Edit Pop-up & Finalize Buttons */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        
        {/* Banner with Edit Pop-Up Trigger & Finalize Button */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-amber-500 text-slate-950 font-mono font-black text-xs rounded-lg shadow-2xs">
                {activeQuote.code}
              </span>
              <h1 className="text-base font-black text-slate-900">
                {activeQuote.title}
              </h1>
              
              {/* Status Quick Switcher */}
              <select
                value={activeQuote.status}
                onChange={(e) => handleFinalizeQuote(e.target.value as QuoteStatus)}
                className="px-2.5 py-1 bg-emerald-50 text-emerald-950 font-extrabold text-xs rounded-lg border border-emerald-300 uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="rascunho">1. Rascunho / Em Medição</option>
                <option value="medicao_realizada">2. Medição Concluída</option>
                <option value="enviado">3. Orçamento Enviado</option>
                <option value="aprovado">4. Aprovado / Finalizado</option>
                <option value="em_execucao">5. Obra em Execução</option>
                <option value="concluido">6. Concluído</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-3">
              <span>Cliente: <strong>{activeQuote.clientName}</strong> ({activeQuote.clientPhone})</span>
              <span>•</span>
              <span>Tabela: <strong>{activeProfile?.name || 'Padrão'}</strong></span>
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={handleSaveDraft}
              className="py-2.5 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
              title="Salvar rascunho no sistema"
            >
              <Save className="w-4 h-4 text-slate-600" />
              <span>Salvar Rascunho</span>
            </button>

            <button
              onClick={() => handleFinalizeQuote('aprovado')}
              className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs flex items-center gap-2 transition-all shadow-md active:scale-95"
            >
              <CheckCircle2 className="w-4.5 h-4.5" />
              <span>Finalizar e Aprovar Orçamento</span>
            </button>

            <button
              onClick={handleOpenModalForEditQuote}
              className="py-2.5 px-3.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-xs"
            >
              <Edit className="w-4 h-4 text-amber-600" />
              <span>Editar Dados (Pop-up)</span>
            </button>
          </div>
        </div>

        {/* Dashboard Financial Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Área Total Medida</div>
            <div className="text-xl font-black text-slate-900 flex items-baseline gap-1 mt-0.5">
              <span>{totalAreaM2}</span>
              <span className="text-xs text-amber-700 font-bold">m²</span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-0.5">{updatedRooms.length} cômodos na lista</div>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Custo de Materiais</div>
            <div className="text-xl font-black text-slate-900 mt-0.5">
              R$ {totalMaterialCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-0.5">Insumos c/ {activeProfile?.materialWastePercent || 10}% perda</div>
          </div>

          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Equipe e Tempo Estimado</div>
            <div className="text-xl font-black text-slate-900 mt-0.5">
              R$ {totalLaborCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-amber-900 font-bold mt-0.5 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-amber-600" />
              <span>{activeQuote.workersCount || 2} Pessoas • {activeQuote.timeUnit === 'horas' ? `${displayHours} Horas` : `${displayDays} Dias (${displayHours}h)`}</span>
            </div>
          </div>

          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="text-[10px] text-emerald-800 font-black uppercase tracking-wider">Valor Final Proposta</div>
            <div className="text-2xl font-black text-emerald-950 mt-0.5">
              R$ {totalFinalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-emerald-800 font-bold mt-0.5">
              Margem Líquida: {effectiveMargin}%
            </div>
          </div>

        </div>

      </div>

      {/* Field Rooms Section ("Puxar salas e colocar dimensões") */}
      <div className="space-y-4">
        
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Building className="w-5 h-5 text-amber-600" />
              <span>Medição dos Cômodos e Lista de Insumos</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Adicione cada ambiente, informe largura, comprimento e escolha tipos de placas e tirantes
            </p>
          </div>

          <div className="flex items-center gap-2">
            {updatedRooms.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setActiveBlueprintRoom(updatedRooms[0]);
                  setIs3DModalOpen(true);
                }}
                className="py-2.5 px-3.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 font-extrabold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-2xs"
              >
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>Desenhos 3D e Esquemas ({updatedRooms.length})</span>
              </button>
            )}

            <button
              onClick={() => setIsRoomPresetModalOpen(true)}
              className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Cômodo / Escolher Card</span>
            </button>
          </div>
        </div>

        {/* List of Rooms */}
        <div className="space-y-4">
          {updatedRooms.map((room, index) => {
            const isExpanded = expandedRoomId === room.id;

            return (
              <div
                key={room.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs transition-all"
              >
                {/* Room Bar Header */}
                <div
                  onClick={() => setExpandedRoomId(isExpanded ? null : room.id)}
                  className="p-4 bg-white hover:bg-slate-50 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center font-bold text-xs">
                      {index + 1}
                    </span>
                    <div>
                      <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                        <span>{room.name}</span>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-700">
                          {room.serviceType === 'parede_divisoria' ? 'Divisória/Parede' : room.serviceType === 'sanca' ? 'Sanca' : 'Forro Drywall'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 font-medium flex items-center gap-3 mt-0.5">
                        <span>Dimensões: <strong>{room.lengthM}m x {room.widthM}m</strong> ({room.areaM2} m²)</span>
                        <span>•</span>
                        <span className="text-emerald-800 font-semibold">{room.calculatedPlacasCount} placas {room.placaType}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveBlueprintRoom(room);
                        setIs3DModalOpen(true);
                      }}
                      className="py-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-2xs shrink-0"
                      title="Ver desenho técnico 3D e esquema de placas"
                    >
                      <Layers className="w-3.5 h-3.5 text-indigo-600" />
                      <span className="hidden md:inline">Desenho 3D</span>
                    </button>

                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-900">
                        R$ {(room.roomMaterialCost + room.roomLaborCost).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        Mat: R$ {room.roomMaterialCost.toFixed(2)} | MO: R$ {room.roomLaborCost.toFixed(2)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteRoom(room.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Excluir este cômodo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="p-1 text-slate-400">
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Room Form Controls */}
                {isExpanded && (
                  <div className="p-5 space-y-5 bg-slate-50 border-t border-slate-200 animate-in fade-in duration-150">
                    
                    {/* Basic Info & Dimensions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                      
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                          Nome do Cômodo / Ambiente
                        </label>
                        <input
                          type="text"
                          value={room.name}
                          onChange={(e) => handleUpdateRoom(room.id, { name: e.target.value })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                          placeholder="Ex: Sala de Estar, Banheiro, Cozinha..."
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                          Tipo de Serviço
                        </label>
                        <select
                          value={room.serviceType}
                          onChange={(e) => handleUpdateRoom(room.id, { serviceType: e.target.value as ServiceType })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                        >
                          <option value="forro">Forro Rebaixado Drywall</option>
                          <option value="parede_divisoria">Parede / Divisória (Dupla Face)</option>
                          <option value="sanca">Sanca / Sanca Iluminada</option>
                          <option value="forro_parede">Forro + Paredes Completas</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                          Margem de Perda / Quebra (%)
                        </label>
                        <input
                          type="number"
                          value={room.wasteMarginPercent}
                          onChange={(e) => handleUpdateRoom(room.id, { wasteMarginPercent: parseFloat(e.target.value) || 0 })}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                    </div>

                    {/* Dimensions & Orientation Inputs */}
                    <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase tracking-wider">
                        <Ruler className="w-4 h-4 text-amber-600" />
                        <span>Medidas do Local</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold mb-1">
                            Comprimento (m)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={room.lengthM}
                            onChange={(e) => handleUpdateRoom(room.id, { lengthM: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-mono font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold mb-1">
                            Largura (m)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={room.widthM}
                            onChange={(e) => handleUpdateRoom(room.id, { widthM: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-mono font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold mb-1">
                            Área Direta (m²)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={room.areaM2}
                            onChange={(e) => handleUpdateRoom(room.id, { areaM2: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-emerald-800 font-bold font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold mb-1">
                            Pé Direito / Altura (m)
                          </label>
                          <input
                            type="number"
                            step="0.05"
                            value={room.wallHeightM}
                            onChange={(e) => handleUpdateRoom(room.id, { wallHeightM: parseFloat(e.target.value) || 2.70 })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Placas & Specific Insumos Config */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      
                      {/* Placa Size & Type */}
                      <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                        <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
                          <span>Tamanho e Tipo da Placa</span>
                          <span className="text-emerald-800 font-bold">{room.calculatedPlacasCount} Placas</span>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold mb-1">Tamanho da Placa</label>
                          <select
                            value={`${room.placaWidthM}_${room.placaLengthM}`}
                            onChange={(e) => {
                              const preset = PLACA_PRESETS.find((p) => p.id === e.target.value);
                              if (preset) {
                                handleUpdateRoom(room.id, {
                                  placaWidthM: preset.widthM,
                                  placaLengthM: preset.lengthM,
                                });
                              }
                            }}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-emerald-500"
                          >
                            {PLACA_PRESETS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold mb-1">Tipo da Placa</label>
                          <select
                            value={room.placaType}
                            onChange={(e) => handleUpdateRoom(room.id, { placaType: e.target.value as PlacaType })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-emerald-800 focus:outline-none focus:border-emerald-500"
                          >
                            <option value="ST">ST - Padrão Branca (Salas/Quartos)</option>
                            <option value="RU">RU - Resistente à Umidade Verde (Banheiro/Cozinha)</option>
                            <option value="RF">RF - Resistente ao Fogo Rosa (Cozinhas Profissionais)</option>
                            <option value="Cimentícia">Cimentícia (Áreas Externas/Fachadas)</option>
                          </select>
                        </div>
                      </div>

                      {/* Tirante Style */}
                      <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                        <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          Estilo de Tirante e Perfil
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold mb-1">Estilo do Tirante</label>
                          <select
                            value={room.tiranteStyle}
                            onChange={(e) => handleUpdateRoom(room.id, { tiranteStyle: e.target.value as TiranteStyle })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-emerald-500"
                          >
                            <option value="tirante_regulador">Tirante com Regulador e Anel (Padrão)</option>
                            <option value="arame_10">Arame Galvanizado nº 10 Rígido</option>
                            <option value="arame_18_pendural">Arame nº 18 com Pendural F530</option>
                            <option value="pendural_f530">Pendural Presilha Rápida F530</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-4 pt-1">
                          <label className="flex items-center gap-1.5 text-xs text-slate-700 font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={room.hasTabica}
                              onChange={(e) => handleUpdateRoom(room.id, { hasTabica: e.target.checked })}
                              className="w-4 h-4 rounded bg-slate-50 border-slate-300 text-emerald-600 focus:ring-emerald-500"
                            />
                            <span>Usar Tabica Flutuante</span>
                          </label>

                          <label className="flex items-center gap-1.5 text-xs text-slate-700 font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={room.hasLadeAcoustica}
                              onChange={(e) => handleUpdateRoom(room.id, { hasLadeAcoustica: e.target.checked })}
                              className="w-4 h-4 rounded bg-slate-50 border-slate-300 text-emerald-600 focus:ring-emerald-500"
                            />
                            <span>Lã de Rocha/Vidro</span>
                          </label>
                        </div>
                      </div>

                      {/* Massa & Fita + Labor Time */}
                      <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                        <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          Massa, Fita e Tempo de Trabalho
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] text-slate-500 font-semibold mb-1">Massa</label>
                            <select
                              value={room.massaType}
                              onChange={(e) => handleUpdateRoom(room.id, { massaType: e.target.value as MassaType })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 font-medium"
                            >
                              <option value="pronta_balde">Massa Pronta (Balde)</option>
                              <option value="po_secagem_rapida">Massa em Pó (Rápida)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] text-slate-500 font-semibold mb-1">Fita de Junta</label>
                            <select
                              value={room.fitaType}
                              onChange={(e) => handleUpdateRoom(room.id, { fitaType: e.target.value as FitaType })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-900 font-medium"
                            >
                              <option value="papel_microperfurada">Fita Papel Microperf.</option>
                              <option value="telada_fibra">Fita Telada Fibra</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-500 font-semibold mb-1">
                            Tempo Estimado de Trabalho neste Cômodo (Horas)
                          </label>
                          <div className="relative">
                            <Clock className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-amber-600" />
                            <input
                              type="number"
                              value={room.laborHoursEstimate}
                              onChange={(e) => handleUpdateRoom(room.id, { laborHoursEstimate: parseFloat(e.target.value) || 0 })}
                              className="w-full pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-amber-900"
                            />
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Automatic Material List for this Room */}
                    <div className="border-t border-slate-200 pt-4 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                        <span className="flex items-center gap-1.5">
                          <PackageCheck className="w-4 h-4 text-emerald-600" />
                          Lista Automática de Materiais deste Cômodo ({room.materials.length} itens)
                        </span>
                        <span className="text-emerald-800 font-mono font-bold">
                          Subtotal Material: R$ {room.roomMaterialCost.toFixed(2)}
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase">
                              <th className="py-2 px-3">Código / Descrição</th>
                              <th className="py-2 px-3">Categoria</th>
                              <th className="py-2 px-3 text-center">Quantidade</th>
                              <th className="py-2 px-3 text-right">Preço Un.</th>
                              <th className="py-2 px-3 text-right">Total (R$)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {room.materials.map((mat, i) => (
                              <tr key={i} className="hover:bg-slate-100/50">
                                <td className="py-2 px-3 font-bold text-slate-900">
                                  {mat.name}
                                </td>
                                <td className="py-2 px-3 text-[10px] uppercase font-semibold text-slate-500">
                                  {mat.category}
                                </td>
                                <td className="py-2 px-3 text-center font-bold text-emerald-800 font-mono">
                                  {mat.quantity} {mat.unit}
                                </td>
                                <td className="py-2 px-3 text-right text-slate-500 font-medium">
                                  R$ {mat.unitPrice.toFixed(2)}
                                </td>
                                <td className="py-2 px-3 text-right font-bold text-slate-900 font-mono">
                                  R$ {mat.totalCost.toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                )}

              </div>
            );
          })}
        </div>

      </div>

      {/* POP-UP MODAL FOR BUDGET CONFIGURATION */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-slate-950 text-amber-400 flex items-center justify-center font-bold shadow-md">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base leading-tight text-slate-950">
                    {modalMode === 'create' ? 'Novo Orçamento - Configuração Inicial' : 'Editar Dados e Parâmetros do Orçamento'}
                  </h3>
                  <p className="text-xs text-slate-900 font-bold opacity-90">
                    Preencha os dados do cliente, tabela regional, equipe e tempo estimado
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-950/20 hover:bg-slate-950/40 text-slate-950 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-slate-800">
              
              {/* Quick Budget Shortcut Banner */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between gap-3 text-amber-950">
                <div className="flex items-center gap-2.5">
                  <Zap className="w-5 h-5 text-amber-600 shrink-0" />
                  <div>
                    <h4 className="font-extrabold text-xs">Precisa de um Orçamento Rápido?</h4>
                    <p className="text-[11px] font-medium text-amber-900">
                      Informe apenas o nome e WhatsApp do cliente e clique no botão abaixo para ir direto para os cômodos!
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleSaveModal(true)}
                  className="py-2 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1 shrink-0 shadow-xs transition-all"
                >
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>Orçamento Rápido</span>
                </button>
              </div>

              {/* SECTION 1: Identificação do Orçamento */}
              <div className="space-y-3">
                <div className="font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                  <FileText className="w-4 h-4 text-amber-600" />
                  <span>1. Identificação do Orçamento</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Código / Número
                    </label>
                    <input
                      type="text"
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-black text-amber-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Título do Serviço / Obra
                    </label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                      placeholder="Ex: Rebaixo de Gesso + Paredes Apt 42"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: Dados do Cliente */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-amber-600" />
                    <span>2. Dados do Cliente (Nome e WhatsApp)</span>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setClientInputType('new')}
                      className={`px-2.5 py-1 rounded-lg transition-all ${
                        clientInputType === 'new' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      + Novo Cliente
                    </button>
                    <button
                      type="button"
                      onClick={() => setClientInputType('existing')}
                      className={`px-2.5 py-1 rounded-lg transition-all ${
                        clientInputType === 'existing' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      Cliente Existente
                    </button>
                  </div>
                </div>

                {clientInputType === 'existing' ? (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Selecione o Cliente Cadastrado
                    </label>
                    <select
                      value={formSelectedClientId}
                      onChange={(e) => {
                        setFormSelectedClientId(e.target.value);
                        const c = clients.find((cli) => cli.id === e.target.value);
                        if (c) {
                          const parts = c.name.split(' ');
                          setFormFirstName(parts[0] || '');
                          setFormLastName(parts.slice(1).join(' ') || '');
                          setFormPhone(c.phone);
                          setFormAddress(c.address);
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                    >
                      <option value="">-- Selecionar Cliente da Lista --</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.phone}) - {c.city || 'SP'}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                          Primeiro Nome *
                        </label>
                        <input
                          type="text"
                          value={formFirstName}
                          onChange={(e) => setFormFirstName(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                          placeholder="Ex: Alexandre"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                          Sobrenome
                        </label>
                        <input
                          type="text"
                          value={formLastName}
                          onChange={(e) => setFormLastName(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                          placeholder="Ex: Moraes"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center justify-between">
                          <span>Telefone / WhatsApp *</span>
                          <span className="text-[10px] text-emerald-700 font-semibold">(Para envio da proposta)</span>
                        </label>
                        <div className="relative">
                          <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                          <input
                            type="text"
                            value={formPhone}
                            onChange={(e) => setFormPhone(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                            placeholder="(11) 98888-7777"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center justify-between">
                          <span>Rua / Endereço da Obra</span>
                          <span className="text-[10px] text-slate-400 font-normal">(Opcional)</span>
                        </label>
                        <div className="relative">
                          <MapPin className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                          <input
                            type="text"
                            value={formAddress}
                            onChange={(e) => setFormAddress(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500"
                            placeholder="Rua das Flores, 123 - Centro"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 3: Tabela Regional e Status */}
              <div className="space-y-3">
                <div className="font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                  <Building2 className="w-4 h-4 text-amber-600" />
                  <span>3. Tabela Regional de Preços e Status</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Tabela de Preço Regional
                    </label>
                    <select
                      value={formPricingProfileId}
                      onChange={(e) => setFormPricingProfileId(e.target.value)}
                      className="w-full bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-xs font-bold text-amber-950 focus:outline-none focus:border-amber-500"
                    >
                      {pricingProfiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Margem: {p.targetMarginPercent}%)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Status Inicial
                    </label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as QuoteStatus)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                    >
                      <option value="rascunho">1. Rascunho / Em Medição</option>
                      <option value="medicao_realizada">2. Medição Concluída</option>
                      <option value="enviado">3. Orçamento Enviado</option>
                      <option value="aprovado">4. Aprovado / Contrato Fechado</option>
                      <option value="em_execucao">5. Obra em Execução</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 4: Equipe de Trabalho e Estimativa de Tempo */}
              <div className="space-y-3">
                <div className="font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                  <HardHat className="w-4 h-4 text-amber-600" />
                  <span>4. Equipe na Obra e Estimativa de Prazo</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Workers Count */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase">
                      Profissionais na Obra
                    </label>
                    
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            setFormWorkersCount(num);
                            if (num === 1) {
                              setFormTechsCount(1);
                              setFormAssistantsCount(0);
                            } else {
                              setFormTechsCount(1);
                              setFormAssistantsCount(num - 1);
                            }
                          }}
                          className={`flex-1 py-2 rounded-xl text-xs font-black transition-all border ${
                            formWorkersCount === num
                              ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {num} {num === 1 ? 'Pessoa' : 'Pessoas'}
                        </button>
                      ))}
                    </div>

                    <p className="text-[11px] text-slate-500 font-medium">
                      Composição: <strong>{formTechsCount} Técnico</strong> + <strong>{formAssistantsCount} Auxiliar(es)</strong>
                    </p>
                  </div>

                  {/* Estimated Time Switcher (Days vs Hours) */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-bold text-slate-700 uppercase">
                        Tempo Estimado de Obra
                      </label>

                      {/* Unit Switcher */}
                      <div className="flex items-center gap-1 bg-slate-200 p-0.5 rounded-lg text-[10px] font-black">
                        <button
                          type="button"
                          onClick={() => {
                            if (formTimeUnit === 'horas') {
                              setFormTimeUnit('dias');
                              setFormTimeValue(Math.max(1, Math.ceil(formTimeValue / 8)));
                            }
                          }}
                          className={`px-2 py-0.5 rounded-md transition-all ${
                            formTimeUnit === 'dias' ? 'bg-amber-500 text-slate-950 shadow-2xs' : 'text-slate-600'
                          }`}
                        >
                          Dias
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (formTimeUnit === 'dias') {
                              setFormTimeUnit('horas');
                              setFormTimeValue(formTimeValue * 8);
                            }
                          }}
                          className={`px-2 py-0.5 rounded-md transition-all ${
                            formTimeUnit === 'horas' ? 'bg-amber-500 text-slate-950 shadow-2xs' : 'text-slate-600'
                          }`}
                        >
                          Horas
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <Clock className="w-4 h-4 absolute left-3 top-2.5 text-amber-600" />
                      <input
                        type="number"
                        step={formTimeUnit === 'dias' ? '0.5' : '1'}
                        value={formTimeValue}
                        onChange={(e) => setFormTimeValue(parseFloat(e.target.value) || 1)}
                        className="w-full pl-9 pr-12 py-2 bg-white border border-slate-300 rounded-xl text-xs font-black text-amber-950 focus:outline-none focus:border-amber-500 font-mono"
                      />
                      <span className="absolute right-3 top-2 text-xs font-bold text-slate-400">
                        {formTimeUnit === 'dias' ? 'Dias' : 'Horas'}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-500 font-medium">
                      {formTimeUnit === 'dias' 
                        ? `Equivale a aproximadamente ${formTimeValue * 8} horas de trabalho.`
                        : `Equivale a aproximadamente ${(formTimeValue / 8).toFixed(1)} dias de trabalho.`}
                    </p>
                  </div>

                </div>
              </div>

            </div>

            {/* Modal Footer Buttons */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs transition-all"
              >
                Cancelar
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleSaveModal(true)}
                  className="flex-1 sm:flex-none px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all"
                >
                  <Zap className="w-4 h-4 text-amber-600" />
                  <span>Orçamento Rápido</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveModal(false)}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
                >
                  <Check className="w-4 h-4" />
                  <span>Salvar e Ir para Cômodos</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Room Preset Modal */}
      <RoomPresetModal
        isOpen={isRoomPresetModalOpen}
        onClose={() => setIsRoomPresetModalOpen(false)}
        onAddRoom={handleAddRoomFromModal}
        onAddMultipleRooms={handleAddMultipleRoomsFromModal}
      />

      {/* Room 3D Blueprint Modal */}
      <Room3DBlueprintModal
        room={activeBlueprintRoom}
        isOpen={is3DModalOpen}
        onClose={() => setIs3DModalOpen(false)}
        allRooms={updatedRooms}
        companyName="Gesso e Drywall Pro"
      />

      {/* Sticky Floating Bottom Finalize & Save Action Bar */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-5xl w-[94%] bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Left Info: Code + Total Price + Status */}
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 bg-amber-500 text-slate-950 font-mono font-black text-xs rounded-lg">
            {activeQuote.code}
          </span>
          <div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Total do Orçamento ({updatedRooms.length} cômodos • {totalAreaM2}m²)
            </div>
            <div className="text-base font-black text-emerald-400 font-mono flex items-center gap-2">
              <span>R$ {totalFinalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">
                {activeQuote.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        {/* Right Actions: Save, PDF, Finalize */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={handleSaveDraft}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
            title="Salvar alterações no sistema"
          >
            <Save className="w-4 h-4 text-slate-300" />
            <span className="hidden md:inline">Salvar Rascunho</span>
          </button>

          <button
            onClick={() => onPrintQuote(activeQuote)}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Proposta PDF</span>
          </button>

          <button
            onClick={() => handleFinalizeQuote('aprovado')}
            className="flex-1 sm:flex-none px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95"
          >
            <CheckCircle2 className="w-4.5 h-4.5 text-slate-950" />
            <span>Finalizar e Aprovar Orçamento</span>
          </button>
        </div>

      </div>

    </div>
  );
};
