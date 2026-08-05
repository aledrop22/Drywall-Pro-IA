export type AppTab = 'dashboard' | 'orcaments' | 'clients' | 'crm' | 'goals' | 'ai_advisor' | 'whatsapp_booking' | 'settings';

export interface WhatsAppBookingRoom {
  id: string;
  name: string;
  serviceType: ServiceType;
  lengthM: number;
  widthM: number;
  areaM2: number;
}

export interface WhatsAppBooking {
  id: string;
  code: string; // e.g. AGD-2026-001
  clientName: string;
  clientPhone: string;
  address: string;
  neighborhood?: string;
  city?: string;
  preferredDate: string; // YYYY-MM-DD
  preferredTime: string; // HH:MM
  rooms: WhatsAppBookingRoom[];
  totalAreaM2: number;
  estimatedPrice: number;
  blueprintFileName?: string;
  blueprintFilePreviewUrl?: string;
  notes?: string;
  status: 'pendente' | 'confirmado' | 'visita_agendada' | 'convertido_orcamento' | 'cancelado';
  createdAt: string;
  pricingProfileId?: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  companyName: string;
  phone: string;
  role: 'Gessista' | 'Empreiteiro' | 'Orçamentista' | 'Admin';
}

export type PlacaType = 'ST' | 'RU' | 'RF' | 'Cimentícia' | 'Performa';

export type ServiceType = 'forro' | 'parede_divisoria' | 'sanca' | 'forro_parede';

export type TiranteStyle = 
  | 'tirante_regulador' 
  | 'arame_10' 
  | 'arame_18_pendural' 
  | 'pendural_f530' 
  | 'presilha_rapida';

export type MassaType = 'pronta_balde' | 'po_secagem_rapida' | 'gesso_cola';

export type FitaType = 'papel_microperfurada' | 'telada_fibra' | 'fita_cancela';

export interface PlacaPreset {
  id: string;
  label: string;
  widthM: number;
  lengthM: number;
  areaM2: number;
}

export interface CalculatedMaterial {
  code: string;
  name: string;
  category: 'placas' | 'perfilaria' | 'tirantes' | 'fixacao' | 'massa_fita' | 'outros';
  unit: 'un' | 'm' | 'kg' | 'cx' | 'm²' | 'rl';
  quantity: number;
  unitPrice: number;
  totalCost: number;
}

export interface Room {
  id: string;
  name: string;
  lengthM: number;
  widthM: number;
  areaM2: number;
  wallHeightM: number;
  perimeterM: number;
  serviceType: ServiceType;
  
  // Placa settings
  placaWidthM: number;
  placaLengthM: number;
  placaType: PlacaType;
  wasteMarginPercent: number; // Ex: 10%
  
  // Specific insumos per room
  tiranteStyle: TiranteStyle;
  massaType: MassaType;
  fitaType: FitaType;
  hasTabica: boolean;
  hasLadeAcoustica: boolean;
  
  // Labor & Team Composition
  laborHoursEstimate: number;
  workersCount: number;
  techsCount?: number; // Qtd de Técnicos
  assistantsCount?: number; // Qtd de Auxiliares/Diaristas
  
  // Calculated list for this room
  calculatedPlacasCount: number;
  materials: CalculatedMaterial[];
  roomMaterialCost: number;
  roomLaborCost: number;
  customNotes?: string;
}

export interface PricingProfile {
  id: string;
  name: string; // Ex: "Populares / Periferia", "Padrão Cidade", "Bairro Nobre / Alto Padrão"
  description: string;
  laborMultiplier: number; // Ex: 0.85, 1.0, 1.35
  targetMarginPercent: number; // Ex: 25%, 35%, 50%
  dailyWorkerRate: number; // Ex: R$ 160.00 por dia por auxiliar/diarista
  dailyTechRate?: number; // Ex: R$ 250.00 por dia por técnico
  materialWastePercent: number; // Ex: 8%, 10%, 15%
  isDefault?: boolean;
}

export type QuoteStatus = 'rascunho' | 'medicao_realizada' | 'enviado' | 'aprovado' | 'em_execucao' | 'concluido' | 'cancelado';

export interface Quote {
  id: string;
  code: string; // Ex: ORC-2026-001
  title: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  address: string;
  city: string;
  rooms: Room[];
  totalAreaM2: number;
  totalMaterialCost: number;
  totalLaborCost: number;
  
