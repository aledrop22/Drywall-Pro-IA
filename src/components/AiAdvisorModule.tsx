import React, { useState } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Zap, 
  RefreshCw, 
  MessageSquare, 
  TrendingUp, 
  Target, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { Quote, BusinessGoals, AiStrategicMessage } from '../types';

interface AiAdvisorModuleProps {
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
  alertFrequency: 'three_days',
  alertsEnabled: true,
  updatedAt: new Date().toISOString(),
};

export const AiAdvisorModule: React.FC<AiAdvisorModuleProps> = ({
  quotes,
  metrics,
  topRegionsStr,
}) => {
  const [goals] = useState<BusinessGoals>(() => {
    try {
      const saved = localStorage.getItem('obrasdrywall_business_goals');
      return saved ? JSON.parse(saved) : DEFAULT_GOALS;
    } catch {
      return DEFAULT_GOALS;
    }
  });

  const [messages, setMessages] = useState<AiStrategicMessage[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: `👋 **Olá, Mestre e Empreendedor Drywall! Eu sou sua AI Consultora de Vendas e Estratégia.**

Estou conectada ao seu sistema em tempo real monitorando seus orçamentos, obras e metas financeiras.

Como posso ajudar você a acelerar suas vendas e aumentar a margem de lucro hoje? Clique em um dos atalhos táticos abaixo ou digite sua dúvida!`,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);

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
        throw new Error('Sem resposta válida.');
      }
    } catch (err) {
      console.error('Erro na consultoria AI:', err);
      const fallbackMsg: AiStrategicMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: `### 💡 Orientação Tática de Vendas Drywall

1. **Ações para fechar os ${metrics.sent.count} orçamentos enviados:**
   - Envie uma mensagem no WhatsApp perguntando se ficaram com alguma dúvida sobre o modelo de placa (ST x RU para áreas úmidas) ou prazo de entrega.
   - Ofereça uma cortesia de iluminação ou fita de LED embutida para fechar o contrato hoje.

2. **Aumento do Ticket Médio (Venda Casada):**
   - Adicione opções de isolamento acústico (Lã de Rocha/Vidro) nas divisórias.
   - Sugira tratamento de cortineiro e sancas ilhas em salas.

3. **Status da Meta:**
   - Faturamento atual em execução/concluído: R$ ${(metrics.running.total + metrics.completed.total).toLocaleString('pt-BR')}. Alvo: R$ ${goals.monthlyRevenue.toLocaleString('pt-BR')}.`,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsAiThinking(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* HEADER CARD */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-md">
              <Bot className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
                  Consultoria Estratégica Inteligente
                </span>
                <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-extrabold rounded-md flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-300" />
                  Gemini Agent
                </span>
              </div>
              <h2 className="text-xl font-black text-white">
                AI Consultora de Vendas e Estratégia Drywall
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              setMessages([{
                id: 'reset-1',
                sender: 'ai',
                text: '👋 **Histórico reiniciado.** Como posso ajudar você a acelerar suas vendas hoje?',
                timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
              }]);
            }}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl border border-slate-700 transition-all shadow-md flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Limpar Conversa
          </button>
        </div>

        <p className="text-xs text-slate-300 mt-3 leading-relaxed">
          Sua consultora virtual analisa seus orçamentos enviados (R$ {metrics.sent.total.toLocaleString('pt-BR')}), obras ativas, regiões top e parâmetros de meta para fornecer orientações de negociação, scripts de WhatsApp e estratégias de venda casada.
        </p>
      </div>

      {/* QUICK PROMPTS BADGES */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2">
        <div className="text-xs font-bold text-slate-500 flex items-center gap-1">
          <Zap className="w-4 h-4 text-amber-500" /> Sugestões de Perguntas Rápidas:
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleAskAi('Como fazer venda casada (cross-selling) de iluminação, sancas e manta acústica nos meus orçamentos de drywall?')}
            className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold rounded-xl transition-all text-left cursor-pointer"
          >
            💡 Estratégias de Venda Casada
          </button>

          <button
            onClick={() => handleAskAi('Analise o ritmo das minhas obras e me dê um script de WhatsApp para converter os orçamentos que estão pendentes de resposta!')}
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold rounded-xl transition-all text-left cursor-pointer"
          >
            💬 Script WhatsApp para Fechamento
          </button>

          <button
            onClick={() => handleAskAi('Qual o plano de ação ideal para eu atingir 100% da minha meta mensal de R$ ' + goals.monthlyRevenue.toLocaleString('pt-BR') + ' nesta semana?')}
            className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold rounded-xl transition-all text-left cursor-pointer"
          >
            🚀 Plano para Bater a Meta
          </button>

          <button
            onClick={() => handleAskAi('Como devo orçar e argumentar a vantagem da Placa RU (Verde resistente à umidade) para banheiros e cozinhas?')}
            className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold rounded-xl transition-all text-left cursor-pointer"
          >
            🛠️ Argumentação de Placas RU e RF
          </button>
        </div>
      </div>

      {/* CHAT DISPLAY WINDOW */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        
        <div className="bg-slate-900 rounded-2xl p-5 min-h-[350px] max-h-[500px] overflow-y-auto space-y-4 border border-slate-800">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="p-2 bg-indigo-600 text-white rounded-xl h-9 w-9 shrink-0 flex items-center justify-center text-xs font-bold shadow-md">
                  <Bot className="w-5 h-5" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 ${
                  msg.sender === 'user'
                    ? 'bg-amber-500 text-slate-950 font-semibold rounded-tr-none shadow-sm'
                    : 'bg-slate-800 text-slate-100 border border-slate-700/80 rounded-tl-none font-sans'
                }`}
              >
                <div className="whitespace-pre-line font-medium text-xs sm:text-sm">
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
                <div className="p-2 bg-amber-500 text-slate-950 rounded-xl h-9 w-9 shrink-0 flex items-center justify-center font-black text-xs shadow-md">
                  Você
                </div>
              )}
            </div>
          ))}

          {isAiThinking && (
            <div className="flex items-center gap-3 text-slate-400 text-xs font-medium p-3">
              <div className="p-2 bg-indigo-600/30 text-indigo-400 rounded-xl animate-pulse">
                <Bot className="w-5 h-5" />
              </div>
              <span className="animate-pulse">Agente Estratégico Drywall analisando dados e formulando conselho...</span>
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
            placeholder="Digite sua dúvida de vendas, precificação, negociação com cliente ou metas..."
            className="flex-1 px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
          />
          <button
            type="submit"
            disabled={!inputPrompt.trim() || isAiThinking}
            className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-xs rounded-2xl transition-all shadow-md flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
            Enviar
          </button>
        </form>

      </div>

    </div>
  );
};
