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
  ChevronLeft,
  ChevronRight,
  X,
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  currentTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  userSession: UserSession;
  onLogout: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  quoteCount?: number;
  clientCount?: number;
  bookingCount?: number;
  onOpenPdfScanner: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onTabChange,
  userSession,
  onLogout,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  quoteCount = 0,
  clientCount = 0,
  bookingCount = 0,
  onOpenPdfScanner,
}) => {
  // Navigation categories mapping
  const menuGroups = [
    {
      groupTitle: 'Visão Geral',
      items: [
        {
          id: 'dashboard' as AppTab,
          label: 'Dashboard Executivo',
          shortLabel: 'Dashboard',
          icon: BarChart3,
          color: 'text-indigo-600 dark:text-indigo-400',
          activeBg: 'bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 border-indigo-600 dark:border-indigo-500',
        },
      ],
    },
    {
      groupTitle: 'Orçamentos & Campo',
      items: [
        {
          id: 'orcaments' as AppTab,
          label: 'Orçamentos e Medição',
          shortLabel: 'Medições',
          icon: Calculator,
          color: 'text-amber-600 dark:text-amber-400',
          badge: quoteCount > 0 ? quoteCount : undefined,
          badgeBg: 'bg-amber-100 dark:bg-amber-900/80 text-amber-800 dark:text-amber-300',
          activeBg: 'bg-amber-50/90 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border-amber-500 dark:border-amber-500',
        },
        {
          id: 'whatsapp_booking' as AppTab,
          label: 'Orçamento WhatsApp',
          shortLabel: 'WhatsApp',
          icon: MessageSquare,
          color: 'text-emerald-600 dark:text-emerald-400',
          badge: bookingCount > 0 ? bookingCount : undefined,
          badgeBg: 'bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-300',
          activeBg: 'bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 border-emerald-500 dark:border-emerald-500',
        },
      ],
    },
    {
      groupTitle: 'Gestão de Clientes',
      items: [
        {
          id: 'clients' as AppTab,
          label: 'Clientes Cadastrados',
          shortLabel: 'Clientes',
          icon: Users,
          color: 'text-blue-600 dark:text-blue-400',
          badge: clientCount > 0 ? clientCount : undefined,
          badgeBg: 'bg-blue-100 dark:bg-blue-900/80 text-blue-800 dark:text-blue-300',
          activeBg: 'bg-blue-50/90 dark:bg-blue-950/50 text-blue-900 dark:text-blue-200 border-blue-500 dark:border-blue-500',
        },
      ],
    },
    {
      groupTitle: 'Estratégia & CRM',
      items: [
        {
          id: 'crm' as AppTab,
          label: 'CRM e Funil de Obras',
          shortLabel: 'CRM',
          icon: Kanban,
          color: 'text-purple-600 dark:text-purple-400',
          activeBg: 'bg-purple-50/90 dark:bg-purple-950/50 text-purple-900 dark:text-purple-200 border-purple-500 dark:border-purple-500',
        },
        {
          id: 'goals' as AppTab,
          label: 'Metas e Objetivos',
          shortLabel: 'Metas',
          icon: Target,
          color: 'text-rose-600 dark:text-rose-400',
          activeBg: 'bg-rose-50/90 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200 border-rose-500 dark:border-rose-500',
        },
        {
          id: 'ai_advisor' as AppTab,
          label: 'AI Consultoria',
          shortLabel: 'IA Consultor',
          icon: Bot,
          color: 'text-indigo-600 dark:text-indigo-400',
          badge: 'IA',
          badgeBg: 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-black',
          activeBg: 'bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 border-indigo-500 dark:border-indigo-500',
        },
      ],
    },
    {
      groupTitle: 'Configurações',
      items: [
        {
          id: 'settings' as AppTab,
          label: 'Configurações e Custos',
          shortLabel: 'Custos',
          icon: Settings,
          color: 'text-slate-600 dark:text-slate-400',
          activeBg: 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-500 dark:border-slate-400',
        },
      ],
    },
  ];

  const handleSelectTab = (tab: AppTab) => {
    onTabChange(tab);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-all duration-300 ease-in-out shadow-lg md:shadow-none ${
          /* Width toggling */
          collapsed ? 'w-20' : 'w-64'
        } ${
          /* Mobile Drawer Position */
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Top Header / Branding */}
        <div>
          <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-orange-500 rounded-xl shadow-md text-slate-950 shrink-0">
                <HardHat className="w-5 h-5" />
              </div>
              {!collapsed && (
                <div className="transition-all opacity-100 truncate">
                  <h1 className="text-base font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                    Drywall Pro <span className="text-amber-500">IA</span>
                  </h1>
                  <span className="inline-block px-1.5 py-0.2 text-[9px] font-extrabold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 rounded-full uppercase">
                    Campo Pro
                  </span>
                </div>
              )}
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={onCloseMobile}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 md:hidden rounded-lg"
              title="Fechar Menu"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Desktop Collapse Toggle Button */}
            <button
              onClick={onToggleCollapse}
              className="hidden md:flex items-center justify-center p-1.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title={collapsed ? 'Expandir Sidebar (Menu)' : 'Recuar Sidebar (Recolher)'}
            >
              {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          </div>

          {/* Quick AI Action inside Sidebar (PDF Blueprint Import) */}
          <div className="p-3 border-b border-slate-100 dark:border-slate-800/80">
            <button
              onClick={onOpenPdfScanner}
              className={`w-full py-2.5 px-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-sm ${
                collapsed ? 'px-0 justify-center' : ''
              }`}
              title="Importar Planta PDF com IA"
            >
              <Sparkles className="w-4 h-4 text-emerald-100 animate-pulse shrink-0" />
              {!collapsed && <span>Importar Planta PDF</span>}
            </button>
          </div>

          {/* Navigation Links Grouped */}
          <nav className="p-2 space-y-4 overflow-y-auto max-h-[calc(100vh-250px)] no-scrollbar">
            {menuGroups.map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-1">
                {/* Group Title */}
                {!collapsed && (
                  <h2 className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                    {group.groupTitle}
                  </h2>
                )}
                {collapsed && groupIdx > 0 && (
                  <div className="my-2 border-t border-slate-100 dark:border-slate-800" />
                )}

                {/* Group Items */}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all border-l-4 ${
                        isActive
                          ? item.activeBg
                          : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      } ${collapsed ? 'justify-center px-0' : ''}`}
                      title={`${item.label} ${collapsed ? `(${group.groupTitle})` : ''}`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-current' : item.color}`} />
                      
                      {!collapsed && (
                        <div className="flex-1 text-left truncate flex items-center justify-between">
                          <span className="truncate">{item.label}</span>
                          {item.badge !== undefined && (
                            <span className={`px-2 py-0.5 text-[10px] rounded-full ml-1 ${item.badgeBg}`}>
                              {item.badge}
                            </span>
                          )}
                        </div>
                      )}

                      {collapsed && item.badge !== undefined && (
                        <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Footer / User Session Info */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          {!collapsed ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700 flex items-center justify-center font-bold text-xs text-amber-700 dark:text-amber-300 shrink-0">
                  {userSession.name.charAt(0)}
                </div>
                <div className="min-w-0 text-left">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-200 truncate">
                    {userSession.name}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {userSession.companyName}
                  </p>
                </div>
              </div>

              <button
                onClick={onLogout}
                className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0"
                title="Sair da Conta"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={onLogout}
                className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors"
                title="Sair da Conta"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
