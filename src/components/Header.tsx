import React from 'react';
import { AppTab, UserSession } from '../types';
import { 
  BarChart3,
  Calculator, 
  Users, 
  Kanban, 
  Settings, 
  HardHat, 
  LogOut, 
  Sparkles,
  MessageSquare,
  Target,
  Bot,
  Sun,
  Moon
} from 'lucide-react';

interface HeaderProps {
  currentTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  userSession: UserSession;
  onLogout: () => void;
  onOpenPdfScanner: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onTabChange,
  userSession,
  onLogout,
  onOpenPdfScanner,
  darkMode,
  onToggleDarkMode,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs text-slate-800 dark:text-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Top Brand Bar */}
        <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-xl shadow-md text-slate-950">
              <HardHat className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                  Drywall Pro IA
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 rounded-full uppercase">
                  Campo Pro
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate max-w-[200px] sm:max-w-none">
                {userSession.companyName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* AI PDF Import Shortcut */}
            <button
              onClick={onOpenPdfScanner}
              className="px-3.5 py-1.5 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
              title="Importar Planta em PDF para leitor automático de m²"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-pulse" />
              <span className="hidden md:inline">Importar Planta PDF</span>
              <span className="md:hidden">Planta PDF</span>
            </button>

            {/* Light/Dark Theme Toggle Button */}
            <button
              onClick={onToggleDarkMode}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 border border-slate-200 dark:border-slate-700 rounded-xl transition-all flex items-center gap-1.5 text-xs font-bold shadow-xs cursor-pointer"
              title={darkMode ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
            >
              {darkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
                  <span className="hidden sm:inline">Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  <span className="hidden sm:inline">Escuro</span>
                </>
              )}
            </button>

            {/* Profile & Logout */}
            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-slate-700">
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 flex items-center justify-center font-bold text-xs text-amber-600 dark:text-amber-400">
                {userSession.name.charAt(0)}
              </div>
              <div className="text-xs leading-tight">
                <div className="font-bold text-slate-900 dark:text-slate-200">{userSession.name}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{userSession.role}</div>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Sair da Conta"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex items-center gap-1 sm:gap-2 pt-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => onTabChange('dashboard')}
            className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${
              currentTab === 'dashboard'
                ? 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-500 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Dashboard Executivo</span>
          </button>

          <button
            onClick={() => onTabChange('whatsapp_booking')}
            className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${
              currentTab === 'whatsapp_booking'
                ? 'bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-300 border-emerald-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Orçamento WhatsApp</span>
          </button>

          <button
            onClick={() => onTabChange('orcaments')}
            className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${
              currentTab === 'orcaments'
                ? 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-500 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <Calculator className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Orçamentos e Medição</span>
          </button>

          <button
            onClick={() => onTabChange('clients')}
            className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${
              currentTab === 'clients'
                ? 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-500 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Clientes Cadastrados</span>
          </button>

          <button
            onClick={() => onTabChange('crm')}
            className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${
              currentTab === 'crm'
                ? 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-500 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <Kanban className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>CRM e Obras</span>
          </button>

          <button
            onClick={() => onTabChange('goals')}
            className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${
              currentTab === 'goals'
                ? 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-500 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <Target className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Metas e Objetivos</span>
          </button>

          <button
            onClick={() => onTabChange('ai_advisor')}
            className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${
              currentTab === 'ai_advisor'
                ? 'bg-indigo-50/90 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-300 border-indigo-600 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <Bot className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>AI Consultoria</span>
          </button>

          <button
            onClick={() => onTabChange('settings')}
            className={`px-3.5 sm:px-4 py-2.5 rounded-t-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all whitespace-nowrap border-b-2 ${
              currentTab === 'settings'
                ? 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-500 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <Settings className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>Configurações e Custos</span>
          </button>
        </nav>

      </div>
    </header>
  );
};
