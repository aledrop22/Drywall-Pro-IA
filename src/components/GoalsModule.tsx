import React, { useState } from 'react';
import { 
  Target, 
  TrendingUp, 
  Award, 
  ShoppingBag, 
  Edit3, 
  Check, 
  X, 
  Bell, 
  Clock, 
  Calendar, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  DollarSign, 
  Sparkles,
  Zap,
  RefreshCw,
  BellRing
} from 'lucide-react';
import { Quote, BusinessGoals } from '../types';

interface GoalsModuleProps {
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

export const GoalsModule: React.FC<GoalsModuleProps> = ({ quotes, metrics }) => {
  const [goals, setGoals] = useState<BusinessGoals>(() => {
    try {
      const saved = localStorage.getItem('obrasdrywall_business_goals');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_GOALS,
          ...parsed,
        };
      }
      return DEFAULT_GOALS;
    } catch {
      return DEFAULT_GOALS;
    }
  });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [tempGoals, setTempGoals] = useState<BusinessGoals>(goals);
  const [alertSuccessToast, setAlertSuccessToast] = useState<string | null>(null);

  const handleSaveGoals = () => {
    const updated = {
      ...tempGoals,
      updatedAt: new Date().toISOString(),
    };
    setGoals(updated);
    localStorage.setItem('obrasdrywall_business_goals', JSON.stringify(updated));
    setIsEditModalOpen(false);

    setAlertSuccessToast('Metas e preferências de alertas atualizadas com sucesso!');
    setTimeout(() => setAlertSuccessToast(null), 3500);
  };

  const handleToggleAlerts = (enabled: boolean) => {
    const updated = { ...goals, alertsEnabled: enabled, updatedAt: new Date().toISOString() };
    setGoals(updated);
    localStorage.setItem('obrasdrywall_business_goals', JSON.stringify(updated));
  };

  const handleSetAlertFrequency = (freq: 'daily' | 'three_days' | 'weekly') => {
    const updated = { ...goals, alertFrequency: freq, updatedAt: new Date().toISOString() };
    setGoals(updated);
    localStorage.setItem('obrasdrywall_business_goals', JSON.stringify(updated));

    const textMap = {
      daily: 'Alertas Diários configurados!',
      three_days: 'Alertas a cada 3 dias configurados!',
      weekly: 'Alertas Semanais configurados!',
    };
    setAlertSuccessToast(textMap[freq]);
    setTimeout(() => setAlertSuccessToast(null), 3000);
  };

  // Calculations
  const revenueCurrentMonth = metrics.running.total + metrics.completed.total;
  const areaCurrentMonth = metrics.running.area + metrics.completed.area;
  const projectsCurrentMonth = metrics.running.count + metrics.completed.count;

  // Material cost calculation
  const materialCostEstimated = quotes.reduce((acc, q) => {
    if (q.status === 'aprovado' || q.status === 'em_execucao' || q.status === 'enviado') {
      return acc + (q.totalMaterialCost || 0);
    }
    return acc;
  }, 0);

  // Progress percentages
  const pctMonthlyRev = Math.min(100, Math.round((revenueCurrentMonth / (goals.monthlyRevenue || 1)) * 100));
  const pctMonthlyM2 = Math.min(100, Math.round((areaCurrentMonth / (goals.monthlyM2 || 1)) * 100));
  const pctProjects = Math.min(100, Math.round((projectsCurrentMonth / (goals.monthlyProjectsCount || 1)) * 100));
  const pctMaterialCap = Math.round((materialCostEstimated / (goals.materialBudgetCap || 1)) * 100);

  // Projections
  const confirmedAndSent = revenueCurrentMonth + (metrics.sent.total * 0.60);
  const projected3Months = Math.round(confirmedAndSent * 3);
  const pctQuarterly = Math.min(100, Math.round((projected3Months / (goals.quarterlyRevenue || 1)) * 100));

  const projected6Months = Math.round(confirmedAndSent * 6 * (1 + goals.growthSemesterPercent / 100));
  const pctSemester = Math.min(100, Math.round((projected6Months / (goals.semesterRevenue || 1)) * 100));

  // Health Status
  let statusBadgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
  let statusText = '🟢 NO RITMO DA META';
  let statusDiagnostic = 'Sua empresa está dentro dos parâmetros ideais de fechamento e faturamento!';

  if (pctMonthlyRev < 50) {
    statusBadgeColor = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    statusText = '🔴 ALERTA DE RITMO BAIXO';
    statusDiagnostic = 'Faturamento atual abaixo de 50% da meta. Foque no acompanhamento dos orçamentos enviados!';
  } else if (pctMonthlyRev < 80) {
    statusBadgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    statusText = '🟡 ATENÇÃO AO OBJETIVO';
    statusDiagnostic = 'Ritmo moderado. Necessário acelerar o fechamento de propostas pendentes para atingir 100%.';
  }

  const getAlertFrequencyLabel = (freq: string) => {
    if (freq === 'daily') return 'Todo dia (Diário)';
    if (freq === 'three_days') return 'A cada 3 Dias';
    return 'Semanal (Toda Segunda-feira)';
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Toast Notification */}
      {alertSuccessToast && (
        <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-xl flex items-center justify-between transition-all animate-bounce">
          <div className="flex items-center gap-3 text-xs font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
            <span>{alertSuccessToast}</span>
          </div>
          <button onClick={() => setAlertSuccessToast(null)} className="text-emerald-200 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* HEADER CARD */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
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
                Metas Financeiras, Metragem e Sistema de Alertas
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
            Ajustar Metas e Teto
          </button>
        </div>

        {/* AUDIT SUMMARY BAR */}
        <div className="mt-4 bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
            <p className="text-xs text-slate-300 font-medium leading-relaxed">
              <strong className="text-white">Auditoria dos Parâmetros:</strong> {statusDiagnostic}
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] text-slate-400 font-mono block">Última atualização</span>
            <span className="text-xs font-bold text-slate-200">
              {new Date(goals.updatedAt).toLocaleDateString('pt-BR')}
            </span>
          </div>
        </div>
      </div>

      {/* ALERT CONFIGURATION SECTION */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 text-amber-800 border border-amber-300 rounded-2xl shadow-xs">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                Frequência de Alertas de Desempenho
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${
                  goals.alertsEnabled 
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300' 
                    : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}>
                  {goals.alertsEnabled ? 'ALERTAS ATIVOS' : 'ALERTAS PAUSADOS'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Receba relatórios periódicos automáticos sobre o ritmo atual das suas obras e o atingimento das metas configuradas.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleToggleAlerts(!goals.alertsEnabled)}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all border flex items-center gap-2 cursor-pointer ${
                goals.alertsEnabled
                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              {goals.alertsEnabled ? 'Pausar Alertas' : 'Ativar Alertas'}
            </button>
          </div>
        </div>

        {/* FREQUENCY BUTTONS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <button
            onClick={() => handleSetAlertFrequency('daily')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              goals.alertFrequency === 'daily' && goals.alertsEnabled
                ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-500/20 shadow-xs'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-600" />
                Alerta Diário
              </span>
              {goals.alertFrequency === 'daily' && goals.alertsEnabled && (
                <Check className="w-4 h-4 text-amber-600 font-black" />
              )}
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Relatório todos os dias útil ao final do expediente sobre orçamentos e faturamento.
            </p>
          </button>

          <button
            onClick={() => handleSetAlertFrequency('three_days')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              goals.alertFrequency === 'three_days' && goals.alertsEnabled
                ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-500/20 shadow-xs'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-600" />
                A cada 3 Dias
              </span>
              {goals.alertFrequency === 'three_days' && goals.alertsEnabled && (
                <Check className="w-4 h-4 text-amber-600 font-black" />
              )}
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Balanço periódico a cada 3 dias para checar a conversão dos orçamentos enviados.
            </p>
          </button>

          <button
            onClick={() => handleSetAlertFrequency('weekly')}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              goals.alertFrequency === 'weekly' && goals.alertsEnabled
                ? 'bg-amber-50/80 border-amber-500 ring-2 ring-amber-500/20 shadow-xs'
                : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-600" />
                Alerta Semanal
              </span>
              {goals.alertFrequency === 'weekly' && goals.alertsEnabled && (
                <Check className="w-4 h-4 text-amber-600 font-black" />
              )}
            </div>
            <p className="text-[11px] text-slate-500 font-medium">
              Resumo completo semanal toda segunda-feira de manhã antes do início das obras.
            </p>
          </button>
        </div>

      </div>

      {/* GOALS CARDS GRID */}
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

              {/* SECTION: MATERIAL COST CAP & ALERTS */}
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
                Salvar Configurações
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
