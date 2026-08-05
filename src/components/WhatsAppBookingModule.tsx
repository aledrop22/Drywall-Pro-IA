import React, { useState } from 'react';
import { 
  WhatsAppBooking, 
  WhatsAppBookingRoom, 
  Quote, 
  Client, 
  PricingProfile, 
  MaterialPriceSetting, 
  UsageRatioSetting,
  ServiceType
} from '../types';
import { 
  MessageSquare, 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Trash2, 
  User, 
  Phone, 
  MapPin, 
  FileText, 
  Send, 
  CheckCircle2, 
  Sparkles, 
  QrCode, 
  Copy, 
  ExternalLink, 
  Upload, 
  ChevronRight, 
  ArrowRight, 
  Ruler, 
  Building, 
  DollarSign, 
  Filter, 
  Search, 
  Smartphone, 
  HardHat, 
  Check, 
  CalendarDays,
  FileCheck,
  AlertCircle
} from 'lucide-react';

interface WhatsAppBookingModuleProps {
  bookings: WhatsAppBooking[];
  pricingProfiles: PricingProfile[];
  priceList: MaterialPriceSetting[];
  usageRatios: UsageRatioSetting;
  userPhone?: string;
  userName?: string;
  onSaveBooking: (booking: WhatsAppBooking) => void;
  onDeleteBooking: (id: string) => void;
  onConvertToQuote: (booking: WhatsAppBooking) => void;
  onUpdateUsageRatios?: (newRatios: UsageRatioSetting) => void;
}

