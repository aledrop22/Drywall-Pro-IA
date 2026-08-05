import React, { useState } from 'react';
import { UserSession } from '../types';
import { HardHat, Lock, Mail, ShieldCheck, ArrowRight, Sparkles, Building2, UserCheck } from 'lucide-react';

interface LoginModalProps {
  onLogin: (session: UserSession) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('gessista.pro@obrasdrywall.com.br');
  const [password, setPassword] = useState('123456');
  const [rememberMe, setRememberMe] = useState(true);
  const [role, setRole] = useState<'Gessista' | 'Empreiteiro' | 'Orçamentista'>('Gessista');
  const [companyName, setCompanyName] = useState('Drywall & Gesso Precisão');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({
      id: 'usr_pro_' + Date.now(),
      name: email.split('@')[0].replace('.', ' ').toUpperCase() || 'Profissional de Campo',
      email: email,
      companyName: companyName || 'Gesso & Drywall Soluções',
      phone: '(11) 99887-6655',
      role: role,
    });
  };

  const handleQuickLogin = (roleType: 'Gessista' | 'Empreiteiro') => {
    if (roleType === 'Gessista') {
      onLogin({
        id: 'usr_gessista',
        name: 'Carlos Oliveira (Mestre Drywall)',
        email: 'carlos.mestre@drywallpro.com.br',
        companyName: 'Oliveira Drywall & Instalações',
        phone: '(11) 99887-1122',
        role: 'Gessista',
      });
    } else {
      onLogin({
        id: 'usr_empreiteiro',
        name: 'Roberto Andrade (Empreiteiro)',
        email: 'roberto@andradeobras.com.br',
        companyName: 'Andrade Engenharia & Obras',
        phone: '(11) 98765-4321',
        role: 'Empreiteiro',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden text-slate-900 animate-in fade-in zoom-in duration-200">
        
        {/* Top Visual Banner */}
        <div className="relative bg-gradient-to-r from-amber-500 to-amber-600 p-6 text-slate-950 overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/20 rounded-full blur-2xl pointer-events-none"></div>
          
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-white/30 rounded-xl backdrop-blur-sm border border-white/40 shadow-xs">
              <HardHat className="w-8 h-8 text-slate-950" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-extrabold text-amber-950">
                Sistema Profissional de Campo
              </span>
              <h1 className="text-2xl font-black tracking-tight text-slate-950">
                Drywall Pro IA
              </h1>
            </div>
          </div>
          <p className="text-xs text-amber-950 font-bold">
            Calculadora de Insumos, Medição em PDF & CRM de Vendas
          </p>
        </div>

        {/* Login Form Body */}
        <div className="p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Nome da Empresa / Profissional
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="Ex: Mestre do Gesso Drywall"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                E-mail de Acesso
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="seu.email@empresa.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-slate-600 font-medium hover:text-slate-900">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-50 border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                Lembrar senha neste celular
              </label>
              <span className="text-emerald-700 font-bold hover:underline cursor-pointer">
                Recuperar senha
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all transform active:scale-98"
            >
              <span>Entrar no Aplicativo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Login Option for Fast Field Access */}
          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Acesso Rápido de Demonstração
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('Gessista')}
                className="p-2.5 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 rounded-xl text-left transition-all text-xs group"
              >
                <div className="font-bold text-slate-800 group-hover:text-emerald-800 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Instalador Pro
                </div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                  Modo Medição em Obra
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('Empreiteiro')}
                className="p-2.5 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 rounded-xl text-left transition-all text-xs group"
              >
                <div className="font-bold text-slate-800 group-hover:text-emerald-800 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                  Empreiteiro
                </div>
                <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                  Modo Gestão e CRM
                </div>
              </button>
            </div>
          </div>

          <div className="text-center text-[11px] text-slate-500 font-medium flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Dados de cálculo baseados no padrão ABNT NBR 15758 (Drywall)</span>
          </div>

        </div>
      </div>
    </div>
  );
};
