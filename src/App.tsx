import React, { useState, useEffect, useMemo } from 'react';
import { 
  AppTab, 
  UserSession, 
  Quote, 
  Client, 
  MaterialPriceSetting, 
  UsageRatioSetting, 
  PricingProfile,
  QuoteStatus,
  Room,
  WhatsAppBooking
} from './types';
import { 
  INITIAL_CLIENTS, 
  INITIAL_QUOTES, 
  DEFAULT_MATERIAL_PRICES, 
  DEFAULT_USAGE_RATIOS,
  DEFAULT_PRICING_PROFILES,
  INITIAL_WHATSAPP_BOOKINGS
} from './data/defaultData';
import { 
  saveQuoteToFirestore, 
  deleteQuoteFromFirestore, 
  subscribeQuotes, 
  saveClientToFirestore, 
  deleteClientFromFirestore, 
  subscribeClients, 
  saveBookingToFirestore, 
  deleteBookingFromFirestore, 
  subscribeBookings, 
  savePriceListToFirestore, 
  subscribePriceList, 
  saveUsageRatiosToFirestore, 
  subscribeUsageRatios, 
  savePricingProfilesToFirestore, 
  subscribePricingProfiles, 
  seedInitialFirestoreData 
} from './lib/firebaseService';
import { LoginModal } from './components/LoginModal';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { QuoteModule } from './components/QuoteModule';
import { PdfBlueprintScanner } from './components/PdfBlueprintScanner';
import { ClientsModule } from './components/ClientsModule';
import { CrmModule } from './components/CrmModule';
import { WhatsAppBookingModule } from './components/WhatsAppBookingModule';
import { SettingsModule } from './components/SettingsModule';
import { PrintableQuote } from './components/PrintableQuote';
import { ExecutiveDashboardModule } from './components/ExecutiveDashboardModule';
import { OfflineIndicator } from './components/OfflineIndicator';
import { GoalsModule } from './components/GoalsModule';
import { AiAdvisorModule } from './components/AiAdvisorModule';