export const WhatsAppBookingModule: React.FC<WhatsAppBookingModuleProps> = ({
  bookings,
  pricingProfiles,
  priceList,
  usageRatios,
  userPhone = '(11) 99887-1122',
  userName = 'Carlos Oliveira',
  onSaveBooking,
  onDeleteBooking,
  onConvertToQuote,
  onUpdateUsageRatios,
}) => {
  const [activeTab, setActiveTab] = useState<'gestao' | 'simulador' | 'link_qr' | 'config_lembrete'>('gestao');
  const [filterStatus, setFilterStatus] = useState<string>('todos');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [viewMode, setViewMode] = useState<'lista' | 'agenda'>('lista');
  const [copiedLink, setCopiedLink] = useState(false);

  // Client Simulation State
  const [simStep, setSimStep] = useState<number>(1);
  const [simName, setSimName] = useState<string>('');
  const [simPhone, setSimPhone] = useState<string>('');
  const [simAddress, setSimAddress] = useState<string>('');
  const [simNeighborhood, setSimNeighborhood] = useState<string>('');
  const [simRooms, setSimRooms] = useState<WhatsAppBookingRoom[]>([
    { id: 'r_1', name: 'Sala de Estar', serviceType: 'forro', lengthM: 4.5, widthM: 4.0, areaM2: 18.0 },
    { id: 'r_2', name: 'Dormitório Casal', serviceType: 'forro', lengthM: 3.5, widthM: 3.0, areaM2: 10.5 }
  ]);
  const [simBlueprintName, setSimBlueprintName] = useState<string>('');
  const [simDate, setSimDate] = useState<string>('2026-07-28');
  const [simTime, setSimTime] = useState<string>('10:00');
  const [simNotes, setSimNotes] = useState<string>('');
  const [simSubmittedCode, setSimSubmittedCode] = useState<string | null>(null);

  // Calculation helpers for simulator
  const simTotalArea = simRooms.reduce((acc, r) => acc + (r.areaM2 || (r.lengthM * r.widthM)), 0);
  // Basic estimated price per m2 (materials + labor + margin ~ R$ 90/m2)
  const simEstimatedPrice = Math.round(simTotalArea * 90);

  const handleSimAddRoom = () => {
    const nextId = 'r_' + Date.now();
    setSimRooms([
      ...simRooms,
      { id: nextId, name: `Cômodo ${simRooms.length + 1}`, serviceType: 'forro', lengthM: 3.0, widthM: 3.0, areaM2: 9.0 }
    ]);
  };

  const handleSimUpdateRoom = (id: string, field: keyof WhatsAppBookingRoom, val: any) => {
    setSimRooms(simRooms.map(r => {
      if (r.id !== id) return r;
      const updated = { ...r, [field]: val };
      if (field === 'lengthM' || field === 'widthM') {
        updated.areaM2 = Math.round((updated.lengthM * updated.widthM) * 10) / 10;
      }
      return updated;
    }));
  };

  const handleSimRemoveRoom = (id: string) => {
    if (simRooms.length <= 1) return;
    setSimRooms(simRooms.filter(r => r.id !== id));
  };

  const handleSimFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSimBlueprintName(e.target.files[0].name);
    }
  };

  const handleSimSubmit = () => {
    if (!simName || !simPhone) {
      alert('Por favor, informe seu nome e telefone WhatsApp.');
      return;
    }

    const newCode = `AGD-2026-${String(bookings.length + 1).padStart(3, '0')}`;
    const newBooking: WhatsAppBooking = {
      id: 'wsp_' + Date.now(),
      code: newCode,
      clientName: simName,
      clientPhone: simPhone,
      address: simAddress || 'Endereço a confirmar',
      neighborhood: simNeighborhood,
      city: 'São Paulo - SP',
      preferredDate: simDate,
      preferredTime: simTime,
      rooms: simRooms,
      totalAreaM2: simTotalArea,
      estimatedPrice: simEstimatedPrice,
      blueprintFileName: simBlueprintName || undefined,
      notes: simNotes,
      status: 'pendente',
      createdAt: new Date().toISOString().split('T')[0]
    };

    onSaveBooking(newBooking);
    setSimSubmittedCode(newCode);
    setSimStep(5); // Success step
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://obrasdrywall.app/agendar-whatsapp/${userPhone.replace(/\D/g, '')}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const getWhatsAppMessageUrl = (b: WhatsAppBooking) => {
    const text = `Olá *${b.clientName}*! Aqui é o ${userName} da ObrasDrywall.
Recebemos seu agendamento de pré-orçamento (*${b.code}*) para a data *${b.preferredDate.split('-').reverse().join('/')} às ${b.preferredTime}h*.

*Resumo do Pré-Orçamento:*
• Área Total: ${b.totalAreaM2} m² (${b.rooms.length} cômodos)
• Estimativa Prévia: R$ ${b.estimatedPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
• Endereço: ${b.address}

Podemos confirmar este horário para a visita técnica de medição fina?`;

    const cleanPhone = b.clientPhone.replace(/\D/g, '');
    return `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch = 
      b.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.clientPhone.includes(searchTerm) ||
      b.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'todos') return matchesSearch;
    return matchesSearch && b.status === filterStatus;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-500/30 rounded-xl border border-emerald-400/30">
              <MessageSquare className="w-6 h-6 text-emerald-200" />
            </span>
            <span className="px-2.5 py-0.5 bg-emerald-900/60 text-emerald-200 text-[10px] font-black uppercase tracking-wider rounded-md border border-emerald-500/40">
              Canal de Vendas Inteligente
            </span>
          </div>
          <h1 className="text-xl font-black mt-2">
            Agendamento e Pré-Orçamento Automático WhatsApp
          </h1>
          <p className="text-xs text-emerald-100 font-medium max-w-2xl mt-1 leading-relaxed">
            Permita que o cliente informe cômodos, m² e planta pelo celular antes mesmo da visita. O sistema gera a estimativa prévia, grava no seu banco de dados e agenda o horário diretamente no seu WhatsApp!
          </p>
        </div>

        <div className="flex items-center gap-2 bg-emerald-900/40 p-3 rounded-2xl border border-emerald-500/30 shrink-0">
          <div className="text-right">
            <div className="text-[10px] text-emerald-200 font-bold uppercase">Solicitações Recebidas</div>
            <div className="text-xl font-black text-white">{bookings.length} Agendamentos</div>
          </div>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2 overflow-x-auto gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('gestao')}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'gestao'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Gestão de Agendamentos e Pré-Orçamentos ({bookings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('config_lembrete')}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'config_lembrete'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-300" />
            <span>Configurar Lembrete ({usageRatios.followUpDays || 3} Dias)</span>
          </button>

          <button
            onClick={() => setActiveTab('simulador')}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'simulador'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span>Simulador de Autoatendimento do Cliente</span>
          </button>

          <button
            onClick={() => setActiveTab('link_qr')}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'link_qr'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Link Divulgação e QR Code</span>
          </button>
        </div>

        {activeTab === 'gestao' && (
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
            <button
              onClick={() => setViewMode('lista')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'lista' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
              }`}
            >
              Lista
            </button>
            <button
              onClick={() => setViewMode('agenda')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'agenda' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
              }`}
            >
              Calendário
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: GESTÃO DE AGENDAMENTOS (VISÃO DO PROFISSIONAL) */}
      {activeTab === 'gestao' && (
        <div className="space-y-6">
          
          {/* Metrics Overview Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Agendamentos Pendentes</div>
              <div className="text-2xl font-black text-amber-600 mt-1">
                {bookings.filter(b => b.status === 'pendente').length}
              </div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">Aguardando confirmação</div>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Visitas Confirmadas</div>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {bookings.filter(b => b.status === 'visita_agendada' || b.status === 'confirmado').length}
              </div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">Visitas marcadas no WhatsApp</div>
            </div>

            <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs">
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Metragem Total Estimada</div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                {bookings.reduce((acc, b) => acc + b.totalAreaM2, 0)} m²
              </div>
              <div className="text-[11px] text-slate-500 font-medium mt-0.5">Pré-medida pelos clientes</div>
            </div>

            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl shadow-xs">
              <div className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">Valor em Pré-Orçamentos</div>
              <div className="text-xl font-black text-emerald-950 mt-1">
                R$ {bookings.reduce((acc, b) => acc + b.estimatedPrice, 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-emerald-800 font-bold mt-0.5">Potencial em negociação</div>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por cliente, WhatsApp, código do agendamento ou bairro..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-medium"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
              >
                <option value="todos">Todos os Status ({bookings.length})</option>
                <option value="pendente">Pendentes</option>
                <option value="visita_agendada">Visita Agendada</option>
                <option value="confirmado">Confirmados</option>
                <option value="convertido_orcamento">Convertidos em Orçamento</option>
              </select>
            </div>
          </div>

          {/* LIST VIEW */}
          {viewMode === 'lista' && (
            <div className="space-y-4">
              {filteredBookings.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 space-y-3">
                  <MessageSquare className="w-10 h-10 mx-auto text-slate-300" />
                  <div className="font-bold text-sm text-slate-700">Nenhum agendamento encontrado</div>
                  <p className="text-xs max-w-sm mx-auto">
                    Use o simulador ao lado para testar a criação de um agendamento prévio ou compartilhe seu link do WhatsApp!
                  </p>
                </div>
              ) : (
                filteredBookings.map((b) => (
                  <div 
                    key={b.id} 
                    className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-emerald-300 transition-all space-y-4"
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-950 font-mono font-black text-xs rounded-lg border border-emerald-300">
                          {b.code}
                        </span>
                        <div>
                          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                            <span>{b.clientName}</span>
                            <span className="text-xs text-slate-500 font-semibold">({b.clientPhone})</span>
                          </h3>
                          <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{b.address} {b.neighborhood ? `- ${b.neighborhood}` : ''}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <span className={`px-2.5 py-1 text-[11px] font-extrabold rounded-lg uppercase border ${
                          b.status === 'pendente' ? 'bg-amber-50 text-amber-900 border-amber-300' :
                          b.status === 'visita_agendada' ? 'bg-blue-50 text-blue-900 border-blue-300' :
                          b.status === 'convertido_orcamento' ? 'bg-purple-50 text-purple-900 border-purple-300' :
                          'bg-emerald-50 text-emerald-900 border-emerald-300'
                        }`}>
                          {b.status.replace('_', ' ')}
                        </span>

                        <button
                          onClick={() => onDeleteBooking(b.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                          title="Excluir solicitação"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Content Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      
                      {/* Schedule Date & Time */}
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                        <div className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                          <CalendarIcon className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Data e Horário Solicitado</span>
                        </div>
                        <div className="font-bold text-slate-900 text-sm">
                          {b.preferredDate.split('-').reverse().join('/')} às {b.preferredTime}h
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Cadastrado em {b.createdAt.split('-').reverse().join('/')}
                        </div>
                      </div>

                      {/* Rooms and Pre-m2 */}
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                        <div className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                          <Building className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Cômodos e Metragem Pré-Preenchida</span>
                        </div>
                        <div className="font-bold text-slate-900">
                          {b.totalAreaM2} m² total em {b.rooms.length} ambiente(s)
                        </div>
                        <div className="text-[11px] text-slate-600 truncate">
                          {b.rooms.map(r => `${r.name} (${r.areaM2}m²)`).join(', ')}
                        </div>
                      </div>

                      {/* Estimated Pre-Price & Attachments */}
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1">
                        <div className="text-[10px] font-bold text-emerald-800 uppercase flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Estimativa do Pré-Orçamento</span>
                        </div>
                        <div className="font-black text-emerald-950 text-sm">
                          R$ {b.estimatedPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                        {b.blueprintFileName ? (
                          <div className="text-[11px] text-blue-700 font-bold flex items-center gap-1 truncate">
                            <FileText className="w-3 h-3 text-blue-600 shrink-0" />
                            <span className="truncate">Planta: {b.blueprintFileName}</span>
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-500">Sem planta anexada</div>
                        )}
                      </div>

                    </div>

                    {/* Action Bar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <div className="text-xs text-slate-600 italic font-medium truncate max-w-md">
                        {b.notes ? `Obs: "${b.notes}"` : 'Sem observações adicionais'}
                      </div>

                      <div className="flex items-center gap-2">
                        {/* WhatsApp Direct Link */}
                        <a
                          href={getWhatsAppMessageUrl(b)}
                          target="_blank"
                          rel="noreferrer"
                          className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Responder/Confirmar no WhatsApp</span>
                        </a>

                        {/* Convert to Official Quote */}
                        <button
                          onClick={() => onConvertToQuote(b)}
                          className="py-2 px-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all"
                          title="Importa todos os cômodos e dados para criar um Orçamento Oficial"
                        >
                          <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                          <span>Gerar Orçamento Oficial</span>
                        </button>
                      </div>
                    </div>

                  </div>
                ))
              )}
            </div>
          )}

          {/* CALENDAR AGENDA VIEW */}
          {viewMode === 'agenda' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">Agenda de Visitas Técnicas WhatsApp</h3>
                    <p className="text-xs text-slate-500">Datas marcadas pelos clientes no celular</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {bookings.map((b) => (
                  <div key={b.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-emerald-800 font-mono">{b.code}</span>
                      <span className="text-slate-900">{b.preferredDate.split('-').reverse().join('/')} às {b.preferredTime}h</span>
                    </div>
                    <div className="font-bold text-sm text-slate-900">{b.clientName}</div>
                    <div className="text-xs text-slate-600">{b.address}</div>
                    <div className="text-xs font-bold text-emerald-900 pt-1">
                      Estimativa: R$ {b.estimatedPrice.toFixed(2)} ({b.totalAreaM2} m²)
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB 2: SIMULADOR DE AUTOATENDIMENTO DO CLIENTE (MOBILE VIEW) */}
      {activeTab === 'simulador' && (
        <div className="max-w-2xl mx-auto space-y-6">
          
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-blue-950">
              <Smartphone className="w-4 h-4 text-blue-600" />
              <span>Modo Teste do Cliente (Simulação Mobile)</span>
            </div>
            <p className="font-medium leading-relaxed">
              Esta é a tela exatamente como seu cliente visualiza no WhatsApp/celular ao acessar seu link. Preencha e teste como os dados entram diretamente no seu banco de dados!
            </p>
          </div>

          {/* Smartphone Mockup Window */}
          <div className="bg-slate-900 rounded-[32px] p-4 shadow-2xl border-4 border-slate-800 relative">
            <div className="bg-white rounded-[24px] overflow-hidden text-slate-800 space-y-0 min-h-[520px] flex flex-col">
              
              {/* Fake Mobile Header */}
              <div className="bg-emerald-700 text-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-800 flex items-center justify-center font-bold text-xs">
                    OD
                  </div>
                  <div>
                    <h4 className="font-bold text-xs leading-tight">{userName} (Mestre Drywall)</h4>
                    <p className="text-[10px] text-emerald-200 font-medium">Atendimento e Pré-Orçamento On-line</p>
                  </div>
                </div>
                <span className="text-[10px] bg-emerald-800 px-2 py-0.5 rounded-full font-bold">24h</span>
              </div>

              {/* Step Process Content */}
              <div className="p-5 flex-1 space-y-4 overflow-y-auto">
                
                {/* Step Bar */}
                {simStep < 5 && (
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 border-b border-slate-100 pb-2">
                    <span>Etapa {simStep} de 4</span>
                    <span className="text-emerald-700">
                      {simStep === 1 ? 'Identificação' : simStep === 2 ? 'Cômodos e m²' : simStep === 3 ? 'Planta do Imóvel' : 'Data e Horário'}
                    </span>
                  </div>
                )}

                {/* STEP 1: IDENTIFICATION */}
                {simStep === 1 && (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    <div>
                      <h3 className="font-black text-sm text-slate-900">1. Seus Dados de Contato</h3>
                      <p className="text-xs text-slate-500 font-medium">Informe seu nome e WhatsApp para receber o pré-orçamento</p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Seu Nome Completo *</label>
                        <input
                          type="text"
                          value={simName}
                          onChange={(e) => setSimName(e.target.value)}
                          placeholder="Ex: Fernando Alencar"
                          className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold focus:outline-none focus:border-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Telefone WhatsApp com DDD *</label>
                        <input
                          type="text"
                          value={simPhone}
                          onChange={(e) => setSimPhone(e.target.value)}
                          placeholder="(11) 98844-3322"
                          className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold focus:outline-none focus:border-emerald-600"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Endereço da Obra / Bairro</label>
                        <input
                          type="text"
                          value={simAddress}
                          onChange={(e) => setSimAddress(e.target.value)}
                          placeholder="Ex: Rua Bela Cintra, 1420 - Consolação"
                          className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-emerald-600 font-medium"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (!simName || !simPhone) {
                          alert('Informe nome e WhatsApp.');
                          return;
                        }
                        setSimStep(2);
                      }}
                      className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 mt-4 shadow-xs"
                    >
                      <span>Avançar para Cômodos e m²</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* STEP 2: ROOMS & M2 PRE-FILL */}
                {simStep === 2 && (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    <div>
                      <h3 className="font-black text-sm text-slate-900">2. Cômodos e Metragem Quadrada</h3>
                      <p className="text-xs text-slate-500 font-medium">Selecione os ambientes que receberão gesso ou drywall</p>
                    </div>

                    {/* Quick Preset Packs */}
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                      <div className="text-[11px] font-bold text-emerald-950 flex items-center justify-between">
                        <span>Preenchimento Rápido por Pacote:</span>
                        <span className="text-[10px] text-emerald-700 font-semibold">(Sem digitar nomes)</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSimRooms([
                              { id: 'r_s', name: 'Sala de Estar', serviceType: 'forro', lengthM: 4.5, widthM: 4.0, areaM2: 18.0 },
                              { id: 'r_c', name: 'Cozinha', serviceType: 'forro', lengthM: 3.5, widthM: 2.5, areaM2: 8.75 },
                              { id: 'r_b', name: 'Banheiro Social', serviceType: 'forro', lengthM: 2.2, widthM: 2.0, areaM2: 4.4 },
                              { id: 'r_q1', name: 'Quarto 1 (Suíte)', serviceType: 'forro', lengthM: 4.0, widthM: 3.5, areaM2: 14.0 },
                              { id: 'r_q2', name: 'Quarto 2 (Dormitório)', serviceType: 'forro', lengthM: 3.5, widthM: 3.0, areaM2: 10.5 },
                            ]);
                          }}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold shadow-2xs"
                        >
                          + Casa Completa (2 Quartos, Sala, Cozinha e Banheiro)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSimRooms([
                              ...simRooms,
                              { id: 'r_ag_' + Date.now(), name: 'Área Gourmet Parede a Parede', serviceType: 'forro', lengthM: 5.5, widthM: 3.5, areaM2: 19.25 }
                            ]);
                          }}
                          className="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 rounded-lg text-[10px] font-bold"
                        >
                          + Área Gourmet
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSimRooms([
                              ...simRooms,
                              { id: 'r_agl_' + Date.now(), name: 'Área Gourmet (Formato L)', serviceType: 'forro', lengthM: 6.0, widthM: 4.0, areaM2: 24.0 }
                            ]);
                          }}
                          className="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 rounded-lg text-[10px] font-bold"
                        >
                          + Gourmet em L
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSimRooms([
                              ...simRooms,
                              { id: 'r_var_' + Date.now(), name: 'Varanda / Sacada', serviceType: 'forro', lengthM: 5.0, widthM: 2.0, areaM2: 10.0 }
                            ]);
                          }}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-[10px] font-bold"
                        >
                          + Varanda Parede a Parede
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-bold text-slate-700">Lista de Ambientes Selecionados ({simRooms.length})</span>
                      <button
                        onClick={handleSimAddRoom}
                        className="py-1 px-2.5 bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Adicionar Novo Cômodo</span>
                      </button>
                    </div>

                    <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                      {simRooms.map((r, index) => (
                        <div key={r.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs relative">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-1">
                              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                                {index + 1}
                              </span>
                              <select
                                value={r.name}
                                onChange={(e) => handleSimUpdateRoom(r.id, 'name', e.target.value)}
                                className="font-bold text-slate-900 bg-white border border-slate-300 px-2 py-1 rounded-lg w-full text-xs focus:outline-none focus:border-emerald-500"
                              >
                                <option value="Sala de Estar">Sala de Estar / Jantar</option>
                                <option value="Quarto 1 (Suíte)">Quarto 1 (Suíte)</option>
                                <option value="Quarto 2 (Dormitório)">Quarto 2 (Dormitório)</option>
                                <option value="Banheiro Social">Banheiro Social</option>
                                <option value="Cozinha">Cozinha e Lavanderia</option>
                                <option value="Área Gourmet Parede a Parede">Área Gourmet Parede a Parede</option>
                                <option value="Área Gourmet (Formato L)">Área Gourmet (Formato em L)</option>
                                <option value="Varanda Parede a Parede">Varanda Parede a Parede</option>
                                <option value="Varanda (Formato L)">Varanda (Formato em L)</option>
                                <option value="Sanca Iluminada">Sanca Iluminada</option>
                                <option value="Divisória Parede">Divisória Parede</option>
                                <option value={r.name}>{r.name}</option>
                              </select>
                            </div>

                            {/* PROMINENT RED CANCEL / DELETE BUTTON */}
                            <button
                              type="button"
                              onClick={() => handleSimRemoveRoom(r.id)}
                              className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white border border-rose-200 rounded-lg transition-all shrink-0"
                              title="Cancelar / Excluir este cômodo"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10px] text-slate-500 font-medium">Comp. (m)</label>
                              <input
                                type="number"
                                step="0.1"
                                value={r.lengthM}
                                onChange={(e) => handleSimUpdateRoom(r.id, 'lengthM', parseFloat(e.target.value) || 0)}
                                className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-500 font-medium">Largura (m)</label>
                              <input
                                type="number"
                                step="0.1"
                                value={r.widthM}
                                onChange={(e) => handleSimUpdateRoom(r.id, 'widthM', parseFloat(e.target.value) || 0)}
                                className="w-full bg-white border border-slate-200 rounded px-2 py-1 font-mono font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-emerald-800 font-bold">Área (m²)</label>
                              <input
                                type="number"
                                step="0.1"
                                value={r.areaM2}
                                onChange={(e) => handleSimUpdateRoom(r.id, 'areaM2', parseFloat(e.target.value) || 0)}
                                className="w-full bg-emerald-50 border border-emerald-300 rounded px-2 py-1 font-mono font-black text-emerald-950"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-950 flex items-center justify-between">
                      <span>Metragem Total: {simTotalArea} m²</span>
                      <span>Estimativa: ~ R$ {simEstimatedPrice.toLocaleString('pt-BR')}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={() => setSimStep(1)}
                        className="py-2.5 px-3 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
                      >
                        Voltar
                      </button>
                      <button
                        onClick={() => setSimStep(3)}
                        className="flex-1 py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1"
                      >
                        <span>Anexar Planta da Obra</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: BLUEPRINT ATTACHMENT */}
                {simStep === 3 && (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    <div>
                      <h3 className="font-black text-sm text-slate-900">3. Envio da Planta (Aumenta a Precisão)</h3>
                      <p className="text-xs text-slate-500 font-medium">Se você possui o desenho da planta ou foto do ambiente, anexe aqui!</p>
                    </div>

                    <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 p-6 rounded-2xl text-center space-y-2 cursor-pointer transition-colors relative">
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleSimFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <Upload className="w-8 h-8 text-emerald-600 mx-auto" />
                      <div className="text-xs font-bold text-slate-800">
                        {simBlueprintName ? `Arquivo Selecionado: ${simBlueprintName}` : 'Clique para selecionar Planta (PDF ou Imagem)'}
                      </div>
                      <p className="text-[10px] text-slate-400">PDF, PNG, JPG até 15MB</p>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={() => setSimStep(2)}
                        className="py-2.5 px-3 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
                      >
                        Voltar
                      </button>
                      <button
                        onClick={() => setSimStep(4)}
                        className="flex-1 py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1"
                      >
                        <span>Escolher Data e Horário</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: DATE & TIME BOOKING */}
                {simStep === 4 && (
                  <div className="space-y-3 animate-in fade-in duration-200">
                    <div>
                      <h3 className="font-black text-sm text-slate-900">4. Escolha de Horário para a Visita</h3>
                      <p className="text-xs text-slate-500 font-medium">Selecione o melhor dia e horário para o atendimento</p>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Data Preferencial *</label>
                        <input
                          type="date"
                          value={simDate}
                          onChange={(e) => setSimDate(e.target.value)}
                          className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Horário da Visita *</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['09:00', '10:30', '14:00', '15:30', '17:00'].map((time) => (
                            <button
                              key={time}
                              type="button"
                              onClick={() => setSimTime(time)}
                              className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                                simTime === time
                                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {time}h
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Observação Adicional</label>
                        <textarea
                          rows={2}
                          value={simNotes}
                          onChange={(e) => setSimNotes(e.target.value)}
                          placeholder="Ex: Interfone quebrado, avisar na portaria..."
                          className="w-full p-2 bg-slate-50 border border-slate-300 rounded-xl"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleSimSubmit}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md mt-4"
                    >
                      <Send className="w-4 h-4" />
                      <span>Confirmar e Enviar para o WhatsApp</span>
                    </button>
                  </div>
                )}

                {/* STEP 5: SUCCESS STATE */}
                {simStep === 5 && (
                  <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-200">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 border border-emerald-300 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <div>
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-950 font-mono font-black text-xs rounded-lg">
                        {simSubmittedCode}
                      </span>
                      <h3 className="font-black text-lg text-slate-900 mt-2">Agendamento Realizado!</h3>
                      <p className="text-xs text-slate-600 font-medium max-w-xs mx-auto mt-1">
                        Seu pré-orçamento foi registrado no banco de dados do profissional para o dia <strong>{simDate.split('-').reverse().join('/')} às {simTime}h</strong>!
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setSimStep(1);
                        setActiveTab('gestao');
                      }}
                      className="py-2.5 px-4 bg-slate-900 text-white font-bold rounded-xl text-xs"
                    >
                      Ir para o Painel do Profissional
                    </button>
                  </div>
                )}

              </div>

            </div>
          </div>

        </div>
      )}

      {/* TAB 3: LINK DE DIVULGAÇÃO & QR CODE */}
      {activeTab === 'link_qr' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
            <div className="p-3 bg-emerald-100 text-emerald-800 rounded-2xl">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900">Seu Link Exclusivo para Clientes</h3>
              <p className="text-xs text-slate-500 font-medium">
                Envie este link para os clientes no WhatsApp, redes sociais ou imprima em cartões de visita
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase">Link do Seu Formulário de Agendamento</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`https://obrasdrywall.app/agendar-whatsapp/${userPhone.replace(/\D/g, '')}`}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-mono text-xs font-bold text-emerald-900 focus:outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shrink-0 transition-all shadow-xs"
                >
                  {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedLink ? 'Copiado!' : 'Copiar Link'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 border border-slate-200 rounded-2xl bg-slate-50 space-y-3 text-center">
                <div className="w-32 h-32 bg-white border border-slate-300 rounded-xl mx-auto flex items-center justify-center p-2 shadow-2xs">
                  <QrCode className="w-24 h-24 text-slate-800" />
                </div>
                <div className="font-bold text-xs text-slate-800">QR Code da Sua Empresa</div>
                <p className="text-[11px] text-slate-500">Imprima para deixar na obra ou cartão</p>
              </div>

              <div className="p-4 border border-slate-200 rounded-2xl bg-slate-50 space-y-2 text-xs">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Vantagens do Formulário WhatsApp:</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-600 font-medium pl-1">
                  <li>O cliente mesmo informa cômodos e m²</li>
                  <li>Evita perda de tempo com clientes sem orçamento</li>
                  <li>Possibilita anexo prévio da planta baixa</li>
                  <li>Mostra horário livre para visita técnica</li>
                  <li>Importa direto em 1 clique para Orçamento Oficial</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CONFIGURAÇÃO DE LEMBRETE AUTOMÁTICO WHATSAPP */}
      {activeTab === 'config_lembrete' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <MessageSquare className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Regras de Acompanhamento e Lembrete Automático WhatsApp
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Defina em quantos dias o sistema avisará para enviar mensagens de acompanhamento aos clientes
              </p>
            </div>
          </div>

          {/* Configuração de Dias do Lembrete */}
          <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-2xl space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <label className="text-xs font-black text-amber-950 uppercase tracking-wider block">
                  Prazo do Lembrete de Acompanhamento (Dias)
                </label>
                <p className="text-xs text-amber-800 font-medium mt-0.5">
                  Defina em quantos dias após enviar a proposta o sistema acionará o alerta pulsante de follow-up.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={usageRatios.followUpDays || 3}
                  onChange={(e) => {
                    const newDays = Math.max(1, parseInt(e.target.value) || 1);
                    if (onUpdateUsageRatios) {
                      onUpdateUsageRatios({ ...usageRatios, followUpDays: newDays });
                    }
                  }}
                  className="w-24 px-3 py-2 bg-white border border-amber-300 rounded-xl text-center font-black text-slate-900 text-sm focus:outline-none focus:border-amber-500 shadow-2xs font-mono"
                />
                <span className="text-xs font-bold text-amber-900">Dia(s)</span>
              </div>
            </div>

            {/* Presets Rápidos */}
            <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-amber-200/60">
              <span className="text-[11px] font-bold text-amber-900 mr-1">Atalhos rápidos:</span>
              {[1, 2, 3, 5, 7, 10, 15].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    if (onUpdateUsageRatios) {
                      onUpdateUsageRatios({ ...usageRatios, followUpDays: d });
                    }
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    (usageRatios.followUpDays || 3) === d
                      ? 'bg-amber-500 text-slate-950 font-black shadow-2xs'
                      : 'bg-white hover:bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  {d} {d === 1 ? 'Dia' : 'Dias'}{d === 3 ? ' (Padrão)' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Personalização do Texto Complementar da Mensagem */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <label className="text-xs font-black text-slate-900 uppercase tracking-wider block flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  <span>Personalizar Mensagem de Follow-up (Texto Adicional / Proposta)</span>
                </label>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Adicione uma oferta de visita técnica, desconto para fechamento ou condição especial que será enviada junto com o lembrete.
                </p>
              </div>

              {/* Botões de inserção rápida */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-slate-500 mr-1">Sugestões rápidas:</span>
                <button
                  type="button"
                  onClick={() => {
                    if (onUpdateUsageRatios) {
                      onUpdateUsageRatios({
                        ...usageRatios,
                        followUpCustomText: 'Podemos agendar uma visita técnica no local sem compromisso para tirar todas as dúvidas!'
                      });
                    }
                  }}
                  className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-bold transition-all"
                >
                  + Visita Técnica
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onUpdateUsageRatios) {
                      onUpdateUsageRatios({
                        ...usageRatios,
                        followUpCustomText: 'Consigo te conceder 5% de desconto especial se fecharmos a execução ainda esta semana!'
                      });
                    }
                  }}
                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-xs font-bold transition-all"
                >
                  + Desconto 5%
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onUpdateUsageRatios) {
                      onUpdateUsageRatios({
                        ...usageRatios,
                        followUpCustomText: 'Temos opções de parcelamento facilitado para adequar ao seu orçamento!'
                      });
                    }
                  }}
                  className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-300 rounded-lg text-xs font-bold transition-all"
                >
                  + Parcelamento
                </button>
                {usageRatios.followUpCustomText && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onUpdateUsageRatios) {
                        onUpdateUsageRatios({
                          ...usageRatios,
                          followUpCustomText: ''
                        });
                      }
                    }}
                    className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-bold transition-all"
                  >
                    Limpar Adicional
                  </button>
                )}
              </div>
            </div>

            <textarea
              rows={3}
              value={usageRatios.followUpCustomText || ''}
              onChange={(e) => {
                if (onUpdateUsageRatios) {
                  onUpdateUsageRatios({
                    ...usageRatios,
                    followUpCustomText: e.target.value
                  });
                }
              }}
              placeholder="Digite aqui um texto adicional ou proposta especial (Ex: 'Caso feche esta semana, consigo te conceder uma visita técnica gratuita no local!')"
              className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:border-amber-500 shadow-2xs leading-relaxed"
            />
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl space-y-3 text-xs text-blue-900 font-medium">
            <div className="font-bold flex items-center gap-1.5 text-blue-950">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>Geração de Lembrete a cada {usageRatios.followUpDays || 3} Dias</span>
            </div>
            <p className="leading-relaxed">
              Quando você envia uma proposta ao cliente, a data de envio é gravada no sistema. Caso o cliente não responda após <strong className="font-black text-blue-950">{usageRatios.followUpDays || 3} dias</strong>, um alerta em amarelo pulsante será ativado na tela de clientes e no CRM, oferecendo um botão com mensagem pronta para enviar no WhatsApp Business em 1 clique!
            </p>
          </div>

          {/* Prévia Completa da Mensagem do WhatsApp */}
          <div className="p-4 bg-slate-900 text-slate-100 rounded-2xl space-y-2 border border-slate-800 shadow-lg">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
              <span>Prévia Final da Mensagem Pronta de Follow-up ({usageRatios.followUpDays || 3} dias)</span>
            </div>
            <div className="p-3.5 bg-slate-800/80 rounded-xl text-xs font-mono text-slate-200 leading-relaxed border border-slate-700/60 space-y-2">
              <p>
                "Olá [Nome do Cliente], tudo bem? Passando para acompanhar o orçamento de Drywall ([Código] - [Valor]) enviado há {usageRatios.followUpDays || 3} {usageRatios.followUpDays === 1 ? 'dia' : 'dias'}. Você conseguiu analisar a proposta? Tem alguma dúvida em relação aos materiais ou prazos da obra?
                {usageRatios.followUpCustomText && usageRatios.followUpCustomText.trim() ? (
                  <span className="text-amber-300 font-bold block mt-2 p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                    {usageRatios.followUpCustomText.trim()}
                  </span>
                ) : null}
                "
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
