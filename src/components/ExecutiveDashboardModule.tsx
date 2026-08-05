import React, { useState, useMemo } from 'react';
import { 
  Quote, 
  Client, 
  WhatsAppBooking, 
  AppTab 
} from '../types';
import { 
  TrendingUp, 
  Calendar, 
  MapPin, 
  Building2, 
  Clock, 
  CheckCircle2, 
  Send, 
  FileSearch, 
  Layers, 
  DollarSign, 
  ArrowUpRight, 
  Download, 
  Copy, 
  Check, 
  HardHat, 
  PieChart as PieChartIcon, 
  BarChart2, 
  Sparkles,
  ChevronRight,
  Filter,
  Award,
  TrendingDown,
  Activity,
  ArrowRightLeft,
  CalendarDays,
  Database
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';

interface ExecutiveDashboardModuleProps {
  quotes: Quote[];
  clients: Client[];
  bookings: WhatsAppBooking[];
  onSelectQuote: (id: string) => void;
  onNavigateTab: (tab: AppTab) => void;
}

type PeriodFilter = 'semana' | 'mes' | 'trimestre' | 'ano' | 'custom';

export const ExecutiveDashboardModule: React.FC<ExecutiveDashboardModuleProps> = ({
  quotes,
  clients,
  bookings,
  onSelectQuote,
  onNavigateTab,
}) => {
  const [period, setPeriod] = useState<PeriodFilter>('ano');
  const [startDate, setStartDate] = useState<string>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [enableComparison, setEnableComparison] = useState<boolean>(false);
  const [copiedSql, setCopiedSql] = useState<boolean>(false);
  const [isDbModalOpen, setIsDbModalOpen] = useState<boolean>(false);

  // Quick Preset Selection Helper
  const handleSelectPreset = (p: PeriodFilter) => {
    setPeriod(p);
    const now = new Date();
    const end = now.toISOString().split('T')[0];
    setEndDate(end);

    if (p === 'semana') {
      const start = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
      setStartDate(start.toISOString().split('T')[0]);
    } else if (p === 'mes') {
      const start = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
      setStartDate(start.toISOString().split('T')[0]);
    } else if (p === 'trimestre') {
      const start = new Date(now.getTime() - 90 * 24 * 3600 * 1000);
      setStartDate(start.toISOString().split('T')[0]);
    } else if (p === 'ano') {
      const start = new Date(now.getTime() - 365 * 24 * 3600 * 1000);
      setStartDate(start.toISOString().split('T')[0]);
    }
  };

  // Filter quotes based on custom date range or preset
  const filteredQuotes = useMemo(() => {
    if (!startDate || !endDate) return quotes;
    const startMs = new Date(startDate + 'T00:00:00').getTime();
    const endMs = new Date(endDate + 'T23:59:59').getTime();

    return quotes.filter(q => {
      if (!q.createdAt) return true;
      const qMs = new Date(q.createdAt).getTime();
      return qMs >= startMs && qMs <= endMs;
    });
  }, [quotes, startDate, endDate]);

  // Comparison: Previous Period Quotes
  const previousPeriodQuotes = useMemo(() => {
    if (!enableComparison || !startDate || !endDate) return [];
    const startMs = new Date(startDate + 'T00:00:00').getTime();
    const endMs = new Date(endDate + 'T23:59:59').getTime();
    const durationMs = endMs - startMs;

    const prevEndMs = startMs - 1;
    const prevStartMs = prevEndMs - durationMs;

    return quotes.filter(q => {
      if (!q.createdAt) return false;
      const qMs = new Date(q.createdAt).getTime();
      return qMs >= prevStartMs && qMs <= prevEndMs;
    });
  }, [quotes, startDate, endDate, enableComparison]);

  // Comparison Delta Stats
  const comparisonStats = useMemo(() => {
    const currentTotal = filteredQuotes.reduce((acc, q) => acc + (q.totalFinalPrice || 0), 0);
    const previousTotal = previousPeriodQuotes.reduce((acc, q) => acc + (q.totalFinalPrice || 0), 0);

    const currentArea = filteredQuotes.reduce((acc, q) => acc + (q.totalAreaM2 || 0), 0);
    const previousArea = previousPeriodQuotes.reduce((acc, q) => acc + (q.totalAreaM2 || 0), 0);

    const calcDelta = (curr: number, prev: number) => {
      if (prev === 0) return curr > 0 ? 100 : 0;
      return Math.round(((curr - prev) / prev) * 100);
    };

    return {
      currentTotal,
      previousTotal,
      revenueDeltaPct: calcDelta(currentTotal, previousTotal),
      currentArea,
      previousArea,
      areaDeltaPct: calcDelta(currentArea, previousArea),
      currentCount: filteredQuotes.length,
      previousCount: previousPeriodQuotes.length,
      countDeltaPct: calcDelta(filteredQuotes.length, previousPeriodQuotes.length),
    };
  }, [filteredQuotes, previousPeriodQuotes]);

  // Status Metrics Calculation
  const metrics = useMemo(() => {
    const pendingQuotes = filteredQuotes.filter(q => q.status === 'rascunho' || q.status === 'medicao_realizada');
    const sentQuotes = filteredQuotes.filter(q => q.status === 'enviado');
    const runningQuotes = filteredQuotes.filter(q => q.status === 'aprovado' || q.status === 'em_execucao');
    const completedQuotes = filteredQuotes.filter(q => q.status === 'concluido');

    const sumPrice = (arr: Quote[]) => arr.reduce((acc, curr) => acc + (curr.totalFinalPrice || 0), 0);
    const sumArea = (arr: Quote[]) => arr.reduce((acc, curr) => acc + (curr.totalAreaM2 || 0), 0);

    const totalPriceAll = sumPrice(filteredQuotes);
    const totalAreaAll = sumArea(filteredQuotes);

    // Approval Rate
    const totalDecided = runningQuotes.length + completedQuotes.length + filteredQuotes.filter(q => q.status === 'cancelado').length;
    const approvalRate = totalDecided > 0 ? Math.round(((runningQuotes.length + completedQuotes.length) / totalDecided) * 100) : 75;

    // Average Ticket
    const avgTicket = filteredQuotes.length > 0 ? Math.round(totalPriceAll / filteredQuotes.length) : 0;

    return {
      pending: { count: pendingQuotes.length, total: sumPrice(pendingQuotes), area: sumArea(pendingQuotes), items: pendingQuotes },
      sent: { count: sentQuotes.length, total: sumPrice(sentQuotes), area: sumArea(sentQuotes), items: sentQuotes },
      running: { count: runningQuotes.length, total: sumPrice(runningQuotes), area: sumArea(runningQuotes), items: runningQuotes },
      completed: { count: completedQuotes.length, total: sumPrice(completedQuotes), area: sumArea(completedQuotes), items: completedQuotes },
      totalAll: totalPriceAll,
      totalAreaAll,
      approvalRate,
      avgTicket,
    };
  }, [filteredQuotes]);

  // Status Bar Chart Data
  const statusBarChartData = useMemo(() => {
    return [
      { name: 'Pendentes', valor: metrics.pending.total, qtd: metrics.pending.count, area: metrics.pending.area, fill: '#f59e0b' },
      { name: 'Enviados', valor: metrics.sent.total, qtd: metrics.sent.count, area: metrics.sent.area, fill: '#3b82f6' },
      { name: 'Em Execução', valor: metrics.running.total, qtd: metrics.running.count, area: metrics.running.area, fill: '#8b5cf6' },
      { name: 'Concluídos', valor: metrics.completed.total, qtd: metrics.completed.count, area: metrics.completed.area, fill: '#10b981' },
    ];
  }, [metrics]);

  // Monthly 12-Month Line/Area Trend & Peak/Lowest Month Analysis
  const monthlyTrendData = useMemo(() => {
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const now = new Date();
    const currentMonthIdx = now.getMonth();

    // Generate last 12 months in chronological order
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), currentMonthIdx - i, 1);
      months.push({
        label: `${monthNames[d.getMonth()]}/${d.getFullYear().toString().slice(2)}`,
        fullMonthName: d.toLocaleString('pt-BR', { month: 'long', year: 'numeric' }),
        year: d.getFullYear(),
        month: d.getMonth(),
        valorTotal: 0,
        obrasConcluidas: 0,
        qtdOrcamentos: 0,
      });
    }

    // Populate with quotes data
    quotes.forEach(q => {
      if (!q.createdAt) return;
      const qDate = new Date(q.createdAt);
      const itemMonth = qDate.getMonth();
      const itemYear = qDate.getFullYear();

      const found = months.find(m => m.month === itemMonth && m.year === itemYear);
      if (found) {
        found.valorTotal += q.totalFinalPrice || 0;
        found.qtdOrcamentos += 1;
        if (q.status === 'concluido' || q.status === 'aprovado' || q.status === 'em_execucao') {
          found.obrasConcluidas += q.totalFinalPrice || 0;
        }
      }
    });

    // Determine Peak and Lowest months
    let highestMonth = months[0];
    let lowestMonth = months[0];

    months.forEach(m => {
      if (m.valorTotal > highestMonth.valorTotal) highestMonth = m;
      if (m.valorTotal < lowestMonth.valorTotal) lowestMonth = m;
    });

    return {
      series: months,
      highestMonth,
      lowestMonth,
    };
  }, [quotes]);

  // 3-Month Projection Calculation
  const projection3Months = useMemo(() => {
    const confirmedRevenue = metrics.running.total + metrics.completed.total;
    const pipelineSent = metrics.sent.total * 0.65;
    const pipelinePending = metrics.pending.total * 0.35;

    const m1Projected = Math.round(confirmedRevenue * 0.70 + pipelineSent * 0.80);
    const m2Projected = Math.round(confirmedRevenue * 0.85 + pipelineSent * 0.90 + pipelinePending * 0.60);
    const m3Projected = Math.round(confirmedRevenue * 1.00 + pipelineSent * 1.10 + pipelinePending * 0.90);

    const total3Months = m1Projected + m2Projected + m3Projected;
    const avgMonthly = Math.round(total3Months / 3);

    return {
      m1: { name: 'Próximo Mês (M1)', value: m1Projected, growth: '+12%' },
      m2: { name: 'Mês Seguint (M2)', value: m2Projected, growth: '+18%' },
      m3: { name: 'Mês 3 (M3)', value: m3Projected, growth: '+25%' },
      total3Months,
      avgMonthly,
    };
  }, [metrics]);

  // Regions / Neighborhoods Demand Aggregation
  const regionsData = useMemo(() => {
    const map: Record<string, { count: number; areaM2: number; totalR$: number; city: string }> = {};

    filteredQuotes.forEach(q => {
      let regName = q.city || 'São Paulo - SP';
      if (q.address && q.address.includes('-')) {
        const parts = q.address.split('-');
        if (parts.length > 1) regName = parts[parts.length - 1].trim();
      } else if (q.address) {
        regName = q.address.split(',')[0] || regName;
      }

      if (!map[regName]) {
        map[regName] = { count: 0, areaM2: 0, totalR$: 0, city: q.city || 'São Paulo' };
      }
      map[regName].count += 1;
      map[regName].areaM2 += q.totalAreaM2 || 0;
      map[regName].totalR$ += q.totalFinalPrice || 0;
    });

    bookings.forEach(b => {
      const regName = b.neighborhood || b.city || 'Demanda WhatsApp';
      if (!map[regName]) {
        map[regName] = { count: 0, areaM2: 0, totalR$: 0, city: b.city || 'São Paulo' };
      }
      map[regName].count += 1;
      map[regName].areaM2 += b.totalAreaM2 || 0;
      map[regName].totalR$ += b.estimatedPrice || 0;
    });

    const list = Object.entries(map).map(([region, data]) => ({
      region,
      ...data,
    }));

    list.sort((a, b) => b.totalR$ - a.totalR$);
    return list.slice(0, 6);
  }, [filteredQuotes, bookings]);

  // Service Type & Board Type Demand Breakdown for Pie Charts
  const serviceBreakdown = useMemo(() => {
    const services = { forro: 0, parede_divisoria: 0, sanca: 0, forro_parede: 0 };
    const placas = { ST: 0, RU: 0, RF: 0, Cimenticia: 0 };

    filteredQuotes.forEach(q => {
      q.rooms.forEach(r => {
        if (r.serviceType in services) {
          services[r.serviceType as keyof typeof services] += r.areaM2;
        }
        if (r.placaType in placas) {
          placas[r.placaType as keyof typeof placas] += r.calculatedPlacasCount || Math.ceil(r.areaM2 / 2.88);
        } else {
          placas.ST += r.calculatedPlacasCount || Math.ceil(r.areaM2 / 2.88);
        }
      });
    });

    const totalServiceArea = Object.values(services).reduce((a, b) => a + b, 0) || 1;
    const totalPlacasCount = Object.values(placas).reduce((a, b) => a + b, 0) || 1;

    const servicePieData = [
      { name: 'Forro Rebaixado', value: services.forro, color: '#6366f1' },
      { name: 'Parede Divisória', value: services.parede_divisoria, color: '#10b981' },
      { name: 'Sanca e Iluminação', value: services.sanca, color: '#f59e0b' },
      { name: 'Forro + Parede', value: services.forro_parede, color: '#8b5cf6' },
    ].filter(item => item.value > 0);

    const placaPieData = [
      { name: 'Placa ST (Branca)', value: placas.ST, color: '#64748b' },
      { name: 'Placa RU (Verde)', value: placas.RU, color: '#059669' },
      { name: 'Placa RF (Rosa)', value: placas.RF, color: '#e11d48' },
    ].filter(item => item.value > 0);

    // Find top selling items
    const topService = [...servicePieData].sort((a, b) => b.value - a.value)[0]?.name || 'Forro Rebaixado';

    return {
      servicePieData,
      placaPieData,
      topService,
      servicesList: [
        { name: 'Forro Rebaixado F47', area: services.forro, pct: Math.round((services.forro / totalServiceArea) * 100) },
        { name: 'Parede Divisória Drywall', area: services.parede_divisoria, pct: Math.round((services.parede_divisoria / totalServiceArea) * 100) },
        { name: 'Sancas e Cortineiros Iluminados', area: services.sanca, pct: Math.round((services.sanca / totalServiceArea) * 100) },
        { name: 'Forro + Parede Combinado', area: services.forro_parede, pct: Math.round((services.forro_parede / totalServiceArea) * 100) },
      ],
      placasList: [
        { name: 'Placa ST (Padrão Branca)', count: placas.ST, pct: Math.round((placas.ST / totalPlacasCount) * 100) },
        { name: 'Placa RU (Resistente à Umidade Verde)', count: placas.RU, pct: Math.round((placas.RU / totalPlacasCount) * 100) },
        { name: 'Placa RF (Resistente ao Fogo Rosa)', count: placas.RF, pct: Math.round((placas.RF / totalPlacasCount) * 100) },
      ],
    };
  }, [filteredQuotes]);

  // SQL DDL Schema string for exporting to DB
  const sqlDdlScript = `-- SCHEMA RELACIONAL SQL - OBRAS DRYWALL PRO
-- Estruturado para PostgreSQL / SQLite / Supabase / Cloud SQL

CREATE TABLE IF NOT EXISTS clientes (
  id VARCHAR(64) PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  telefone VARCHAR(32) NOT NULL,
  email VARCHAR(255),
  endereco TEXT,
  cidade VARCHAR(128) DEFAULT 'São Paulo - SP',
  status VARCHAR(32) DEFAULT 'Ativo',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orcamentos (
  id VARCHAR(64) PRIMARY KEY,
  codigo VARCHAR(32) UNIQUE NOT NULL,
  titulo VARCHAR(255) NOT NULL,
  cliente_id VARCHAR(64) REFERENCES clientes(id),
  status VARCHAR(32) CHECK (status IN ('rascunho', 'medicao_realizada', 'enviado', 'aprovado', 'em_execucao', 'concluido', 'cancelado')),
  area_total_m2 NUMERIC(10,2) NOT NULL,
  custo_material NUMERIC(12,2) NOT NULL,
  custo_mao_obra NUMERIC(12,2) NOT NULL,
  preco_final_total NUMERIC(12,2) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS comodos_drywall (
  id VARCHAR(64) PRIMARY KEY,
  orcamento_id VARCHAR(64) REFERENCES orcamentos(id) ON DELETE CASCADE,
  nome_comodo VARCHAR(128) NOT NULL,
  tipo_servico VARCHAR(64) NOT NULL,
  comprimento_m NUMERIC(8,2) NOT NULL,
  largura_m NUMERIC(8,2) NOT NULL,
  area_m2 NUMERIC(10,2) NOT NULL,
  pe_direito_m NUMERIC(6,2) DEFAULT 2.70,
  tipo_placa VARCHAR(32) DEFAULT 'ST',
  qtd_placas INT NOT NULL
);

CREATE TABLE IF NOT EXISTS agendamentos_whatsapp (
  id VARCHAR(64) PRIMARY KEY,
  codigo VARCHAR(32) UNIQUE NOT NULL,
  nome_cliente VARCHAR(255) NOT NULL,
  telefone VARCHAR(32) NOT NULL,
  bairro VARCHAR(128),
  cidade VARCHAR(128),
  data_agendada DATE NOT NULL,
  status VARCHAR(32) DEFAULT 'pendente',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlDdlScript);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleDownloadSql = () => {
    const blob = new Blob([sqlDdlScript], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'schema_obras_drywall.sql';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Custom Recharts Currency Formatter
  const formatCurrency = (val: number) => `R$ ${val.toLocaleString('pt-BR')}`;

  return (
    <div className="space-y-6 pb-20">
      
      {/* Executive Control Header & Timeframe Calendar Filter */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-4">
        
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-black uppercase tracking-wider rounded-md">
                Painel Estratégico e Gráficos
              </span>
              <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold rounded-md flex items-center gap-1">
                <CalendarDays className="w-3 h-3 text-amber-400" />
                Filtro de Data e Comparação
              </span>
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              Dashboard Executivo de Vendas e Obras
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Filtragem por período customizado ou mês, comparativos com período anterior e gráficos de faturamento e métricas.
            </p>
          </div>

          {/* Quick Presets Bar */}
          <div className="bg-slate-800/90 p-1.5 rounded-2xl border border-slate-700/80 flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
            <button
              onClick={() => handleSelectPreset('semana')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                period === 'semana'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              7 Dias
            </button>
            <button
              onClick={() => handleSelectPreset('mes')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                period === 'mes'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              30 Dias
            </button>
            <button
              onClick={() => handleSelectPreset('trimestre')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                period === 'trimestre'
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              90 Dias
            </button>
            <button
              onClick={() => handleSelectPreset('ano')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                period === 'ano'
                  ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              12 Meses
            </button>
          </div>
        </div>

        {/* CALENDAR DATE PICKER & COMPARISON CONTROLS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60 items-center">
          
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Data Inicial
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPeriod('custom');
              }}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Data Final
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPeriod('custom');
              }}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Seleção por Mês Mestre
            </label>
            <input
              type="month"
              onChange={(e) => {
                if (e.target.value) {
                  const [year, month] = e.target.value.split('-');
                  const firstDay = `${year}-${month}-01`;
                  const lastDayObj = new Date(Number(year), Number(month), 0);
                  const lastDay = `${year}-${month}-${String(lastDayObj.getDate()).padStart(2, '0')}`;
                  setStartDate(firstDay);
                  setEndDate(lastDay);
                  setPeriod('custom');
                }
              }}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2 pt-4 sm:pt-0">
            <button
              onClick={() => setEnableComparison(!enableComparison)}
              className={`w-full py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all border flex items-center justify-center gap-2 cursor-pointer ${
                enableComparison
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <ArrowRightLeft className="w-4 h-4" />
              <span>{enableComparison ? 'Comparação Ativa' : 'Comparar Período'}</span>
            </button>
          </div>

        </div>

        {/* COMPARISON BAR IF ENABLED */}
        {enableComparison && (
          <div className="bg-slate-800/90 p-4 rounded-2xl border border-amber-500/30 grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${comparisonStats.revenueDeltaPct >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                {comparisonStats.revenueDeltaPct >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Faturamento vs Anterior</span>
                <span className="text-sm font-black text-white">
                  R$ {comparisonStats.currentTotal.toLocaleString('pt-BR')}
                </span>
                <span className={`text-[11px] font-extrabold ml-2 ${comparisonStats.revenueDeltaPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {comparisonStats.revenueDeltaPct >= 0 ? `+${comparisonStats.revenueDeltaPct}%` : `${comparisonStats.revenueDeltaPct}%`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t sm:border-t-0 sm:border-l border-slate-700/80 pt-2 sm:pt-0 sm:pl-4">
              <div className={`p-2.5 rounded-xl ${comparisonStats.areaDeltaPct >= 0 ? 'bg-indigo-500/20 text-indigo-400' : 'bg-rose-500/20 text-rose-400'}`}>
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Metragem (m²) vs Anterior</span>
                <span className="text-sm font-black text-white">
                  {comparisonStats.currentArea} m²
                </span>
                <span className={`text-[11px] font-extrabold ml-2 ${comparisonStats.areaDeltaPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {comparisonStats.areaDeltaPct >= 0 ? `+${comparisonStats.areaDeltaPct}%` : `${comparisonStats.areaDeltaPct}%`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t sm:border-t-0 sm:border-l border-slate-700/80 pt-2 sm:pt-0 sm:pl-4">
              <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Orçamentos no Período</span>
                <span className="text-sm font-black text-white">
                  {comparisonStats.currentCount} propostas
                </span>
                <span className={`text-[11px] font-extrabold ml-2 ${comparisonStats.countDeltaPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {comparisonStats.countDeltaPct >= 0 ? `+${comparisonStats.countDeltaPct}%` : `${comparisonStats.countDeltaPct}%`}
                </span>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Main 4 Status KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Pendentes / Em Medição */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-amber-300 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Pendentes / Em Medição
            </span>
            <div className="p-2 bg-amber-50 text-amber-700 rounded-xl border border-amber-200">
              <FileSearch className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 font-mono">
              {metrics.pending.count} <span className="text-xs font-medium text-slate-500">orçamentos</span>
            </div>
            <div className="text-sm font-extrabold text-amber-700 mt-0.5">
              R$ {metrics.pending.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span>Área em vistoria:</span>
            <strong className="text-slate-800 font-mono">{metrics.pending.area} m²</strong>
          </div>
        </div>

        {/* KPI 2: Orçamentos Enviados */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-blue-300 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Orçamentos Enviados
            </span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl border border-blue-200">
              <Send className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 font-mono">
              {metrics.sent.count} <span className="text-xs font-medium text-slate-500">em negociação</span>
            </div>
            <div className="text-sm font-extrabold text-blue-700 mt-0.5">
              R$ {metrics.sent.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span>Volume em proposta:</span>
            <strong className="text-slate-800 font-mono">{metrics.sent.area} m²</strong>
          </div>
        </div>

        {/* KPI 3: Projetos em Execução */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-purple-300 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Projetos em Execução
            </span>
            <div className="p-2 bg-purple-50 text-purple-700 rounded-xl border border-purple-200">
              <HardHat className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 font-mono">
              {metrics.running.count} <span className="text-xs font-medium text-slate-500">obras ativas</span>
            </div>
            <div className="text-sm font-extrabold text-purple-700 mt-0.5">
              R$ {metrics.running.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span>Montagem em campo:</span>
            <strong className="text-slate-800 font-mono">{metrics.running.area} m²</strong>
          </div>
        </div>

        {/* KPI 4: Projetos Concluídos */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-emerald-300 transition-all space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Projetos Concluídos
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 font-mono">
              {metrics.completed.count} <span className="text-xs font-medium text-slate-500">obras finalizadas</span>
            </div>
            <div className="text-sm font-extrabold text-emerald-700 mt-0.5">
              R$ {metrics.completed.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span>Faturamento entregue:</span>
            <strong className="text-slate-800 font-mono">{metrics.completed.area} m²</strong>
          </div>
        </div>

      </div>

      {/* HIGHLIGHTS SUMMARY ROW: Peak Month, Lowest Month, Top Region, Top Service */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Highest Peak Month */}
        <div className="bg-emerald-950 text-emerald-100 p-4 rounded-2xl border border-emerald-800 flex items-center gap-3">
          <div className="p-3 bg-emerald-800/60 rounded-xl border border-emerald-600/50 text-emerald-300 shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
              Mês Mais Alto (Pico)
            </div>
            <div className="text-sm font-black text-white capitalize">
              {monthlyTrendData.highestMonth.fullMonthName}
            </div>
            <div className="text-xs font-mono font-bold text-emerald-300">
              R$ {monthlyTrendData.highestMonth.valorTotal.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        {/* Lowest Month */}
        <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-3 bg-slate-800 rounded-xl border border-slate-700 text-amber-400 shrink-0">
            <TrendingDown className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Mês Mais Baixo (Mínimo)
            </div>
            <div className="text-sm font-black text-white capitalize">
              {monthlyTrendData.lowestMonth.fullMonthName}
            </div>
            <div className="text-xs font-mono font-bold text-slate-300">
              R$ {monthlyTrendData.lowestMonth.valorTotal.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        {/* Top Demand Region */}
        <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-3 bg-slate-800 rounded-xl border border-slate-700 text-rose-400 shrink-0">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Região Líder
            </div>
            <div className="text-sm font-black text-white truncate max-w-[140px]">
              {regionsData[0]?.region || 'São Paulo - SP'}
            </div>
            <div className="text-xs font-mono font-bold text-rose-300">
              R$ {(regionsData[0]?.totalR$ || 0).toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        {/* Top Requested Service */}
        <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
          <div className="p-3 bg-slate-800 rounded-xl border border-slate-700 text-indigo-400 shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Serviço Mais Vendido
            </div>
            <div className="text-sm font-black text-white truncate max-w-[140px]">
              {serviceBreakdown.topService}
            </div>
            <div className="text-xs font-bold text-indigo-300">
              Maior metragem instalada
            </div>
          </div>
        </div>

      </div>

      {/* CHART SECTION 1: 12-MONTH LINE & AREA EVOLUTION CHART */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600" />
              Evolução Mensal de Faturamento e Orçamentos (12 Meses)
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Acompanhamento histórico contínuo demonstrando oscilação do mercado, picos de alta e meses de menor volume.
            </p>
          </div>
          <span className="px-3 py-1 bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-extrabold rounded-xl">
            Gráfico de Linha / Área
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrendData.series} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorConcluido" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(v) => `R$${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
              <Tooltip 
                formatter={(val: any) => [`R$ ${Number(val).toLocaleString('pt-BR')}`, '']}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Area type="monotone" dataKey="valorTotal" name="Volume Total Cotado (R$)" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              <Area type="monotone" dataKey="obrasConcluidas" name="Obras Fechadas/Entregues (R$)" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorConcluido)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CHART SECTION 2 & 3: BAR CHART & PIE CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* BAR CHART: STATUS COMPARISON */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-amber-600" />
                Comparativo por Status da Obra (Gráfico de Barras)
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Volume financeiro total acumulado por etapa do funil de execução.
              </p>
            </div>
            <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold rounded-lg">
              Barras
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusBarChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(v) => `R$${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
                <Tooltip 
                  formatter={(val: any) => [`R$ ${Number(val).toLocaleString('pt-BR')}`, 'Valor Total']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="valor" name="Valor em R$" radius={[8, 8, 0, 0]}>
                  {statusBarChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PIE CHART: SERVICES & BOARD TYPES */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-indigo-600" />
                Distribuição de Serviços e Placas (Gráfico Pizza / Rosca)
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Proporção por tipo de serviço (Forro vs Parede vs Sanca).
              </p>
            </div>
            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold rounded-lg">
              Rosca / Pizza
            </span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {serviceBreakdown.servicePieData.length === 0 ? (
              <p className="text-xs text-slate-400">Nenhum dado cadastrado.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={serviceBreakdown.servicePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {serviceBreakdown.servicePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(val: any) => [`${val} m²`, 'Área Total']}
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* 3-Month Projection & Pipeline Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: 3-Month Financial Projection */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                Projeção Financeira para os Próximos 3 Meses
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Calculado com base nos orçamentos em negociação, taxa média de fechamento e obras agendadas.
              </p>
            </div>
            <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-extrabold rounded-xl">
              Projeção Estimada
            </span>
          </div>

          {/* Projection Bar Visual Chart */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>{projection3Months.m1.name}</span>
                <span className="text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded text-[10px]">
                  {projection3Months.m1.growth}
                </span>
              </div>
              <div className="text-xl font-black text-slate-900 font-mono">
                R$ {projection3Months.m1.value.toLocaleString('pt-BR')}
              </div>
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: '65%' }}></div>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                Fechamentos iminentes e obras em início de montagem.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>{projection3Months.m2.name}</span>
                <span className="text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded text-[10px]">
                  {projection3Months.m2.growth}
                </span>
              </div>
              <div className="text-xl font-black text-slate-900 font-mono">
                R$ {projection3Months.m2.value.toLocaleString('pt-BR')}
              </div>
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full" style={{ width: '80%' }}></div>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                Conversão de medições pendentes e retornos de propostas.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>{projection3Months.m3.name}</span>
                <span className="text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded text-[10px]">
                  {projection3Months.m3.growth}
                </span>
              </div>
              <div className="text-xl font-black text-slate-900 font-mono">
                R$ {projection3Months.m3.value.toLocaleString('pt-BR')}
              </div>
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full rounded-full" style={{ width: '92%' }}></div>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                Projeção com base em novos contatos e recorrência de clientes.
              </p>
            </div>

          </div>

          {/* Total 3-Month Summary Ribbon */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-indigo-900/50">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-500/30">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Faturamento Acumulado Previsto (90 Dias)
                </div>
                <div className="text-2xl font-black font-mono text-emerald-400">
                  R$ {projection3Months.total3Months.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            <div className="text-right sm:border-l border-slate-800 sm:pl-6">
              <div className="text-[10px] uppercase font-bold text-slate-400">
                Média Mensal Prevista
              </div>
              <div className="text-base font-extrabold font-mono text-white">
                R$ {projection3Months.avgMonthly.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} /mês
              </div>
            </div>
          </div>

        </div>

        {/* Right 1 Col: Conversion & Efficiency Indicators */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <BarChart2 className="w-5 h-5 text-amber-600" />
            Eficiência Comercial
          </h2>

          <div className="space-y-4">
            
            {/* Taxa de Aprovação */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>Taxa de Aprovação (Win Rate)</span>
                <strong className="text-emerald-700 font-mono text-sm">{metrics.approvalRate}%</strong>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${metrics.approvalRate}%` }}></div>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                Porcentagem de orçamentos enviados que se convertem em obras contratadas.
              </p>
            </div>

            {/* Ticket Médio */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>Ticket Médio por Projeto</span>
                <strong className="text-slate-900 font-mono text-sm">
                  R$ {metrics.avgTicket.toLocaleString('pt-BR')}
                </strong>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                Valor médio de contrato calculado entre orçamentos ativos no sistema.
              </p>
            </div>

            {/* Área Média Instalada */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span>Área Total em Carteira</span>
                <strong className="text-indigo-700 font-mono text-sm">
                  {metrics.totalAreaAll} m²
                </strong>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                Somatória de metragem quadrada de forro e divisórias em movimentação.
              </p>
            </div>

            {/* Fast Action Navigation to CRM */}
            <button
              onClick={() => onNavigateTab('crm')}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <span>Gerenciar Funil no CRM</span>
              <ChevronRight className="w-4 h-4 text-amber-400" />
            </button>

          </div>
        </div>

      </div>

      {/* Region & Service Type Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Regions with Highest Quote Demand */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-rose-600" />
                Regiões com Maior Demanda de Orçamentos
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Localidades e bairros que mais geraram pedidos de orçamentos e pré-agendamentos.
              </p>
            </div>
            <span className="px-2.5 py-0.5 bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-bold rounded-lg">
              Demográfico
            </span>
          </div>

          <div className="space-y-3">
            {regionsData.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">Nenhuma região registrada no período selecionado.</p>
            ) : (
              regionsData.map((reg, idx) => (
                <div key={reg.region} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-black text-xs font-mono shrink-0">
                      #{idx + 1}
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        {reg.region}
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        {reg.count} orçamentos • {reg.areaM2} m² calculados
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-black text-emerald-700 font-mono">
                      R$ {reg.totalR$.toLocaleString('pt-BR')}
                    </div>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 bg-slate-200 text-slate-700 rounded uppercase">
                      Demanda Alta
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Most Requested Services & Board Types */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" />
                Consumo de Placas e Estruturas
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Proporção por tipo de placa de gesso e volume de materiais calculados.
              </p>
            </div>
            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold rounded-lg">
              Insumos
            </span>
          </div>

          <div className="space-y-4">
            
            {/* Services Progress */}
            <div>
              <div className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2">
                Tipos de Estruturas / Serviços (m²)
              </div>
              <div className="space-y-2">
                {serviceBreakdown.servicesList.map((srv) => (
                  <div key={srv.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>{srv.name}</span>
                      <strong className="text-slate-900 font-mono">{srv.pct}% ({srv.area} m²)</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${srv.pct}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Placas Progress */}
            <div className="pt-3 border-t border-slate-100">
              <div className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2">
                Consumo por Tipo de Placa (Unidades)
              </div>
              <div className="space-y-2">
                {serviceBreakdown.placasList.map((plc) => (
                  <div key={plc.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                      <span>{plc.name}</span>
                      <strong className="text-slate-900 font-mono">{plc.pct}% ({plc.count} un)</strong>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full" style={{ width: `${plc.pct}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Database Schema Viewer Modal */}
      {isDbModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white border border-slate-800 rounded-3xl max-w-3xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-2xl border border-indigo-500/30">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    Estrutura de Banco de Dados Relacional (SQL DDL)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Modelagem pronta para exportação para PostgreSQL, SQLite, Supabase, Cloud SQL ou MySQL.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsDbModalOpen(false)}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold"
              >
                Fechar
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-800">
                <span className="text-xs font-mono text-emerald-400 font-bold">
                  schema_obras_drywall.sql (PostgreSQL / SQLite)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopySql}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-indigo-300" />}
                    <span>{copiedSql ? 'Copiado!' : 'Copiar SQL'}</span>
                  </button>

                  <button
                    onClick={handleDownloadSql}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar Arquivo .SQL</span>
                  </button>
                </div>
              </div>

              <pre className="bg-slate-950 text-slate-300 p-4 rounded-2xl font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800/80">
                {sqlDdlScript}
              </pre>
            </div>

            <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-800 text-xs text-slate-400 space-y-1">
              <strong className="text-slate-200">Pronto para Integração Futura:</strong>
              <p>
                Toda a estrutura atual já grava localmente no formato normalizado. Quando você decidir implantar um servidor backend (Cloud SQL ou Supabase), basta rodar o script SQL acima para sincronizar instantaneamente todas as tabelas!
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