  // Regional Pricing Profile & Diaristas (Auxiliares/Terceirizados)
  pricingProfileId?: string;
  pricingProfileName?: string;
  dailyWorkerCount?: number; // Qtd de diaristas
  dailyTechCount?: number;   // Qtd de técnicos
  workersCount?: number;     // Qtd total de profissionais na equipe (1, 2, 3+)
  timeUnit?: 'dias' | 'horas'; // Unidade de tempo para execução (Dias ou Horas)
  estimatedTimeValue?: number; // Valor numérico estimado (ex: 2 para dias, 16 para horas)
  dailyWorkerDays?: number;  // Dias trabalhados
  dailyWorkerRate?: number;  // Custo/dia por diarista (R$)
  dailyTechRate?: number;    // Custo/dia por técnico (R$)
  totalDailyWorkerCost?: number; // Custo total diaristas
  globalWastePercent?: number; // Porcentagem de perda de material (Ex: 10%)
  calculatedWasteCost?: number; // Custo R$ da perda
  
  // Tracking & Follow-up
  sentAt?: string; // ISO String date when sent
  followUpDueDate?: string; // ISO String date (sentAt + 3 days)
  followUpStatus?: 'pendente' | 'lembrete_gerado' | 'respondido' | 'negociando';
  
  marginPercent: number; // Ex: 30%
  totalFinalPrice: number;
  laborHoursTotal: number;
  status: QuoteStatus;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  discountValue?: number;
  paymentTerms?: string;
  validDays?: number;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  cpfCnpj?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  address: string;
  city: string;
  notes?: string;
  status: 'Ativo' | 'Em Negociação' | 'Aguardando Resposta' | 'Proposta Enviada' | 'Inativo';
  createdAt: string;
  quotesCount: number;
  totalSpent: number;
}

export interface CrmCard {
  id: string;
  quoteId: string;
  quoteCode: string;
  title: string;
  clientName: string;
  clientPhone: string;
  value: number;
  areaM2: number;
  stage: QuoteStatus;
  lastContactDate: string;
  nextStep?: string;
  priority: 'alta' | 'media' | 'baixa';
}

export interface MaterialPriceSetting {
  id: string;
  code: string;
  name: string;
  category: 'placas' | 'perfilaria' | 'tirantes' | 'fixacao' | 'massa_fita' | 'outros';
  unit: 'un' | 'm' | 'kg' | 'cx' | 'm²' | 'rl';
  unitPrice: number;
}

export interface UsageRatioSetting {
  // Service consumption rules per m2 or per linear meter
  placaWasteDefaultPercent: number; // 10%
  
  // Forro Drywall ratios per m2
  f530PerM2: number; // ~2.2 meters per m2
  cantoneiraPerM2: number; // ~0.8 meters per m2
  tirantePerM2: number; // ~1.5 units per m2
  reguladorPerM2: number; // ~1.5 units per m2
  parafusoGN25PerM2: number; // ~15 units per m2
  parafusoTA25PerM2: number; // ~3 units per m2
  buchaParafusoPerM2: number; // ~2 units per m2
  massaKgPerM2: number; // ~0.8 kg per m2
  fitaMetersPerM2: number; // ~1.8 meters per m2
  
  // Parede Divisoria ratios per m2
  montantePerM2: number; // ~2.0 meters per m2
  guiaPerM2: number; // ~0.7 meters per m2
  
  // Labor Rates
  laborCostForroM2: number; // Ex: R$ 35.00 / m2
  laborCostParedeM2: number; // Ex: R$ 40.00 / m2
  laborCostSancaM2: number; // Ex: R$ 50.00 / m2
  
  // Estimated productivity
  m2PerHourPerWorker: number; // Ex: 2.5 m2 / hour
  
  // Follow-up & Reminder Settings
  followUpDays?: number; // Days after sending proposal to trigger follow-up reminder (default: 3)
  followUpCustomText?: string; // Optional custom complement / offer (e.g. "Podemos agendar uma visita técnica sem compromisso!")
}

export interface BlueprintAnalysisResult {
  projectSummary: string;
  scaleDetected?: string;
  rooms: {
    name: string;
    areaM2: number;
    lengthM?: number;
    widthM?: number;
    wallHeightM?: number;
    suggestedType?: ServiceType;
    notes?: string;
  }[];
}

export interface BusinessGoals {
  monthlyRevenue: number; // Ex: R$ 50.000
  monthlyM2: number; // Ex: 500 m²
  monthlyProjectsCount: number; // Ex: 8 obras
  
  quarterlyRevenue: number; // Ex: R$ 160.000
  growthQuarterlyPercent: number; // Ex: 15%
  
  semesterRevenue: number; // Ex: R$ 350.000 (6 meses)
  growthSemesterPercent: number; // Ex: 25%
  
  materialBudgetCap: number; // Ex: R$ 20.000
  alertFrequency: 'daily' | 'three_days' | 'weekly'; // Frequency of performance notifications
  alertsEnabled: boolean;
  updatedAt: string;
}

export interface AiStrategicMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

