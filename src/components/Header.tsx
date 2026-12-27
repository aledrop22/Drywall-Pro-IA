import React from 'react';
import { AppTab, UserSession } from '../types';
import { 
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Sun,
  Moon,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  currentTab: AppTab;
  userSession: UserSession;
  onLogout: () => void;
  onOpenPdfScanner: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenMobileSidebar: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  userSession,
  onLogout,
  onOpenPdfScanner,
  darkMode,
  onToggleDarkMode,
  onOpenMobileSidebar,
  sidebarCollapsed,
  onToggleSidebarCollapse,
}) => {
  // Get active tab title and section title
  const getTabInfo = (tab: AppTab) => {
    switch (tab) {
      case 'dashboard':
        return { group: 'Visão Geral', title: 'Dashboard Executivo' };
      case 'orcaments':
        return { group: 'Orçamentos & Campo', title: 'Orçamentos e Medição em Campo' };
      case 'whatsapp_booking':
        return { group: 'Orçamentos & Campo', title: 'Orçamento Rápido via WhatsApp' };
      case 'clients':
        return { group: 'Gestão de Clientes', title: 'Clientes Cadastrados & Histórico' };
      case 'crm':
        return { group: 'Estratégia & CRM', title: 'CRM e Funil de Obras' };
      case 'goals':
        return { group: 'Estratégia & CRM', title: 'Metas e Objetivos Financeiros' };
      case 'ai_advisor':
        return { group: 'Estratégia & CRM', title: 'AI Consultoria Estratégica' };
      case 'settings':
        return { group: 'Configurações', title: 'Configurações de Custos & Rendimento' };
      default:
        return { group: 'Plataforma', title: 'Drywall Pro IA' };
    }
  };

  const tabInfo = getTabInfo(currentTab);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3 transition-colors shadow-xs">
      <div className="flex items-center justify-between">
        
        {/* Left Side: Sidebar Toggles & Breadcrumb */}
        <div className="flex items-center gap-3">
          {/* Mobile Sidebar Trigger */}
          <button
            onClick={onOpenMobileSidebar}
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl md:hidden transition-colors"
            title="Abrir Menu de Navegação"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop Sidebar Collapse Toggle */}
          <button
            onClick={onToggleSidebarCollapse}
            className="hidden md:flex p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            title={sidebarCollapsed ? 'Expandir Menu Lateral' : 'Recuar Menu Lateral'}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            ) : (
              <PanelLeftClose className="w-5 h-5" />
            )}
          </button>

          {/* Page Title Breadcrumb */}
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="text-slate-400 dark:text-slate-500 font-semibold hidden sm:inline">
              {tabInfo.group}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 hidden sm:inline" />
            <h1 className="font-extrabold text-slate-900 dark:text-white tracking-tight truncate max-w-[220px] sm:max-w-none">
              {tabInfo.title}
            </h1>
          </div>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* PWA Install Button */}
          <PWAInstallButton />

          {/* AI PDF Import Button */}
          <button
            onClick={onOpenPdfScanner}
            className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Importar Planta em PDF para leitura de m² com IA"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">Importar Planta PDF</span>
            <span className="sm:hidden">PDF</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 border border-slate-200 dark:border-slate-700 rounded-xl transition-all text-xs font-bold shadow-xs cursor-pointer"
            title={darkMode ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Profile Badge */}
          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="w-7 h-7 rounded-full bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700 flex items-center justify-center font-bold text-xs text-amber-700 dark:text-amber-300">
              {userSession.name.charAt(0)}
            </div>
            <div className="text-xs leading-none">
              <span className="font-bold text-slate-900 dark:text-slate-200 block truncate max-w-[120px]">
                {userSession.name}
              </span>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            title="Sair da Conta"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
