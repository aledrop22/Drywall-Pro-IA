import React from 'react';
import { Quote, QuoteStatus } from '../types';
import { 
  Kanban, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  HardHat, 
  Send, 
  CheckCheck, 
  ArrowRight, 
  MessageSquare, 
  Calendar, 
  Building,
  TrendingUp,
  ChevronRight
} from 'lucide-react';

interface CrmModuleProps {
  quotes: Quote[];
  onUpdateQuoteStatus: (quoteId: string, newStatus: QuoteStatus) => void;
  onSelectQuote: (quoteId: string) => void;
}

const STAGES: { id: QuoteStatus; label: string; color: string; badgeColor: string }[] = [
  { id: 'rascunho', label: '1. Medição / Rascunho', color: 'border-slate-300', badgeColor: 'bg-slate-100 text-slate-700 border border-slate-300' },
  { id: 'medicao_realizada', label: '2. Medição Concluída', color: 'border-amber-400', badgeColor: 'bg-amber-100 text-amber-800 border border-amber-300' },
  { id: 'enviado', label: '3. Orçamento Enviado', color: 'border-blue-400', badgeColor: 'bg-blue-100 text-blue-800 border border-blue-300' },
  { id: 'aprovado', label: '4. Aprovado / Contrato', color: 'border-emerald-500', badgeColor: 'bg-emerald-100 text-emerald-800 border border-emerald-300' },
  { id: 'em_execucao', label: '5. Obra em Execução', color: 'border-orange-500', badgeColor: 'bg-orange-100 text-orange-800 border border-orange-300' },
  { id: 'concluido', label: '6. Obra Concluída', color: 'border-purple-500', badgeColor: 'bg-purple-100 text-purple-800 border border-purple-300' },
];

export const CrmModule: React.FC<CrmModuleProps> = ({
  quotes,
  onUpdateQuoteStatus,
  onSelectQuote,
}) => {
  const totalPipelineValue = quotes.reduce((acc, q) => acc + q.totalFinalPrice, 0);
  const approvedQuotes = quotes.filter((q) => q.status === 'aprovado' || q.status === 'em_execucao' || q.status === 'concluido');
  const approvedValue = approvedQuotes.reduce((acc, q) => acc + q.totalFinalPrice, 0);
  const totalAreaInExecution = quotes
    .filter((q) => q.status === 'em_execucao' || q.status === 'aprovado')
    .reduce((acc, q) => acc + q.totalAreaM2, 0);

  const formatWhatsAppLink = (phone: string, clientName: string, quoteCode: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const message = `Olá ${clientName}, tudo bem? Sou da equipe ObrasDrywall referente ao orçamento *${quoteCode}*. Como podemos prosseguir com o agendamento da sua obra?`;
    return `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top CRM Performance Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            Total em Negociação (Pipeline)
          </div>
          <div className="text-xl font-black text-amber-700 mt-1">
            R$ {totalPipelineValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] text-slate-500 font-medium mt-0.5">{quotes.length} orçamentos ativos</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            Faturamento Aprovado / Fechado
          </div>
          <div className="text-xl font-black text-emerald-700 mt-1">
            R$ {approvedValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[10px] text-emerald-700 font-bold mt-0.5">
            {approvedQuotes.length} obras contratadas
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            Área em Execução (Drywall)
          </div>
          <div className="text-xl font-black text-slate-900 mt-1 flex items-baseline gap-1">
            <span>{totalAreaInExecution.toFixed(1)}</span>
            <span className="text-xs text-amber-600 font-bold">m²</span>
          </div>
          <div className="text-[10px] text-slate-500 font-medium mt-0.5">Metragem em montagem</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
            Taxa de Conversão
          </div>
          <div className="text-xl font-black text-blue-700 mt-1">
            {quotes.length > 0 ? Math.round((approvedQuotes.length / quotes.length) * 100) : 0}%
          </div>
          <div className="text-[10px] text-slate-500 font-medium mt-0.5">Aprovação comercial</div>
        </div>

      </div>

      {/* Kanban Pipeline Columns */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-[1200px]">
          {STAGES.map((stage) => {
            const stageQuotes = quotes.filter((q) => q.status === stage.id);
            const stageTotalVal = stageQuotes.reduce((acc, q) => acc + q.totalFinalPrice, 0);

            return (
              <div
                key={stage.id}
                className={`flex-1 bg-slate-100/90 border-t-4 ${stage.color} border-x border-b border-slate-200 rounded-2xl p-3 flex flex-col justify-between min-h-[500px] shadow-xs`}
              >
                <div>
                  
                  {/* Column Header */}
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
                    <div>
                      <h3 className="font-bold text-xs text-slate-900">
                        {stage.label}
                      </h3>
                      <div className="text-[10px] font-mono font-bold text-amber-700">
                        R$ {stageTotalVal.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${stage.badgeColor}`}>
                      {stageQuotes.length}
                    </span>
                  </div>

                  {/* Cards inside Column */}
                  <div className="space-y-3">
                    {stageQuotes.map((quote) => (
                      <div
                        key={quote.id}
                        className="p-3 bg-white border border-slate-200 hover:border-amber-400 rounded-xl space-y-2 shadow-xs transition-all cursor-pointer group"
                        onClick={() => onSelectQuote(quote.id)}
                      >
                        <div className="flex items-start justify-between">
                          <span className="px-1.5 py-0.5 bg-slate-50 text-amber-800 font-mono text-[10px] font-bold border border-slate-200 rounded">
                            {quote.code}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {quote.updatedAt}
                          </span>
                        </div>

                        <div>
                          <div className="font-bold text-xs text-slate-900 group-hover:text-amber-700 transition-colors line-clamp-1">
                            {quote.title}
                          </div>
                          <div className="text-[11px] text-slate-600 flex items-center gap-1 mt-0.5 font-medium">
                            <Building className="w-3 h-3 text-slate-400" />
                            <span className="truncate">{quote.clientName}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                          <span className="text-[10px] text-slate-500 font-bold">
                            {quote.totalAreaM2} m² ({quote.rooms.length} cômodos)
                          </span>
                          <span className="font-bold text-amber-700 font-mono">
                            R$ {quote.totalFinalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                        </div>

                        {/* WhatsApp Shortcut & Stage Transfer Controls */}
                        <div className="pt-2 flex items-center justify-between gap-1 border-t border-slate-100">
                          <a
                            href={formatWhatsAppLink(quote.clientPhone, quote.clientName, quote.code)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors"
                            title="Contato direto no WhatsApp"
                          >
                            <MessageSquare className="w-3 h-3 text-emerald-600" />
                            <span>Whats</span>
                          </a>

                          {/* Move Stage Selector */}
                          <select
                            value={quote.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => onUpdateQuoteStatus(quote.id, e.target.value as QuoteStatus)}
                            className="py-1 px-1.5 bg-slate-50 border border-slate-200 rounded text-[10px] font-bold text-slate-700 focus:outline-none focus:border-amber-500"
                          >
                            {STAGES.map((s) => (
                              <option key={s.id} value={s.id}>
                                Move: {s.label}
                              </option>
                            ))}
                          </select>
                        </div>

                      </div>
                    ))}

                    {stageQuotes.length === 0 && (
                      <div className="p-4 border border-dashed border-slate-300 rounded-xl text-center text-[11px] text-slate-400 font-medium">
                        Nenhuma obra nesta etapa
                      </div>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
