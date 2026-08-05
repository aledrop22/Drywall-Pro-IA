import React, { useState, useEffect } from 'react';
import { 
  Target, 
  TrendingUp, 
  Sparkles, 
  Bot, 
  Send, 
  Edit3, 
  Check, 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  ShoppingBag, 
  Layers, 
  ArrowRight, 
  DollarSign, 
  HelpCircle, 
  RefreshCw,
  Zap,
  Award,
  ChevronUp,
  MessageSquare,
  BarChart3
} from 'lucide-react';
import { Quote, BusinessGoals, AiStrategicMessage } from '../types';

interface GoalsAndAiAdvisorModuleProps {
  quotes: Quote[];
  metrics: {
    totalAll: number;
    totalAreaAll: number;
    pending: { total: number; count: number; area: number };
    sent: { total: number; count: number; area: number };
    running: { total: number; count: number; area: number };
    completed: { total: number; count: number; area: number };
    approvalRate: number;
  };
  topRegionsStr: string;
}

const DEFAULT_GOALS: BusinessGoals = {
  monthlyRevenue: 50000,
  monthlyM2: 500,
  monthlyProjectsCount: 8,
  quarterlyRevenue: 160000,
  growthQuarterlyPercent: 15,
  semesterRevenue: 350000,
  growthSemesterPercent: 25,
  materialBudgetCap: 20000,
  alertFrequency: 'weekly',
  alertsEnabled: true,
  updatedAt: new Date().toISOString(),
};

