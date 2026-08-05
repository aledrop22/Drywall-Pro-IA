import React, { useState } from 'react';
import { MaterialPriceSetting, UsageRatioSetting, PricingProfile } from '../types';
import { 
  Settings, 
  DollarSign, 
  Layers, 
  Sliders, 
  Save, 
  RotateCcw, 
  CheckCircle2, 
  Hammer, 
  Package, 
  Percent,
  Plus,
  Trash2,
  Building2,
  Users,
  HardHat,
  MessageSquare,
  Clock,
  HelpCircle
} from 'lucide-react';

interface SettingsModuleProps {
  priceList: MaterialPriceSetting[];
  usageRatios: UsageRatioSetting;
  pricingProfiles: PricingProfile[];
  onUpdatePrices: (newList: MaterialPriceSetting[]) => void;
  onUpdateRatios: (newRatios: UsageRatioSetting) => void;
  onUpdateProfiles: (newProfiles: PricingProfile[]) => void;
  onResetDefaults: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  priceList,
  usageRatios,
  pricingProfiles,
  onUpdatePrices,
  onUpdateRatios,
  onUpdateProfiles,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<'equipe' | 'perfis' | 'materiais'>('equipe');
  const [prices, setPrices] = useState<MaterialPriceSetting[]>(priceList);
  const [ratios, setRatios] = useState<UsageRatioSetting>(usageRatios);
  const [profiles, setProfiles] = useState<PricingProfile[]>(pricingProfiles);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handlePriceChange = (id: string, newPrice: number) => {
    const updated = prices.map((p) => (p.id === id ? { ...p, unitPrice: newPrice } : p));
    setPrices(updated);
  };

  const handleRatioChange = (field: keyof UsageRatioSetting, val: number) => {
    setRatios({ ...ratios, [field]: val });
  };

  const handleProfileChange = (id: string, field: keyof PricingProfile, val: any) => {
    const updated = profiles.map((p) => (p.id === id ? { ...p, [field]: val } : p));
    setProfiles(updated);
  };

