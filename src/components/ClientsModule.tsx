import React, { useState } from 'react';
import { Client, Quote } from '../types';
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  FileText, 
  Calendar, 
  DollarSign, 
  Edit, 
  Trash2, 
  Plus, 
  CheckCircle, 
  Building2,
  MessageSquare,
  Clock,
  AlertTriangle,
  Send,
  X
} from 'lucide-react';

interface ClientsModuleProps {
  clients: Client[];
  quotes: Quote[];
  onSaveClient: (client: Client) => void;
  onDeleteClient: (id: string) => void;
  onSelectQuoteForClient?: (clientId: string) => void;
  followUpDays?: number;
  followUpCustomText?: string;
}

export const ClientsModule: React.FC<ClientsModuleProps> = ({
  clients,
  quotes,
  onSaveClient,
  onDeleteClient,
  onSelectQuoteForClient,
  followUpDays = 3,
  followUpCustomText
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'Ativo' | 'Em Negociação' | 'Aguardando Resposta' | 'Inativo'>('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('São Paulo - SP');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'Ativo' | 'Em Negociação' | 'Aguardando Resposta' | 'Proposta Enviada' | 'Inativo'>('Em Negociação');

  // WhatsApp template selector modal
  const [activeWaClient, setActiveWaClient] = useState<Client | null>(null);
  const [activeWaQuote, setActiveWaQuote] = useState<Quote | null>(null);

  const handleOpenModal = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      setName(client.name);
      setPhone(client.phone);
      setEmail(client.email || '');
      setCpfCnpj(client.cpfCnpj || '');
      setStreet(client.street || '');
      setNumber(client.number || '');
      setNeighborhood(client.neighborhood || '');
      setCity(client.city);
      setNotes(client.notes || '');
      setStatus(client.status);
    } else {
      setEditingClient(null);
      setName('');
      setPhone('');
      setEmail('');
      setCpfCnpj('');
      setStreet('');
      setNumber('');
      setNeighborhood('');
      setCity('São Paulo - SP');
      setNotes('');
      setStatus('Em Negociação');
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const fullAddress = [
      street ? `${street}${number ? `, Nº ${number}` : ''}` : '',
      neighborhood,
      city
    ].filter(Boolean).join(' - ');

    const clientToSave: Client = {
      id: editingClient ? editingClient.id : 'cli_' + Date.now(),
      name,
      phone,
      email,
      cpfCnpj,
      street,
      number,
      neighborhood,
      address: fullAddress || 'Endereço não informado',
      city,
      notes,
      status,
      createdAt: editingClient ? editingClient.createdAt : new Date().toISOString().split('T')[0],
      quotesCount: editingClient ? editingClient.quotesCount : 0,
      totalSpent: editingClient ? editingClient.totalSpent : 0,
    };

    onSaveClient(clientToSave);
    setIsModalOpen(false);
  };

  // Check if quote was sent >= followUpDays ago without closing
  const is3DaysOverdue = (quote: Quote) => {
    if (quote.status !== 'enviado' && quote.status !== 'medicao_realizada') return false;
    if (!quote.sentAt && !quote.updatedAt) return false;
    
    const sentDate = new Date(quote.sentAt || quote.updatedAt);
    const diffDays = (new Date().getTime() - sentDate.getTime()) / (1000 * 3600 * 24);
    return diffDays >= followUpDays;
  };

  const filteredClients = clients.filter((c) => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      c.address.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (statusFilter === 'todos') return true;
    if (statusFilter === 'Ativo') return c.status === 'Ativo';
    if (statusFilter === 'Em Negociação') return c.status === 'Em Negociação' || c.status === 'Proposta Enviada';
    if (statusFilter === 'Aguardando Resposta') {
      const clientQuotes = quotes.filter(q => q.clientId === c.id);
      return c.status === 'Aguardando Resposta' || clientQuotes.some(q => is3DaysOverdue(q));
    }
    if (statusFilter === 'Inativo') return c.status === 'Inativo';
    return true;
  });

  const getStatusBadge = (clientStatus: string, has3DayOverdue: boolean) => {
    if (has3DayOverdue) {
      return (
        <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-[10px] font-black flex items-center gap-1 animate-pulse shadow-2xs">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          <span>Lembrete {followUpDays} {followUpDays === 1 ? 'Dia' : 'Dias'} (WhatsApp)</span>
        </span>
      );
    }

    switch (clientStatus) {
      case 'Ativo':
        return (
          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-full text-[10px] font-black flex items-center gap-1 shadow-2xs">
            <CheckCircle className="w-3 h-3 text-emerald-600" />
            <span>Ativo / Obra Fechada</span>
          </span>
        );
      case 'Em Negociação':
      case 'Proposta Enviada':
        return (
          <span className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-[10px] font-black flex items-center gap-1 shadow-2xs">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Em Negociação (Proposta Enviada)</span>
          </span>
        );
      case 'Aguardando Resposta':
        return (
          <span className="px-2.5 py-1 bg-blue-100 text-blue-900 border border-blue-300 rounded-full text-[10px] font-black flex items-center gap-1 shadow-2xs">
            <Send className="w-3 h-3 text-blue-600" />
            <span>Aguardando Retorno</span>
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-300 rounded-full text-[10px] font-bold">
            <span>Inativo</span>
          </span>
        );
    }
  };

  const generateWhatsAppMessage = (type: 'envio' | 'followup_3d' | 'agendamento', client: Client, quote?: Quote) => {
    const code = quote ? quote.code : 'Orçamento';
    const total = quote ? `R$ ${quote.totalFinalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '';
    const cleanPhone = client.phone.replace(/\D/g, '');

    let text = '';
    if (type === 'envio') {
      text = `Olá ${client.name}, tudo bem? Sou da Drywall Pro IA! Conforme conversamos, segue o link do seu orçamento de Drywall (${code}) no valor de ${total}. Fico à disposição para esclarecer qualquer dúvida técnica ou ajustar prazos.`;
    } else if (type === 'followup_3d') {
      text = `Olá ${client.name}, tudo bem? Passando para acompanhar o orçamento de Drywall (${code} - ${total}) enviado há ${followUpDays} ${followUpDays === 1 ? 'dia' : 'dias'}. Você conseguiu analisar a proposta? Tem alguma dúvida em relação aos materiais ou prazos da obra?`;
      if (followUpCustomText && followUpCustomText.trim()) {
        text += ` ${followUpCustomText.trim()}`;
      }
    } else {
      text = `Olá ${client.name}, tudo ótimo? Gostaria de confirmar o fechamento da sua obra de Drywall (${code}) para agendarmos a entrega dos materiais e início da equipe!`;
    }

    return `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header & Status Filter Bar */}
      <div className="space-y-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por nome, telefone, rua ou número..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-all shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Cadastrar Cliente</span>
          </button>
        </div>

        {/* Status Filter Buttons with Distinct Color Coding */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1 shrink-0">
            Filtrar:
          </span>

          <button
            onClick={() => setStatusFilter('todos')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
              statusFilter === 'todos'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos ({clients.length})
          </button>

          <button
            onClick={() => setStatusFilter('Em Negociação')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              statusFilter === 'Em Negociação'
                ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            Em Negociação ({clients.filter(c => c.status === 'Em Negociação' || c.status === 'Proposta Enviada').length})
          </button>

          <button
            onClick={() => setStatusFilter('Aguardando Resposta')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              statusFilter === 'Aguardando Resposta'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-blue-50 text-blue-900 hover:bg-blue-100 border border-blue-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            Lembrete {followUpDays} {followUpDays === 1 ? 'Dia' : 'Dias'} ({quotes.filter(q => is3DaysOverdue(q)).length})
          </button>

          <button
            onClick={() => setStatusFilter('Ativo')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              statusFilter === 'Ativo'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Ativo / Fechado ({clients.filter(c => c.status === 'Ativo').length})
          </button>

          <button
            onClick={() => setStatusFilter('Inativo')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
              statusFilter === 'Inativo'
                ? 'bg-slate-700 text-white'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}
          >
            Inativo
          </button>
        </div>

      </div>

      {/* Clients Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredClients.map((client) => {
          const clientQuotes = quotes.filter((q) => q.clientId === client.id);
          const lastQuote = clientQuotes[clientQuotes.length - 1];
          const hasOverdueQuote = clientQuotes.some(q => is3DaysOverdue(q));
          const totalSpentApproved = clientQuotes
            .filter((q) => q.status === 'aprovado' || q.status === 'em_execucao' || q.status === 'concluido')
            .reduce((acc, q) => acc + q.totalFinalPrice, 0);

          return (
            <div
              key={client.id}
              className={`bg-white border rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4 transition-all relative ${
                hasOverdueQuote
                  ? 'border-amber-400 ring-2 ring-amber-400/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="space-y-3">
                
                {/* Header info */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 border border-amber-300 flex items-center justify-center font-bold text-sm">
                      {client.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 leading-tight">
                        {client.name}
                      </h3>
                      <div className="text-[11px] text-slate-500 font-medium">
                        {client.cpfCnpj ? `CPF/CNPJ: ${client.cpfCnpj}` : 'Cliente Individual'}
                      </div>
                    </div>
                  </div>

                  <div>
                    {getStatusBadge(client.status, hasOverdueQuote)}
                  </div>
                </div>

                {/* Contact & Address */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600 font-medium">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{client.phone}</span>
                  </div>

                  {client.email && (
                    <div className="flex items-center gap-2 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{client.email}</span>
                    </div>
                  )}

                  <div className="flex items-start gap-2 pt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">
                      {client.street ? `${client.street}, ${client.number || 'S/N'} - ${client.neighborhood || ''}` : client.address}
                    </span>
                  </div>
                </div>

                {/* Last Quote Overview */}
                {lastQuote && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-amber-800 text-[11px]">
                        {lastQuote.code}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Enviado em: {lastQuote.sentAt ? new Date(lastQuote.sentAt).toLocaleDateString('pt-BR') : lastQuote.updatedAt}
                      </span>
                    </div>
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{lastQuote.title}</span>
                      <span className="text-emerald-800 font-mono">
                        R$ {lastQuote.totalFinalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Orçamentos</span>
                    <span className="font-bold text-slate-900">{clientQuotes.length} emitido(s)</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Fechado</span>
                    <span className="font-bold text-emerald-800 font-mono">
                      R$ {totalSpentApproved.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                    </span>
                  </div>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
                
                {/* WhatsApp Quick Action */}
                <button
                  onClick={() => {
                    setActiveWaClient(client);
                    setActiveWaQuote(lastQuote || null);
                  }}
                  className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                  title="Ações do WhatsApp"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp</span>
                </button>

                {/* Create Quote for this Client */}
                {onSelectQuoteForClient && (
                  <button
                    onClick={() => onSelectQuoteForClient(client.id)}
                    className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                    title="Criar novo orçamento para este cliente"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-600" />
                    <span>+ Orçamento</span>
                  </button>
                )}

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenModal(client)}
                    className="p-1.5 text-slate-500 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors"
                    title="Editar Cliente"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onDeleteClient(client.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Excluir Cliente"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </div>

            </div>
          );
        })}
      </div>

      {filteredClients.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 space-y-3">
          <Users className="w-12 h-12 text-slate-300 mx-auto" />
          <div className="font-bold text-base text-slate-800">Nenhum cliente encontrado</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Cadastre um novo cliente antes ou depois de gerar o orçamento. O sistema vincula automaticamente!
          </p>
        </div>
      )}

      {/* Modal: Create/Edit Client */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-auto text-slate-900">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-100 rounded-xl text-amber-900 border border-amber-300">
                  <UserPlus className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {editingClient ? 'Editar Cadastro de Cliente' : 'Cadastrar Novo Cliente'}
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Dados completos para emissão de orçamentos e propostas
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    Nome Completo ou Razão Social *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Roberto Carlos"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(11) 99999-8888"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    CPF / CNPJ
                  </label>
                  <input
                    type="text"
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(e.target.value)}
                    placeholder="000.000.000-00"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    E-mail do Cliente
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="cliente@email.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Address detail fields */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-600" />
                  <span>Endereço da Obra</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Rua / Logradouro
                    </label>
                    <input
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Ex: Av. Brasil"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Número
                    </label>
                    <input
                      type="text"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="Ex: 1450"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Bairro
                    </label>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Ex: Jardins"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Cidade / UF
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="São Paulo - SP"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    Status da Negociação
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Em Negociação">Em Negociação (Proposta Enviada)</option>
                    <option value="Aguardando Resposta">Aguardando Resposta (3 dias)</option>
                    <option value="Ativo">Ativo / Obra Aprovada</option>
                    <option value="Inativo">Inativo / Cancelado</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                    Observações Internas
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferências do cliente, melhor horário de ligação..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs"
                >
                  Salvar Cliente
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Modal: WhatsApp Quick Messages */}
      {activeWaClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden text-slate-900">
            
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-emerald-50">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  Mensagens WhatsApp - {activeWaClient.name}
                </h3>
              </div>
              <button onClick={() => setActiveWaClient(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-xs text-slate-600 font-medium">
                Escolha a mensagem pronta que deseja enviar no WhatsApp do cliente:
              </p>

              <a
                href={generateWhatsAppMessage('envio', activeWaClient, activeWaQuote || undefined)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setActiveWaClient(null)}
                className="p-3 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl block text-left transition-all"
              >
                <div className="font-bold text-xs text-emerald-900 flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5 text-emerald-600" />
                  1. Envio de Orçamento
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Envia a proposta com o código do orçamento e valor final.
                </div>
              </a>

              <a
                href={generateWhatsAppMessage('followup_3d', activeWaClient, activeWaQuote || undefined)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setActiveWaClient(null)}
                className="p-3 bg-amber-50 hover:bg-amber-100/70 border border-amber-200 rounded-xl block text-left transition-all"
              >
                <div className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  2. Lembrete de {followUpDays} {followUpDays === 1 ? 'Dia' : 'Dias'} (Follow-up de Negociação)
                </div>
                <div className="text-[11px] text-amber-800 font-medium mt-1">
                  Pergunta amigável se o cliente teve dúvidas e se precisa de ajustes.
                </div>
              </a>

              <a
                href={generateWhatsAppMessage('agendamento', activeWaClient, activeWaQuote || undefined)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setActiveWaClient(null)}
                className="p-3 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl block text-left transition-all"
              >
                <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                  3. Confirmação e Agendamento da Obra
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Confirma os detalhes de entrega e início dos trabalhos.
                </div>
              </a>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