export const GoalsAndAiAdvisorModule: React.FC<GoalsAndAiAdvisorModuleProps> = ({
  quotes,
  metrics,
  topRegionsStr,
}) => {
  // Local state for goals
  const [goals, setGoals] = useState<BusinessGoals>(() => {
    try {
      const saved = localStorage.getItem('obrasdrywall_business_goals');
      return saved ? JSON.parse(saved) : DEFAULT_GOALS;
    } catch {
      return DEFAULT_GOALS;
    }
  });

  // Modal for editing goals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [tempGoals, setTempGoals] = useState<BusinessGoals>(goals);

  // Chat State with AI Agent
  const [messages, setMessages] = useState<AiStrategicMessage[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: `👋 **Olá, Proprietário! Eu sou seu Agente Estratégico Drywall Pro.**

Estou monitorando suas metas mensais, trimestrais e semestrais em tempo real.

Como posso ajudar a acelerar seus resultados hoje? Escolha uma das perguntas rápidas abaixo ou digite sua dúvida personalizada!`,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Save goals to localStorage
  const handleSaveGoals = () => {
    setGoals(tempGoals);
    localStorage.setItem('obrasdrywall_business_goals', JSON.stringify(tempGoals));
    setIsEditModalOpen(false);
  };

  // Calculations
  const revenueCurrentMonth = metrics.running.total + metrics.completed.total;
  const areaCurrentMonth = metrics.running.area + metrics.completed.area;
  const projectsCurrentMonth = metrics.running.count + metrics.completed.count;

  // Material cost calculated from active/sent quotes
  const materialCostEstimated = quotes.reduce((acc, q) => {
    if (q.status === 'aprovado' || q.status === 'em_execucao' || q.status === 'enviado') {
      return acc + (q.totalMaterialCost || 0);
    }
    return acc;
  }, 0);

  // Progress Percentages
  const pctMonthlyRev = Math.min(100, Math.round((revenueCurrentMonth / (goals.monthlyRevenue || 1)) * 100));
  const pctMonthlyM2 = Math.min(100, Math.round((areaCurrentMonth / (goals.monthlyM2 || 1)) * 100));
  const pctProjects = Math.min(100, Math.round((projectsCurrentMonth / (goals.monthlyProjectsCount || 1)) * 100));
  const pctMaterialCap = Math.round((materialCostEstimated / (goals.materialBudgetCap || 1)) * 100);

  // 3-Month & 6-Month Projected vs Goal
  const confirmedAndSent = revenueCurrentMonth + (metrics.sent.total * 0.60);
  const projected3Months = Math.round(confirmedAndSent * 3);
  const pctQuarterly = Math.min(100, Math.round((projected3Months / (goals.quarterlyRevenue || 1)) * 100));

  const projected6Months = Math.round(confirmedAndSent * 6 * (1 + goals.growthSemesterPercent / 100));
  const pctSemester = Math.min(100, Math.round((projected6Months / (goals.semesterRevenue || 1)) * 100));

  // Diagnostic Status
  let statusBadgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
  let statusText = '🟢 DENTRO DO PARÂMETRO';
  let statusDiagnostic = 'Seu ritmo de medições e obras está alinhado para bater a meta mensal!';

  if (pctMonthlyRev < 50) {
    statusBadgeColor = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    statusText = '🔴 AÇÃO IMEDIATA NECESSÁRIA';
    statusDiagnostic = 'Volume de fechamento abaixo do esperado. É necessário focar na conversão de orçamentos enviados!';
  } else if (pctMonthlyRev < 80) {
    statusBadgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    statusText = '🟡 ATENÇÃO AO RITMO';
    statusDiagnostic = 'Ritmo moderado. Faça acompanhamento com os clientes pendentes de aprovação nesta semana.';
  }

  // Handle AI Consultation Submit
  const handleAskAi = async (promptText: string) => {
    if (!promptText.trim() || isAiThinking) return;

    const userMsg: AiStrategicMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: promptText,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputPrompt('');
    setIsAiThinking(true);

    try {
      const response = await fetch('/api/business-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          contextMetrics: {
            revenueTotal: metrics.totalAll,
            totalAreaM2: metrics.totalAreaAll,
            pendingCount: metrics.pending.count,
            pendingValue: metrics.pending.total,
            sentCount: metrics.sent.count,
            sentValue: metrics.sent.total,
            runningCount: metrics.running.count,
            runningValue: metrics.running.total,
            completedCount: metrics.completed.count,
            completedValue: metrics.completed.total,
            approvalRate: metrics.approvalRate,
            topRegions: topRegionsStr,
          },
          goals: {
            monthlyRevenue: goals.monthlyRevenue,
            monthlyM2: goals.monthlyM2,
            quarterlyRevenue: goals.quarterlyRevenue,
            growthQuarterly: goals.growthQuarterlyPercent,
            semesterRevenue: goals.semesterRevenue,
            growthSemester: goals.growthSemesterPercent,
            materialBudgetCap: goals.materialBudgetCap,
          },
        }),
      });

      const data = await response.json();

      if (data.success && data.reply) {
        const aiMsg: AiStrategicMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        throw new Error('Sem resposta válida da IA.');
      }
    } catch (err) {
      console.error('Erro na consultoria IA:', err);
      const fallbackMsg: AiStrategicMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: `### 💡 Orientação Tática Rápidas

Para alavancar seu faturamento nesta semana:
1. **Ative os orçamentos enviados:** Você tem R$ ${metrics.sent.total.toLocaleString('pt-BR')} em negociação.
2. **Ofereça Venda Casada:** Iluminação embutida em sancas (+R$ 500 por cômodo) e isolamento acústico em divisórias.
3. **Resumo da Meta:** Você está em **${pctMonthlyRev}%** do objetivo de R$ ${goals.monthlyRevenue.toLocaleString('pt-BR')}.`,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsAiThinking(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION: METAS & IA CONSULTORA */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-2xl">
              <Target className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                  Gestão de Objetivos e Parâmetros
                </span>
                <span className={`px-2.5 py-0.5 border text-[10px] font-extrabold rounded-md flex items-center gap-1 ${statusBadgeColor}`}>
                  {statusText}
                </span>
              </div>
              <h2 className="text-xl font-black text-white">
                Metas Financeiras, Metragem e Agente Consultor IA
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              setTempGoals(goals);
              setIsEditModalOpen(true);
            }}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            Configurar Metas (Mês / 3M / 6M)
          </button>
        </div>

        {/* SUMMARY AUDIT PARAMETER BAR */}
        <div className="mt-4 bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
            <p className="text-xs text-slate-300 font-medium leading-relaxed">
              <strong className="text-white">Auditoria Semanal dos Parâmetros:</strong> {statusDiagnostic}
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] text-slate-400 font-mono block">Última atualização das metas</span>
            <span className="text-xs font-bold text-slate-200">
              {new Date(goals.updatedAt).toLocaleDateString('pt-BR')}
            </span>
          </div>
        </div>
      </div>

      {/* GOALS CARDS GRID (1 Mês, 3 Meses, 6 Meses, Teto de Materiais) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* CARD 1: META MENSAL (30 DIAS) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-indigo-600" />
              Meta Mensal (30d)
            </span>
            <span className={`px-2 py-0.5 text-[10px] font-black rounded-md ${
              pctMonthlyRev >= 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-50 text-indigo-700'
            }`}>
              {pctMonthlyRev}% Atingido
            </span>
          </div>

          <div>
            <div className="text-2xl font-black text-slate-900">
              R$ {revenueCurrentMonth.toLocaleString('pt-BR')}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Alvo: <strong className="text-slate-800">R$ {goals.monthlyRevenue.toLocaleString('pt-BR')}</strong> / mês
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1 pt-1">
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div 
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  pctMonthlyRev >= 100 ? 'bg-emerald-500' : pctMonthlyRev >= 70 ? 'bg-indigo-600' : 'bg-amber-500'
                }`}
                style={{ width: `${pctMonthlyRev}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>Metragem: <strong>{areaCurrentMonth}m²</strong> / {goals.monthlyM2}m²</span>
              <span>{pctMonthlyM2}% m²</span>
            </div>
          </div>
        </div>

        {/* CARD 2: META TRIMESTRAL (3 MESES) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              Meta Trimestral (3M)
            </span>
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-md">
              +{goals.growthQuarterlyPercent}% Crescimento
            </span>
          </div>

          <div>
            <div className="text-2xl font-black text-slate-900">
              R$ {projected3Months.toLocaleString('pt-BR')}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Projeção 3M vs Alvo <strong className="text-slate-800">R$ {goals.quarterlyRevenue.toLocaleString('pt-BR')}</strong>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1 pt-1">
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div 
                className="h-2.5 bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${pctQuarterly}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>Projeção acumulada</span>
              <span>{pctQuarterly}% do Alvo 3M</span>
            </div>
          </div>
        </div>

        {/* CARD 3: META SEMESTRAL (6 MESES) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-purple-600" />
              Meta Semestral (6M)
            </span>
            <span className="px-2 py-0.5 bg-purple-50 text-purple-700 text-[10px] font-black rounded-md">
              +{goals.growthSemesterPercent}% Expansão
            </span>
          </div>

          <div>
            <div className="text-2xl font-black text-slate-900">
              R$ {projected6Months.toLocaleString('pt-BR')}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Meta 6 M: <strong className="text-slate-800">R$ {goals.semesterRevenue.toLocaleString('pt-BR')}</strong>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1 pt-1">
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div 
                className="h-2.5 bg-purple-600 rounded-full transition-all duration-500"
                style={{ width: `${pctSemester}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>Ritmo de 6 Meses</span>
              <span>{pctSemester}% Atingido</span>
            </div>
          </div>
        </div>

        {/* CARD 4: TETO DE CUSTO / COMPRA DE MATERIAIS */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <ShoppingBag className="w-3.5 h-3.5 text-amber-600" />
              Teto Compra Materiais
            </span>
            <span className={`px-2 py-0.5 text-[10px] font-black rounded-md ${
              pctMaterialCap > 100 ? 'bg-rose-100 text-rose-800' : 'bg-amber-50 text-amber-800'
            }`}>
              {pctMaterialCap}% do Teto
            </span>
          </div>

          <div>
            <div className="text-2xl font-black text-slate-900">
              R$ {materialCostEstimated.toLocaleString('pt-BR')}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              Limite Máximo: <strong className="text-slate-800">R$ {goals.materialBudgetCap.toLocaleString('pt-BR')}</strong>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1 pt-1">
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div 
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  pctMaterialCap > 100 ? 'bg-rose-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, pctMaterialCap)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>Orçamentos Ativos</span>
              <span>{pctMaterialCap > 100 ? '⚠️ Excedeu Teto' : 'Dentro do Custo'}</span>
            </div>
          </div>
        </div>

      </div>

      {/* AI STRATEGIC ADVISOR CHAT INTERFACE */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-sm">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                IA Consultora de Vendas e Estratégia Drywall
                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold rounded-md">
                  Gemini Agent
                </span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Tire dúvidas de vendas, venda casada (cross-selling), ações para bater a meta e posicionamento de mercado.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setMessages([{
                  id: 'reset-1',
                  sender: 'ai',
                  text: '👋 **Histórico reiniciado.** Como posso ajudar você a acelerar suas metas hoje?',
                  timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
                }]);
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Limpar Conversa
            </button>
          </div>
        </div>

        {/* QUICK PROMPTS BADGES */}
        <div className="flex flex-wrap gap-2">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1 self-center mr-1">
            <Zap className="w-3.5 h-3.5 text-amber-500" /> Pergunta rápida:
          </span>
          
          <button
            onClick={() => handleAskAi('Como fazer venda casada (cross-selling) para aumentar o ticket médio nos orçamentos de drywall e sancas?')}
            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold rounded-xl transition-all text-left cursor-pointer"
          >
            💡 Dicas de Venda Casada
          </button>

          <button
            onClick={() => handleAskAi('Analise meus parâmetros atuais e me dê um plano de ação para bater minha meta mensal nos próximos 7 dias!')}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold rounded-xl transition-all text-left cursor-pointer"
          >
            🚀 Plano para Bater Meta Mensal
          </button>

          <button
            onClick={() => handleAskAi('Com base no histórico das regiões top, onde devo focar meus anúncios e panfletagem nesta semana?')}
            className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold rounded-xl transition-all text-left cursor-pointer"
          >
            📍 Regiões para Focar Vendas
          </button>

          <button
            onClick={() => handleAskAi('Como posso controlar melhor a compra de produtos e insumos para não ultrapassar meu teto de materiais?')}
            className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold rounded-xl transition-all text-left cursor-pointer"
          >
            🛒 Teto de Compras e Materiais
          </button>
        </div>

        {/* MESSAGES DISPLAY WINDOW */}
        <div className="bg-slate-900 rounded-2xl p-4 min-h-[260px] max-h-[420px] overflow-y-auto space-y-4 border border-slate-800">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="p-2 bg-indigo-600 text-white rounded-xl h-8 w-8 shrink-0 flex items-center justify-center text-xs font-bold">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 ${
                  msg.sender === 'user'
                    ? 'bg-amber-500 text-slate-950 font-medium rounded-tr-none'
                    : 'bg-slate-800 text-slate-100 border border-slate-700/80 rounded-tl-none font-sans'
                }`}
              >
                <div className="whitespace-pre-line font-medium">
                  {msg.text}
                </div>
                <div
                  className={`text-[9px] font-mono ${
                    msg.sender === 'user' ? 'text-slate-800 text-right' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {msg.sender === 'user' && (
                <div className="p-2 bg-amber-500 text-slate-950 rounded-xl h-8 w-8 shrink-0 flex items-center justify-center font-bold text-xs">
                  Você
                </div>
              )}
            </div>
          ))}

          {isAiThinking && (
            <div className="flex items-center gap-3 text-slate-400 text-xs font-medium p-2">
              <div className="p-2 bg-indigo-600/30 text-indigo-400 rounded-xl animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <span className="animate-pulse">Agente Drywall Pro analisando metas e gerando orientações...</span>
            </div>
          )}
        </div>

        {/* CHAT INPUT FORM */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAskAi(inputPrompt);
          }}
          className="flex items-center gap-2 pt-1"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder="Digite sua dúvida de vendas, metas, compras de materiais ou estratégias..."
            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
          />
          <button
            type="submit"
            disabled={!inputPrompt.trim() || isAiThinking}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            Enviar
          </button>
        </form>

      </div>

      {/* EDIT GOALS MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl border border-slate-200 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-amber-500" />
                  Ajustar Metas e Parâmetros do Negócio
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Configure os objetivos financeiros, de metragem e tetos de gastos para o seu negócio.
                </p>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              
              {/* SECTION: MONTHLY TARGETS */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                  Metas Mensais (30 Dias)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Meta de Faturamento (R$/mês)
                    </label>
                    <input
                      type="number"
                      value={tempGoals.monthlyRevenue}
                      onChange={(e) => setTempGoals({ ...tempGoals, monthlyRevenue: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Meta de Metragem (m²/mês)
                    </label>
                    <input
                      type="number"
                      value={tempGoals.monthlyM2}
                      onChange={(e) => setTempGoals({ ...tempGoals, monthlyM2: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION: 3-MONTH & 6-MONTH TARGETS */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  Metas de Médio / Longo Prazo (3M e 6M)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Meta 3 Meses - Trimestral (R$)
                    </label>
                    <input
                      type="number"
                      value={tempGoals.quarterlyRevenue}
                      onChange={(e) => setTempGoals({ ...tempGoals, quarterlyRevenue: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Target Crescimento Trimestral (%)
                    </label>
                    <input
                      type="number"
                      value={tempGoals.growthQuarterlyPercent}
                      onChange={(e) => setTempGoals({ ...tempGoals, growthQuarterlyPercent: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Meta 6 Meses - Semestral (R$)
                    </label>
                    <input
                      type="number"
                      value={tempGoals.semesterRevenue}
                      onChange={(e) => setTempGoals({ ...tempGoals, semesterRevenue: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Target Crescimento Semestral (%)
                    </label>
                    <input
                      type="number"
                      value={tempGoals.growthSemesterPercent}
                      onChange={(e) => setTempGoals({ ...tempGoals, growthSemesterPercent: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION: MATERIAL COST CAP */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-amber-600" />
                  Controle de Compra de Materiais
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    Teto de Custo em Materiais / Insumos (R$)
                  </label>
                  <input
                    type="number"
                    value={tempGoals.materialBudgetCap}
                    onChange={(e) => setTempGoals({ ...tempGoals, materialBudgetCap: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Alerta emitido quando o somatório do custo de materiais das obras ativas exceder esse valor.
                  </span>
                </div>
              </div>

            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveGoals}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Salvar Metas
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