  const handleAddProfile = () => {
    const newProf: PricingProfile = {
      id: 'prof_' + Date.now(),
      name: 'Nova Tabela de Região',
      description: 'Descrição da tabela de preços regional',
      laborMultiplier: 1.10,
      targetMarginPercent: 35,
      dailyWorkerRate: 160.00,
      dailyTechRate: 250.00,
      materialWastePercent: 10,
    };
    setProfiles([...profiles, newProf]);
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) {
      alert('Você precisa manter ao menos uma Tabela de Preços Regional cadastrada.');
      return;
    }
    setProfiles(profiles.filter((p) => p.id !== id));
  };

  const handleSaveAll = () => {
    onUpdatePrices(prices);
    onUpdateRatios(ratios);
    onUpdateProfiles(profiles);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-600" />
            <span>Ajustes de Orçamento, Equipe e Propostas</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Configure diárias de técnicos e auxiliares, tabelas de preço regional e rendimentos de material
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onResetDefaults}
            className="py-2.5 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restaurar Padrões</span>
          </button>

          <button
            onClick={handleSaveAll}
            className="py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Configurações</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Configurações atualizadas com sucesso! Os orçamentos calcularão com os novos parâmetros.</span>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('equipe')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'equipe'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <HardHat className="w-4 h-4" />
          <span>Equipe e Diárias (Técnico e Auxiliar)</span>
        </button>

        <button
          onClick={() => setActiveTab('perfis')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'perfis'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Tabelas de Preço por Região</span>
        </button>

        <button
          onClick={() => setActiveTab('materiais')}
          className={`py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'materiais'
              ? 'bg-amber-500 text-slate-950 shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Materiais e Taxas ABNT</span>
        </button>
      </div>

      {/* TAB 1: Equipe da Obra & Diárias */}
      {activeTab === 'equipe' && (
        <div className="space-y-6">
          
          {/* Explanation Box */}
          <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl text-xs space-y-2 text-amber-900">
            <div className="font-bold text-sm flex items-center gap-2 text-amber-950">
              <HelpCircle className="w-4 h-4 text-amber-600" />
              <span>Regra da Equipe de Trabalho (1 ou 2 Profissionais)</span>
            </div>
            <p className="leading-relaxed font-medium">
              O sistema se adapta ao tamanho da equipe na obra:
            </p>
            <ul className="list-disc list-inside space-y-1 pl-1">
              <li><strong>Com 1 profissional:</strong> O valor da diária é aplicado sobre 1 profissional (escolha se será 1 Técnico Instalador ou 1 Auxiliar).</li>
              <li><strong>Com 2 profissionais:</strong> Como cada obra tem dinâmicas diferentes, o sistema permite selecionar a composição exata (por exemplo: <strong>1 Técnico + 1 Auxiliar Terceirizado</strong> ou <strong>2 Técnicos</strong>). O valor final da diária é a soma exata da equipe.</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <Users className="w-5 h-5 text-amber-600" />
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Ajuste de Diárias de Mão de Obra
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Valores pagos por dia de trabalho na instalação do drywall
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">
                  Diária do Técnico Instalador (Mestre de Drywall)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">R$</span>
                  <input
                    type="number"
                    value={profiles[0]?.dailyTechRate || 250}
                    onChange={(e) => handleProfileChange(profiles[0].id, 'dailyTechRate', parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <span className="text-[11px] text-slate-500 block">
                  Responsável pela marcação, prumo, estrutura e acabamento.
                </span>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="block text-xs font-bold text-slate-700 uppercase">
                  Diária do Auxiliar / Diarista Terceirizado
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-400">R$</span>
                  <input
                    type="number"
                    value={profiles[0]?.dailyWorkerRate || 160}
                    onChange={(e) => handleProfileChange(profiles[0].id, 'dailyWorkerRate', parseFloat(e.target.value) || 0)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl font-mono text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <span className="text-[11px] text-slate-500 block">
                  Apoio no transporte de placas, corte, aplicação de massa e limpeza.
                </span>
              </div>

            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <Hammer className="w-5 h-5 text-amber-600" />
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Preço Base por Metro Quadrado (R$ / m²)
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Custo base cobrado por m² de mão de obra direta
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Forro Rebaixado Drywall (R$/m²)
                </label>
                <input
                  type="number"
                  value={ratios.laborCostForroM2}
                  onChange={(e) => handleRatioChange('laborCostForroM2', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono text-amber-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Parede Divisória Dupla Face (R$/m²)
                </label>
                <input
                  type="number"
                  value={ratios.laborCostParedeM2}
                  onChange={(e) => handleRatioChange('laborCostParedeM2', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono text-amber-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Sancas e Decorativos (R$/m²)
                </label>
                <input
                  type="number"
                  value={ratios.laborCostSancaM2}
                  onChange={(e) => handleRatioChange('laborCostSancaM2', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono text-amber-900"
                />
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: Tabelas de Preço por Região */}
      {activeTab === 'perfis' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-amber-600" />
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Tabelas de Preços por Região / Padrão da Obra
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Crie perfis específicos (Bairros Populares, Cidade Centro, Alto Padrão)
                </p>
              </div>
            </div>

            <button
              onClick={handleAddProfile}
              className="py-1.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
            >
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Nova Tabela Regional</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {profiles.map((prof) => (
              <div
                key={prof.id}
                className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 relative group"
              >
                <div className="flex items-start justify-between gap-2">
                  <input
                    type="text"
                    value={prof.name}
                    onChange={(e) => handleProfileChange(prof.id, 'name', e.target.value)}
                    className="font-bold text-sm text-slate-900 bg-white border border-slate-200 px-2 py-1 rounded w-full focus:outline-none focus:border-amber-500"
                  />
                  <button
                    onClick={() => handleDeleteProfile(prof.id)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                    title="Excluir Tabela Regional"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={prof.description}
                  onChange={(e) => handleProfileChange(prof.id, 'description', e.target.value)}
                  className="w-full text-xs text-slate-600 bg-white border border-slate-200 p-2 rounded focus:outline-none focus:border-amber-500"
                  placeholder="Descrição da região ou público..."
                />

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">
                      Mult. Mão de Obra
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={prof.laborMultiplier}
                      onChange={(e) => handleProfileChange(prof.id, 'laborMultiplier', parseFloat(e.target.value) || 1)}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">
                      Margem Lucro (%)
                    </label>
                    <input
                      type="number"
                      value={prof.targetMarginPercent}
                      onChange={(e) => handleProfileChange(prof.id, 'targetMarginPercent', parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded font-mono font-bold text-emerald-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">
                      Diária Técnico (R$)
                    </label>
                    <input
                      type="number"
                      value={prof.dailyTechRate || 250}
                      onChange={(e) => handleProfileChange(prof.id, 'dailyTechRate', parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded font-mono font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">
                      Diária Auxiliar (R$)
                    </label>
                    <input
                      type="number"
                      value={prof.dailyWorkerRate}
                      onChange={(e) => handleProfileChange(prof.id, 'dailyWorkerRate', parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1 bg-white border border-slate-200 rounded font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Tabela de Materiais */}
      {activeTab === 'materiais' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-600" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Preços Unitários de Materiais e Insumos
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Valores de compra dos distribuidores de gesso/drywall
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase">
                    <th className="py-2.5 px-3">Código</th>
                    <th className="py-2.5 px-3">Descrição do Material</th>
                    <th className="py-2.5 px-3">Categoria</th>
                    <th className="py-2.5 px-3 text-center">Unidade</th>
                    <th className="py-2.5 px-3 text-right">Preço Un. (R$)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {prices.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-[11px] text-amber-800 font-bold">
                        {item.code}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {item.name}
                      </td>
                      <td className="py-2.5 px-3 text-[10px] uppercase font-semibold text-slate-500">
                        {item.category}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-500">
                        {item.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <span className="text-slate-400 font-medium">R$</span>
                          <input
                            type="number"
                            step="0.10"
                            value={item.unitPrice}
                            onChange={(e) => handlePriceChange(item.id, parseFloat(e.target.value) || 0)}
                            className="w-24 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-right font-mono font-bold text-amber-900 focus:outline-none focus:border-amber-500"
                          />
                        </div>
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
};