export default function App() {
  // User Session State
  const [userSession, setUserSession] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem('obrasdrywall_user');
    return saved ? JSON.parse(saved) : {
      id: 'usr_gessista_default',
      name: 'Carlos Oliveira (Mestre Drywall)',
      email: 'carlos.mestre@drywallpro.com.br',
      companyName: 'Oliveira Drywall e Instalações',
      phone: '(11) 99887-1122',
      role: 'Gessista',
    };
  });

  // Navigation Tab State
  const [currentTab, setCurrentTab] = useState<AppTab>('dashboard');

  // Persistence States
  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('obrasdrywall_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [quotes, setQuotes] = useState<Quote[]>(() => {
    const saved = localStorage.getItem('obrasdrywall_quotes');
    return saved ? JSON.parse(saved) : INITIAL_QUOTES;
  });

  const [activeQuoteId, setActiveQuoteId] = useState<string | null>(() => {
    return quotes.length > 0 ? quotes[0].id : null;
  });

  const [priceList, setPriceList] = useState<MaterialPriceSetting[]>(() => {
    const saved = localStorage.getItem('obrasdrywall_prices');
    return saved ? JSON.parse(saved) : DEFAULT_MATERIAL_PRICES;
  });

  const [usageRatios, setUsageRatios] = useState<UsageRatioSetting>(() => {
    const saved = localStorage.getItem('obrasdrywall_ratios');
    return saved ? JSON.parse(saved) : DEFAULT_USAGE_RATIOS;
  });

  const [pricingProfiles, setPricingProfiles] = useState<PricingProfile[]>(() => {
    const saved = localStorage.getItem('obrasdrywall_profiles');
    return saved ? JSON.parse(saved) : DEFAULT_PRICING_PROFILES;
  });

  const [bookings, setBookings] = useState<WhatsAppBooking[]>(() => {
    const saved = localStorage.getItem('obrasdrywall_bookings');
    return saved ? JSON.parse(saved) : INITIAL_WHATSAPP_BOOKINGS;
  });

  // Dark Mode State
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('obrasdrywall_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('obrasdrywall_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('obrasdrywall_theme', 'light');
    }
  }, [darkMode]);

  const handleToggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  // Sidebar Layout States
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem('drywallpro_sidebar_collapsed');
    return saved ? JSON.parse(saved) : false;
  });

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleToggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('drywallpro_sidebar_collapsed', JSON.stringify(next));
      return next;
    });
  };

  // Modals
  const [isPdfScannerOpen, setIsPdfScannerOpen] = useState(false);
  const [printingQuote, setPrintingQuote] = useState<Quote | null>(null);

  // Firebase Firestore Setup & Real-time Subscriptions
  useEffect(() => {
    seedInitialFirestoreData(
      INITIAL_CLIENTS,
      INITIAL_QUOTES,
      INITIAL_WHATSAPP_BOOKINGS,
      DEFAULT_MATERIAL_PRICES,
      DEFAULT_PRICING_PROFILES,
      DEFAULT_USAGE_RATIOS
    );

    const unsubQuotes = subscribeQuotes((data) => setQuotes(data));
    const unsubClients = subscribeClients((data) => setClients(data));
    const unsubBookings = subscribeBookings((data) => setBookings(data));
    const unsubPrices = subscribePriceList((data) => setPriceList(data));
    const unsubProfiles = subscribePricingProfiles((data) => setPricingProfiles(data));
    const unsubRatios = subscribeUsageRatios((data) => setUsageRatios(data));

    return () => {
      unsubQuotes();
      unsubClients();
      unsubBookings();
      unsubPrices();
      unsubProfiles();
      unsubRatios();
    };
  }, []);

  // Sync to LocalStorage
  useEffect(() => {
    if (userSession) localStorage.setItem('obrasdrywall_user', JSON.stringify(userSession));
    else localStorage.removeItem('obrasdrywall_user');
  }, [userSession]);

  useEffect(() => {
    localStorage.setItem('obrasdrywall_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('obrasdrywall_quotes', JSON.stringify(quotes));
  }, [quotes]);

  useEffect(() => {
    localStorage.setItem('obrasdrywall_prices', JSON.stringify(priceList));
  }, [priceList]);

  useEffect(() => {
    localStorage.setItem('obrasdrywall_ratios', JSON.stringify(usageRatios));
  }, [usageRatios]);

  useEffect(() => {
    localStorage.setItem('obrasdrywall_profiles', JSON.stringify(pricingProfiles));
  }, [pricingProfiles]);

  useEffect(() => {
    localStorage.setItem('obrasdrywall_bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Handlers
  const handleLogin = (session: UserSession) => {
    setUserSession(session);
  };

  const handleLogout = () => {
    setUserSession(null);
  };

  const handleSaveQuote = (quote: Quote) => {
    const exists = quotes.some((q) => q.id === quote.id);
    if (exists) {
      setQuotes(quotes.map((q) => (q.id === quote.id ? quote : q)));
    } else {
      setQuotes([quote, ...quotes]);
    }
    setActiveQuoteId(quote.id);
    saveQuoteToFirestore(quote);
  };

  const handleDeleteQuote = (quoteId: string) => {
    if (quotes.length <= 1) {
      alert('É necessário manter pelo menos 1 orçamento cadastrado.');
      return;
    }
    const updated = quotes.filter((q) => q.id !== quoteId);
    setQuotes(updated);
    deleteQuoteFromFirestore(quoteId);
    if (activeQuoteId === quoteId) {
      setActiveQuoteId(updated[0].id);
    }
  };

  const handleSaveClient = (client: Client) => {
    const exists = clients.some((c) => c.id === client.id);
    if (exists) {
      setClients(clients.map((c) => (c.id === client.id ? client : c)));
    } else {
      setClients([client, ...clients]);
    }
    saveClientToFirestore(client);
  };

  const handleDeleteClient = (clientId: string) => {
    setClients(clients.filter((c) => c.id !== clientId));
    deleteClientFromFirestore(clientId);
  };

  // Requirement: "Criar um cliente a partir de um orçamento"
  const handleCreateClientFromQuote = (quote: Quote) => {
    const existingClient = clients.find((c) => c.name.toLowerCase() === quote.clientName.toLowerCase());
    
    if (existingClient) {
      alert(`O cliente "${existingClient.name}" já está cadastrado no sistema.`);
      setCurrentTab('clients');
      return;
    }

    const newClient: Client = {
      id: 'cli_' + Date.now(),
      name: quote.clientName,
      phone: quote.clientPhone,
      email: quote.clientEmail || '',
      address: quote.address,
      city: quote.city || 'São Paulo - SP',
      notes: `Criado automaticamente a partir do Orçamento ${quote.code} (${quote.title}).`,
      status: 'Ativo',
      createdAt: new Date().toISOString().split('T')[0],
      quotesCount: 1,
      totalSpent: quote.totalFinalPrice,
    };

    handleSaveClient(newClient);
    
    // Associate quote with new client ID
    const updatedQuote: Quote = {
      ...quote,
      clientId: newClient.id,
    };
    handleSaveQuote(updatedQuote);

    alert(`Cliente "${newClient.name}" criado com sucesso a partir do orçamento ${quote.code}!`);
    setCurrentTab('clients');
  };

  // Requirement: "Importar uma planta em PDF e adicionar automaticamente os materiais em cada cômodo"
  const handleImportRoomsFromPdf = (importedRooms: Partial<Room>[], summaryNote?: string) => {
    const targetQuote = quotes.find((q) => q.id === activeQuoteId) || quotes[0];

    const newRooms: Room[] = importedRooms.map((r, i) => ({
      id: 'room_pdf_' + Date.now() + '_' + i,
      name: r.name || `Cômodo Importado ${i + 1}`,
      lengthM: r.lengthM || 4.0,
      widthM: r.widthM || 3.5,
      areaM2: r.areaM2 || 14.0,
      wallHeightM: r.wallHeightM || 2.70,
      perimeterM: Math.round(2 * ((r.lengthM || 4.0) + (r.widthM || 3.5)) * 100) / 100,
      serviceType: r.serviceType || 'forro',
      placaWidthM: 1.20,
      placaLengthM: 2.40,
      placaType: 'ST',
      wasteMarginPercent: 10,
      tiranteStyle: 'tirante_regulador',
      massaType: 'pronta_balde',
      fitaType: 'papel_microperfurada',
      hasTabica: true,
      hasLadeAcoustica: false,
      laborHoursEstimate: Math.max(4, Math.round((r.areaM2 || 14.0) / usageRatios.m2PerHourPerWorker)),
      workersCount: 2,
      calculatedPlacasCount: 0,
      materials: [],
      roomMaterialCost: 0,
      roomLaborCost: 0,
      customNotes: r.customNotes,
    }));

    const updatedQuote: Quote = {
      ...targetQuote,
      rooms: [...targetQuote.rooms, ...newRooms],
      notes: summaryNote ? `${targetQuote.notes || ''}\n[Resumo Planta PDF]: ${summaryNote}` : targetQuote.notes,
      updatedAt: new Date().toISOString().split('T')[0],
    };

    handleSaveQuote(updatedQuote);
    setCurrentTab('orcaments');
  };

  const handleUpdateQuoteStatus = (quoteId: string, newStatus: QuoteStatus) => {
    const q = quotes.find((item) => item.id === quoteId);
    if (q) {
      handleSaveQuote({ ...q, status: newStatus, updatedAt: new Date().toISOString().split('T')[0] });
    }
  };

  const handleSaveBooking = (booking: WhatsAppBooking) => {
    const exists = bookings.some((b) => b.id === booking.id);
    if (exists) {
      setBookings(bookings.map((b) => (b.id === booking.id ? booking : b)));
    } else {
      setBookings([booking, ...bookings]);
    }
    saveBookingToFirestore(booking);
  };

  const handleDeleteBooking = (bookingId: string) => {
    setBookings(bookings.filter((b) => b.id !== bookingId));
    deleteBookingFromFirestore(bookingId);
  };

  const handleConvertToQuoteFromBooking = (booking: WhatsAppBooking) => {
    let existingClient = clients.find((c) => c.phone.replace(/\D/g, '') === booking.clientPhone.replace(/\D/g, ''));
    let clientId = existingClient?.id;

    if (!existingClient) {
      const newClient: Client = {
        id: 'cli_' + Date.now(),
        name: booking.clientName,
        phone: booking.clientPhone,
        address: booking.address,
        city: booking.city || 'São Paulo - SP',
        notes: `Criado via Agendamento WhatsApp (${booking.code}). Visita agendada para ${booking.preferredDate} às ${booking.preferredTime}h.`,
        status: 'Ativo',
        createdAt: new Date().toISOString().split('T')[0],
        quotesCount: 1,
        totalSpent: booking.estimatedPrice,
      };
      handleSaveClient(newClient);
      clientId = newClient.id;
    }

    const convertedRooms: Room[] = booking.rooms.map((r, i) => ({
      id: 'room_wsp_' + Date.now() + '_' + i,
      name: r.name,
      lengthM: r.lengthM || 4.0,
      widthM: r.widthM || 3.5,
      areaM2: r.areaM2 || 14.0,
      wallHeightM: 2.70,
      perimeterM: Math.round(2 * ((r.lengthM || 4.0) + (r.widthM || 3.5)) * 100) / 100,
      serviceType: r.serviceType || 'forro',
      placaWidthM: 1.20,
      placaLengthM: 2.40,
      placaType: 'ST',
      wasteMarginPercent: 10,
      tiranteStyle: 'tirante_regulador',
      massaType: 'pronta_balde',
      fitaType: 'papel_microperfurada',
      hasTabica: true,
      hasLadeAcoustica: false,
      laborHoursEstimate: Math.max(4, Math.round((r.areaM2 || 14.0) / usageRatios.m2PerHourPerWorker)),
      workersCount: 2,
      calculatedPlacasCount: 0,
      materials: [],
      roomMaterialCost: 0,
      roomLaborCost: 0,
    }));

    const nextNum = quotes.length + 1;
    const newQuote: Quote = {
      id: 'orc_wsp_' + Date.now(),
      code: `ORC-2026-${String(nextNum).padStart(3, '0')}`,
      title: `Orçamento de Drywall - ${booking.clientName}`,
      clientId: clientId || 'cli_default',
      clientName: booking.clientName,
      clientPhone: booking.clientPhone,
      address: booking.address,
      city: booking.city || 'São Paulo - SP',
      pricingProfileId: pricingProfiles[0]?.id || 'prof_std',
      status: 'rascunho',
      workersCount: 2,
      timeUnit: 'dias',
      estimatedTimeValue: 2,
      laborHoursTotal: 16,
      rooms: convertedRooms,
      totalAreaM2: booking.totalAreaM2,
      totalMaterialCost: Math.round(booking.estimatedPrice * 0.5),
      totalLaborCost: Math.round(booking.estimatedPrice * 0.35),
      marginPercent: 30,
      totalFinalPrice: booking.estimatedPrice,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      notes: `Gerado a partir do Pré-Orçamento WhatsApp ${booking.code}. Visita solicitada para ${booking.preferredDate} às ${booking.preferredTime}h.${booking.blueprintFileName ? ` (Planta anexada: ${booking.blueprintFileName})` : ''}`,
    };

    handleSaveQuote(newQuote);

    const updatedBooking: WhatsAppBooking = {
      ...booking,
      status: 'convertido_orcamento',
    };
    handleSaveBooking(updatedBooking);

    setActiveQuoteId(newQuote.id);
    setCurrentTab('orcaments');

    alert(`Agendamento ${booking.code} convertido em Orçamento Oficial (${newQuote.code}) com sucesso!`);
  };

  // Metrics calculation for Goals and AI Advisor modules
  const globalMetrics = useMemo(() => {
    const pendingQuotes = quotes.filter((q) => q.status === 'rascunho' || q.status === 'medicao_realizada');
    const sentQuotes = quotes.filter((q) => q.status === 'enviado');
    const runningQuotes = quotes.filter((q) => q.status === 'aprovado' || q.status === 'em_execucao');
    const completedQuotes = quotes.filter((q) => q.status === 'concluido');

    const sumPrice = (arr: Quote[]) => arr.reduce((acc, curr) => acc + (curr.totalFinalPrice || 0), 0);
    const sumArea = (arr: Quote[]) => arr.reduce((acc, curr) => acc + (curr.totalAreaM2 || 0), 0);

    const totalAll = sumPrice(quotes);
    const totalAreaAll = sumArea(quotes);

    const totalDecided = runningQuotes.length + completedQuotes.length + quotes.filter((q) => q.status === 'cancelado').length;
    const approvalRate = totalDecided > 0 ? Math.round(((runningQuotes.length + completedQuotes.length) / totalDecided) * 100) : 75;

    return {
      totalAll,
      totalAreaAll,
      pending: { total: sumPrice(pendingQuotes), count: pendingQuotes.length, area: sumArea(pendingQuotes) },
      sent: { total: sumPrice(sentQuotes), count: sentQuotes.length, area: sumArea(sentQuotes) },
      running: { total: sumPrice(runningQuotes), count: runningQuotes.length, area: sumArea(runningQuotes) },
      completed: { total: sumPrice(completedQuotes), count: completedQuotes.length, area: sumArea(completedQuotes) },
      approvalRate,
    };
  }, [quotes]);

  const topRegionsStr = useMemo(() => {
    const map: Record<string, number> = {};
    quotes.forEach((q) => {
      const city = q.city || 'São Paulo - SP';
      map[city] = (map[city] || 0) + (q.totalFinalPrice || 0);
    });
    return Object.keys(map).slice(0, 3).join(', ') || 'São Paulo - SP';
  }, [quotes]);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex font-sans antialiased selection:bg-emerald-500 selection:text-white transition-colors duration-200">
      <OfflineIndicator />
      
      {/* Login Screen Modal if unauthenticated */}
      {!userSession && <LoginModal onLogin={handleLogin} />}

      {userSession && (
        <>
          {/* SaaS Collapsible Categorized Sidebar */}
          <Sidebar
            currentTab={currentTab}
            onTabChange={setCurrentTab}
            userSession={userSession}
            onLogout={handleLogout}
            collapsed={sidebarCollapsed}
            onToggleCollapse={handleToggleSidebarCollapse}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            quoteCount={quotes.length}
            clientCount={clients.length}
            bookingCount={bookings.length}
            onOpenPdfScanner={() => setIsPdfScannerOpen(true)}
          />

          {/* Main Workspace Column */}
          <div className="flex-1 flex flex-col min-w-0 min-h-screen">
            {/* Top Workspace Header */}
            <Header
              currentTab={currentTab}
              userSession={userSession}
              onLogout={handleLogout}
              onOpenPdfScanner={() => setIsPdfScannerOpen(true)}
              darkMode={darkMode}
              onToggleDarkMode={handleToggleDarkMode}
              onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
              sidebarCollapsed={sidebarCollapsed}
              onToggleSidebarCollapse={handleToggleSidebarCollapse}
            />

            {/* Main Workspace Body */}
            <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-6 overflow-x-hidden">
              
              {/* Tab 0: Dashboard Executivo & Indicadores */}
            {currentTab === 'dashboard' && (
              <ExecutiveDashboardModule
                quotes={quotes}
                clients={clients}
                bookings={bookings}
                onSelectQuote={(id) => {
                  setActiveQuoteId(id);
                  setCurrentTab('orcaments');
                }}
                onNavigateTab={setCurrentTab}
              />
            )}

            {/* Tab 1: Orçamentos & Medição em Campo */}
            {currentTab === 'orcaments' && (
              <QuoteModule
                quotes={quotes}
                clients={clients}
                pricingProfiles={pricingProfiles}
                activeQuoteId={activeQuoteId}
                onSelectQuote={setActiveQuoteId}
                onSaveQuote={handleSaveQuote}
                onDeleteQuote={handleDeleteQuote}
                onCreateClientFromQuote={handleCreateClientFromQuote}
                onOpenPdfScanner={() => setIsPdfScannerOpen(true)}
                onPrintQuote={setPrintingQuote}
                priceList={priceList}
                usageRatios={usageRatios}
              />
            )}

            {/* Tab 2: Clientes Cadastrados */}
            {currentTab === 'clients' && (
              <ClientsModule
                clients={clients}
                quotes={quotes}
                onSaveClient={handleSaveClient}
                onDeleteClient={handleDeleteClient}
                followUpDays={usageRatios.followUpDays || 3}
                followUpCustomText={usageRatios.followUpCustomText}
              />
            )}

            {/* Tab 3: CRM & Monitoramento de Obras */}
            {currentTab === 'crm' && (
              <CrmModule
                quotes={quotes}
                onUpdateQuoteStatus={handleUpdateQuoteStatus}
                onSelectQuote={(id) => {
                  setActiveQuoteId(id);
                  setCurrentTab('orcaments');
                }}
              />
            )}

            {/* Tab 4: Orçamento WhatsApp */}
            {currentTab === 'whatsapp_booking' && (
              <WhatsAppBookingModule
                bookings={bookings}
                pricingProfiles={pricingProfiles}
                priceList={priceList}
                usageRatios={usageRatios}
                userPhone={userSession.phone}
                userName={userSession.name}
                onSaveBooking={handleSaveBooking}
                onDeleteBooking={handleDeleteBooking}
                onConvertToQuote={handleConvertToQuoteFromBooking}
                onUpdateUsageRatios={(ratios) => {
                  setUsageRatios(ratios);
                  saveUsageRatiosToFirestore(ratios);
                }}
              />
            )}

            {/* Tab 5: Metas & Objetivos Financeiros */}
            {currentTab === 'goals' && (
              <GoalsModule
                quotes={quotes}
                metrics={globalMetrics}
              />
            )}

            {/* Tab 6: AI Consultoria */}
            {currentTab === 'ai_advisor' && (
              <AiAdvisorModule
                quotes={quotes}
                metrics={globalMetrics}
                topRegionsStr={topRegionsStr}
              />
            )}

            {/* Tab 7: Configurações de Custos & Rendimento */}
            {currentTab === 'settings' && (
              <SettingsModule
                priceList={priceList}
                usageRatios={usageRatios}
                pricingProfiles={pricingProfiles}
                onUpdatePrices={(prices) => {
                  setPriceList(prices);
                  savePriceListToFirestore(prices);
                }}
                onUpdateRatios={(ratios) => {
                  setUsageRatios(ratios);
                  saveUsageRatiosToFirestore(ratios);
                }}
                onUpdateProfiles={(profiles) => {
                  setPricingProfiles(profiles);
                  savePricingProfilesToFirestore(profiles);
                }}
                onResetDefaults={() => {
                  setPriceList(DEFAULT_MATERIAL_PRICES);
                  setUsageRatios(DEFAULT_USAGE_RATIOS);
                  setPricingProfiles(DEFAULT_PRICING_PROFILES);
                  savePriceListToFirestore(DEFAULT_MATERIAL_PRICES);
                  saveUsageRatiosToFirestore(DEFAULT_USAGE_RATIOS);
                  savePricingProfilesToFirestore(DEFAULT_PRICING_PROFILES);
                }}
              />
            )}

          </main>
          </div>

          {/* PDF Blueprint Auto Scanner Modal */}
          <PdfBlueprintScanner
            isOpen={isPdfScannerOpen}
            onClose={() => setIsPdfScannerOpen(false)}
            onImportRooms={handleImportRoomsFromPdf}
          />

          {/* Printable Proposal PDF Commercial Quote Modal */}
          {printingQuote && (
            <PrintableQuote
              quote={printingQuote}
              userSession={userSession}
              onClose={() => setPrintingQuote(null)}
            />
          )}
        </>
      )}

    </div>
  );
}
