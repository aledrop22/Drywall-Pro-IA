import { MaterialPriceSetting, UsageRatioSetting, PlacaPreset, Room, CalculatedMaterial, ServiceType, PricingProfile, WhatsAppBooking } from '../types';

export const DEFAULT_PRICING_PROFILES: PricingProfile[] = [
  {
    id: 'prof_pop',
    name: 'Econômico / Bairros Populares',
    description: 'Preços mais acessíveis para fechar obras em regiões com menor poder aquisitivo.',
    laborMultiplier: 0.85,
    targetMarginPercent: 25,
    dailyWorkerRate: 140.00, // Auxiliar / Diarista
    dailyTechRate: 200.00,   // Técnico Instalador
    materialWastePercent: 8,
  },
  {
    id: 'prof_std',
    name: 'Padrão / Cidade Centro',
    description: 'Valores normais de mercado para orçamento urbano comercial e residencial.',
    laborMultiplier: 1.00,
    targetMarginPercent: 35,
    dailyWorkerRate: 160.00, // Auxiliar / Diarista
    dailyTechRate: 250.00,   // Técnico Instalador
    materialWastePercent: 10,
    isDefault: true,
  },
  {
    id: 'prof_prem',
    name: 'Alto Padrão / Condomínios e Bairros Nobres',
    description: 'Insumos premium, acabamento rigoroso e margem maior para clientes exigentes.',
    laborMultiplier: 1.35,
    targetMarginPercent: 45,
    dailyWorkerRate: 190.00, // Auxiliar / Diarista
    dailyTechRate: 320.00,   // Técnico Instalador
    materialWastePercent: 12,
  },
];

export const PLACA_PRESETS: PlacaPreset[] = [
  { id: '120_240', label: '1,20m x 2,40m (2,88 m²)', widthM: 1.20, lengthM: 2.40, areaM2: 2.88 },
  { id: '120_180', label: '1,20m x 1,80m (2,16 m²)', widthM: 1.20, lengthM: 1.80, areaM2: 2.16 },
  { id: '120_200', label: '1,20m x 2,00m (2,40 m²)', widthM: 1.20, lengthM: 2.00, areaM2: 2.40 },
  { id: '120_300', label: '1,20m x 3,00m (3,60 m²)', widthM: 1.20, lengthM: 3.00, areaM2: 3.60 },
];

export const DEFAULT_MATERIAL_PRICES: MaterialPriceSetting[] = [
  // Placas
  { id: 'mat_1', code: 'PLC-ST-120x240', name: 'Placa Drywall ST Padrão (1,20m x 2,40m)', category: 'placas', unit: 'un', unitPrice: 38.50 },
  { id: 'mat_2', code: 'PLC-RU-120x240', name: 'Placa Drywall RU Anti-Umidade Verde (1,20m x 2,40m)', category: 'placas', unit: 'un', unitPrice: 58.90 },
  { id: 'mat_3', code: 'PLC-RF-120x240', name: 'Placa Drywall RF Anti-Fogo Rosa (1,20m x 2,40m)', category: 'placas', unit: 'un', unitPrice: 64.00 },
  { id: 'mat_4', code: 'PLC-CIM-120x240', name: 'Placa Cimentícia 8mm (1,20m x 2,40m)', category: 'placas', unit: 'un', unitPrice: 115.00 },
  
  // Perfilaria
  { id: 'mat_5', code: 'PRF-F530-3M', name: 'Perfil Canaleta F530 (Barra 3,00m)', category: 'perfilaria', unit: 'm', unitPrice: 6.20 },
  { id: 'mat_6', code: 'PRF-CANT-3M', name: 'Cantoneira L 25x30 (Barra 3,00m)', category: 'perfilaria', unit: 'm', unitPrice: 4.80 },
  { id: 'mat_7', code: 'PRF-TAB-3M', name: 'Tabica Metálica Flutuante (Barra 3,00m)', category: 'perfilaria', unit: 'm', unitPrice: 8.50 },
  { id: 'mat_8', code: 'PRF-MONT-70-3M', name: 'Perfil Montante 70mm (Barra 3,00m)', category: 'perfilaria', unit: 'm', unitPrice: 9.80 },
  { id: 'mat_9', code: 'PRF-GUIA-70-3M', name: 'Perfil Guia 70mm (Barra 3,00m)', category: 'perfilaria', unit: 'm', unitPrice: 8.90 },
  
  // Tirantes e Reguladores
  { id: 'mat_10', code: 'TIR-REG-050', name: 'Tirante com Regulador e Anel (50cm)', category: 'tirantes', unit: 'un', unitPrice: 2.80 },
  { id: 'mat_11', code: 'ARAM-GALV-10', name: 'Arame Galvanizado nº 10 (kg)', category: 'tirantes', unit: 'kg', unitPrice: 22.00 },
  { id: 'mat_12', code: 'ARAM-GALV-18', name: 'Arame Galvanizado nº 18 (kg)', category: 'tirantes', unit: 'kg', unitPrice: 25.00 },
  { id: 'mat_13', code: 'PEND-F530', name: 'Pendural Presilha F530', category: 'tirantes', unit: 'un', unitPrice: 1.90 },
  
  // Fixação e Ancoragem
  { id: 'mat_14', code: 'PAR-GN25-CX', name: 'Parafuso GN25 Ponta Agulha (Caixa 1000un)', category: 'fixacao', unit: 'cx', unitPrice: 32.00 },
  { id: 'mat_15', code: 'PAR-TA25-CX', name: 'Parafuso TA25 Metal/Metal (Caixa 1000un)', category: 'fixacao', unit: 'cx', unitPrice: 38.00 },
  { id: 'mat_16', code: 'PAR-TREP-CX', name: 'Parafuso Trep Flangeado (Caixa 500un)', category: 'fixacao', unit: 'cx', unitPrice: 28.00 },
  { id: 'mat_17', code: 'BUCH-6MM-CX', name: 'Bucha Nylon 6mm + Parafuso Laje (Caixa 100un)', category: 'fixacao', unit: 'cx', unitPrice: 24.00 },
  
  // Massa e Fita
  { id: 'mat_18', code: 'MAS-JUNTA-15KG', name: 'Massa Pronta para Junta Drywall (Balde 15kg)', category: 'massa_fita', unit: 'kg', unitPrice: 4.50 }, // R$ 67.50 balde -> ~4.50/kg
  { id: 'mat_19', code: 'MAS-SECA-20KG', name: 'Massa em Pó Secagem Rápida (Saco 20kg)', category: 'massa_fita', unit: 'kg', unitPrice: 3.80 },
  { id: 'mat_20', code: 'FIT-PAPEL-150M', name: 'Fita de Papel Microperfurada (Rolo 150m)', category: 'massa_fita', unit: 'm', unitPrice: 0.35 },
  { id: 'mat_21', code: 'FIT-TELA-90M', name: 'Fita Telada Fibra de Vidro (Rolo 90m)', category: 'massa_fita', unit: 'm', unitPrice: 0.45 },
  { id: 'mat_22', code: 'BAND-ACOU-10M', name: 'Banda de Vedação / Fita Acústica (Rolo 10m)', category: 'massa_fita', unit: 'm', unitPrice: 2.20 },
  { id: 'mat_23', code: 'LA-ROCHA-M2', name: 'Lã de Rocha / Vidro Isolamento 50mm (m²)', category: 'outros', unit: 'm²', unitPrice: 18.50 },
];

export const DEFAULT_USAGE_RATIOS: UsageRatioSetting = {
  placaWasteDefaultPercent: 10,
  
  f530PerM2: 2.2, // metros por m2
  cantoneiraPerM2: 0.8,
  tirantePerM2: 1.4, // un por m2
  reguladorPerM2: 1.4,
  parafusoGN25PerM2: 16, // un por m2
  parafusoTA25PerM2: 3,
  buchaParafusoPerM2: 2,
  massaKgPerM2: 0.85, // kg por m2
  fitaMetersPerM2: 1.8,
  
  montantePerM2: 2.2,
  guiaPerM2: 0.8,
  
  laborCostForroM2: 38.00,
  laborCostParedeM2: 45.00,
  laborCostSancaM2: 55.00,
  
  m2PerHourPerWorker: 2.5,
  followUpDays: 3,
  followUpCustomText: 'Caso queira, podemos agendar uma visita técnica no local ou negociar uma condição especial de pagamento para fechar a obra!',
};

// Helper calculation engine
export function calculateRoomMaterials(
  room: Omit<Room, 'calculatedPlacasCount' | 'materials' | 'roomMaterialCost' | 'roomLaborCost'>,
  priceList: MaterialPriceSetting[] = DEFAULT_MATERIAL_PRICES,
  ratios: UsageRatioSetting = DEFAULT_USAGE_RATIOS,
  pricingProfile?: PricingProfile
): {
  calculatedPlacasCount: number;
  materials: CalculatedMaterial[];
  roomMaterialCost: number;
  roomLaborCost: number;
} {
  const getPrice = (code: string, fallback: number) => {
    const item = priceList.find(p => p.code === code);
    return item ? item.unitPrice : fallback;
  };

  const areaM2 = room.areaM2 > 0 ? room.areaM2 : (room.lengthM * room.widthM);
  const perimeterM = room.perimeterM > 0 ? room.perimeterM : (2 * (room.lengthM + room.widthM));
  
  // Use profile waste margin if room waste margin is default or if profile specified
  const effectiveWastePercent = pricingProfile && room.wasteMarginPercent === 10
    ? pricingProfile.materialWastePercent 
    : room.wasteMarginPercent;
  
  const wasteMultiplier = 1 + (effectiveWastePercent / 100);
  
  // Placa Unit Area
  const placaAreaM2 = room.placaWidthM * room.placaLengthM;
  
  // Placas calculation
  let totalPlacaAreaNeeded = areaM2 * wasteMultiplier;
  if (room.serviceType === 'parede_divisoria') {
    // Both sides of wall
    totalPlacaAreaNeeded = areaM2 * 2 * wasteMultiplier;
  } else if (room.serviceType === 'forro_parede') {
    // Ceiling + 4 walls
    const wallArea = perimeterM * room.wallHeightM;
    totalPlacaAreaNeeded = (areaM2 + wallArea) * wasteMultiplier;
  }

  const calculatedPlacasCount = Math.ceil(totalPlacaAreaNeeded / placaAreaM2);
  
  const materials: CalculatedMaterial[] = [];

  // 1. Placas
  let placaCode = 'PLC-ST-120x240';
  let placaName = 'Placa Drywall ST Padrão (1,20m x 2,40m)';
  if (room.placaType === 'RU') {
    placaCode = 'PLC-RU-120x240';
    placaName = 'Placa Drywall RU Anti-Umidade Verde (1,20m x 2,40m)';
  } else if (room.placaType === 'RF') {
    placaCode = 'PLC-RF-120x240';
    placaName = 'Placa Drywall RF Anti-Fogo Rosa (1,20m x 2,40m)';
  } else if (room.placaType === 'Cimentícia') {
    placaCode = 'PLC-CIM-120x240';
    placaName = 'Placa Cimentícia 8mm (1,20m x 2,40m)';
  }

  const placaUnitPrice = getPrice(placaCode, 38.50);
  materials.push({
    code: placaCode,
    name: placaName,
    category: 'placas',
    unit: 'un',
    quantity: calculatedPlacasCount,
    unitPrice: placaUnitPrice,
    totalCost: Math.round(calculatedPlacasCount * placaUnitPrice * 100) / 100
  });

  // 2. Perfilaria / Estruturação
  if (room.serviceType === 'forro' || room.serviceType === 'sanca' || room.serviceType === 'forro_parede') {
    // F530
    const f530Meters = Math.ceil(areaM2 * ratios.f530PerM2);
    const f530UnitPrice = getPrice('PRF-F530-3M', 6.20);
    materials.push({
      code: 'PRF-F530-3M',
      name: 'Perfil Canaleta F530 (m)',
      category: 'perfilaria',
      unit: 'm',
      quantity: f530Meters,
      unitPrice: f530UnitPrice,
      totalCost: Math.round(f530Meters * f530UnitPrice * 100) / 100
    });

    // Cantoneira or Tabica
    if (room.hasTabica) {
      const tabicaMeters = Math.ceil(perimeterM * 1.05);
      const tabicaUnitPrice = getPrice('PRF-TAB-3M', 8.50);
      materials.push({
        code: 'PRF-TAB-3M',
        name: 'Tabica Metálica Flutuante (m)',
        category: 'perfilaria',
        unit: 'm',
        quantity: tabicaMeters,
        unitPrice: tabicaUnitPrice,
        totalCost: Math.round(tabicaMeters * tabicaUnitPrice * 100) / 100
      });
    } else {
      const cantoneiraMeters = Math.ceil(perimeterM * 1.05);
      const cantoneiraUnitPrice = getPrice('PRF-CANT-3M', 4.80);
      materials.push({
        code: 'PRF-CANT-3M',
        name: 'Cantoneira L 25x30 (m)',
        category: 'perfilaria',
        unit: 'm',
        quantity: cantoneiraMeters,
        unitPrice: cantoneiraUnitPrice,
        totalCost: Math.round(cantoneiraMeters * cantoneiraUnitPrice * 100) / 100
      });
    }
  }

  if (room.serviceType === 'parede_divisoria' || room.serviceType === 'forro_parede') {
    const montanteMeters = Math.ceil(areaM2 * ratios.montantePerM2);
    const montanteUnitPrice = getPrice('PRF-MONT-70-3M', 9.80);
    materials.push({
      code: 'PRF-MONT-70-3M',
      name: 'Perfil Montante 70mm (m)',
      category: 'perfilaria',
      unit: 'm',
      quantity: montanteMeters,
      unitPrice: montanteUnitPrice,
      totalCost: Math.round(montanteMeters * montanteUnitPrice * 100) / 100
    });

    const guiaMeters = Math.ceil(perimeterM * 1.1);
    const guiaUnitPrice = getPrice('PRF-GUIA-70-3M', 8.90);
    materials.push({
      code: 'PRF-GUIA-70-3M',
      name: 'Perfil Guia 70mm (m)',
      category: 'perfilaria',
      unit: 'm',
      quantity: guiaMeters,
      unitPrice: guiaUnitPrice,
      totalCost: Math.round(guiaMeters * guiaUnitPrice * 100) / 100
    });
  }

  // 3. Tirantes e Reguladores
  if (room.serviceType === 'forro' || room.serviceType === 'sanca' || room.serviceType === 'forro_parede') {
    if (room.tiranteStyle === 'tirante_regulador') {
      const tirantesCount = Math.ceil(areaM2 * ratios.tirantePerM2);
      const tiranteUnitPrice = getPrice('TIR-REG-050', 2.80);
      materials.push({
        code: 'TIR-REG-050',
        name: 'Tirante com Regulador e Anel (50cm)',
        category: 'tirantes',
        unit: 'un',
        quantity: tirantesCount,
        unitPrice: tiranteUnitPrice,
        totalCost: Math.round(tirantesCount * tiranteUnitPrice * 100) / 100
      });
    } else if (room.tiranteStyle === 'arame_10' || room.tiranteStyle === 'arame_18_pendural') {
      const arameKg = Math.ceil((areaM2 * 0.15) * 10) / 10; // ~150g por m2
      const arameUnitPrice = getPrice('ARAM-GALV-10', 22.00);
      materials.push({
        code: 'ARAM-GALV-10',
        name: 'Arame Galvanizado (kg)',
        category: 'tirantes',
        unit: 'kg',
        quantity: Math.max(0.5, arameKg),
        unitPrice: arameUnitPrice,
        totalCost: Math.round(Math.max(0.5, arameKg) * arameUnitPrice * 100) / 100
      });
    } else {
      const penduralCount = Math.ceil(areaM2 * ratios.tirantePerM2);
      const penduralUnitPrice = getPrice('PEND-F530', 1.90);
      materials.push({
        code: 'PEND-F530',
        name: 'Pendural Presilha F530',
        category: 'tirantes',
        unit: 'un',
        quantity: penduralCount,
        unitPrice: penduralUnitPrice,
        totalCost: Math.round(penduralCount * penduralUnitPrice * 100) / 100
      });
    }
  }

  // 4. Fixação (Parafusos e Buchas)
  const totalPlacaArea = calculatedPlacasCount * placaAreaM2;
  const gn25Count = Math.ceil(totalPlacaArea * ratios.parafusoGN25PerM2);
  const gn25Boxes = Math.ceil(gn25Count / 1000);
  const gn25UnitPrice = getPrice('PAR-GN25-CX', 32.00);
  materials.push({
    code: 'PAR-GN25-CX',
    name: 'Parafuso GN25 Agulha (Cx 1000un)',
    category: 'fixacao',
    unit: 'cx',
    quantity: Math.max(1, gn25Boxes),
    unitPrice: gn25UnitPrice,
    totalCost: Math.round(Math.max(1, gn25Boxes) * gn25UnitPrice * 100) / 100
  });

  const ta25Count = Math.ceil(areaM2 * ratios.parafusoTA25PerM2);
  const ta25Boxes = Math.ceil(ta25Count / 1000);
  const ta25UnitPrice = getPrice('PAR-TA25-CX', 38.00);
  materials.push({
    code: 'PAR-TA25-CX',
    name: 'Parafuso TA25 Metal/Metal (Cx 1000un)',
    category: 'fixacao',
    unit: 'cx',
    quantity: Math.max(1, ta25Boxes),
    unitPrice: ta25UnitPrice,
    totalCost: Math.round(Math.max(1, ta25Boxes) * ta25UnitPrice * 100) / 100
  });

  const buchasCount = Math.ceil(areaM2 * ratios.buchaParafusoPerM2);
  const buchaBoxes = Math.ceil(buchasCount / 100);
  const buchaUnitPrice = getPrice('BUCH-6MM-CX', 24.00);
  materials.push({
    code: 'BUCH-6MM-CX',
    name: 'Bucha 6mm + Parafuso Laje (Cx 100un)',
    category: 'fixacao',
    unit: 'cx',
    quantity: Math.max(1, buchaBoxes),
    unitPrice: buchaUnitPrice,
    totalCost: Math.round(Math.max(1, buchaBoxes) * buchaUnitPrice * 100) / 100
  });

  // 5. Massa e Fita
  const massaKgTotal = Math.ceil(totalPlacaArea * ratios.massaKgPerM2);
  const massaCode = room.massaType === 'po_secagem_rapida' ? 'MAS-SECA-20KG' : 'MAS-JUNTA-15KG';
  const massaName = room.massaType === 'po_secagem_rapida' ? 'Massa em Pó Secagem Rápida (kg)' : 'Massa Pronta para Junta (kg)';
  const massaUnitPrice = getPrice(massaCode, 4.50);
  materials.push({
    code: massaCode,
    name: massaName,
    category: 'massa_fita',
    unit: 'kg',
    quantity: Math.max(5, massaKgTotal),
    unitPrice: massaUnitPrice,
    totalCost: Math.round(Math.max(5, massaKgTotal) * massaUnitPrice * 100) / 100
  });

  const fitaMetersTotal = Math.ceil(totalPlacaArea * ratios.fitaMetersPerM2);
  const fitaCode = room.fitaType === 'telada_fibra' ? 'FIT-TELA-90M' : 'FIT-PAPEL-150M';
  const fitaName = room.fitaType === 'telada_fibra' ? 'Fita Telada Fibra de Vidro (m)' : 'Fita de Papel Microperfurada (m)';
  const fitaUnitPrice = getPrice(fitaCode, 0.35);
  materials.push({
    code: fitaCode,
    name: fitaName,
    category: 'massa_fita',
    unit: 'm',
    quantity: Math.max(15, fitaMetersTotal),
    unitPrice: fitaUnitPrice,
    totalCost: Math.round(Math.max(15, fitaMetersTotal) * fitaUnitPrice * 100) / 100
  });

  if (room.hasLadeAcoustica) {
    const laM2 = Math.ceil(areaM2 * 1.05);
    const laUnitPrice = getPrice('LA-ROCHA-M2', 18.50);
    materials.push({
      code: 'LA-ROCHA-M2',
      name: 'Lã de Rocha Isolamento Acústico (m²)',
      category: 'outros',
      unit: 'm²',
      quantity: laM2,
      unitPrice: laUnitPrice,
      totalCost: Math.round(laM2 * laUnitPrice * 100) / 100
    });
  }

  // Room Costs calculation
  const roomMaterialCost = materials.reduce((acc, item) => acc + item.totalCost, 0);

  // Labor Cost per m2 based on service
  let ratePerM2 = ratios.laborCostForroM2;
  if (room.serviceType === 'parede_divisoria') ratePerM2 = ratios.laborCostParedeM2;
  else if (room.serviceType === 'sanca') ratePerM2 = ratios.laborCostSancaM2;
  else if (room.serviceType === 'forro_parede') ratePerM2 = ratios.laborCostForroM2 + (ratios.laborCostParedeM2 * 0.8);

  if (pricingProfile && pricingProfile.laborMultiplier) {
    ratePerM2 *= pricingProfile.laborMultiplier;
  }

  const roomLaborCost = Math.round(areaM2 * ratePerM2 * 100) / 100;

  return {
    calculatedPlacasCount,
    materials,
    roomMaterialCost: Math.round(roomMaterialCost * 100) / 100,
    roomLaborCost,
  };
}

// Initial Sample Seed Data
export const INITIAL_CLIENTS = [
  {
    id: 'cli_1',
    name: 'Carlos Eduardo Silva',
    phone: '(11) 98765-4321',
    email: 'carlos.eduardo@email.com',
    cpfCnpj: '123.456.789-00',
    address: 'Av. Paulista, 1500 - Ap 82',
    city: 'São Paulo - SP',
    notes: 'Cliente interessado em rebaixamento de teto em gesso na sala e sancas nos quartos.',
    status: 'Ativo' as const,
    createdAt: '2026-07-10',
    quotesCount: 2,
    totalSpent: 8450.00,
  },
  {
    id: 'cli_2',
    name: 'Mariana Santos - Clínica Médica',
    phone: '(11) 97123-9988',
    email: 'contato@clinicamariana.com.br',
    cpfCnpj: '45.890.123/0001-99',
    address: 'Rua Vergueiro, 800 - Sala 402',
    city: 'São Paulo - SP',
    notes: 'Exige drywall com placa RU (Resistente à Umidade) nos banheiros e isolamento acústico nos consultórios.',
    status: 'Em Negociação' as const,
    createdAt: '2026-07-18',
    quotesCount: 1,
    totalSpent: 0,
  },
  {
    id: 'cli_3',
    name: 'Manoel de Oliveira',
    phone: '(11) 96543-1122',
    email: 'manoel.oliveira@empresa.com',
    address: 'Rua Haddock Lobo, 310',
    city: 'São Paulo - SP',
    notes: 'Reforma residencial completa.',
    status: 'Ativo' as const,
    createdAt: '2026-07-02',
    quotesCount: 1,
    totalSpent: 12300.00,
  },
];

export const INITIAL_QUOTES = [
  {
    id: 'orc_1',
    code: 'ORC-2026-001',
    title: 'Rebaixamento de Teto e Sanca Iluminada',
    clientId: 'cli_1',
    clientName: 'Carlos Eduardo Silva',
    clientPhone: '(11) 98765-4321',
    clientEmail: 'carlos.eduardo@email.com',
    address: 'Av. Paulista, 1500 - Ap 82',
    city: 'São Paulo - SP',
    status: 'aprovado' as const,
    createdAt: '2026-07-12',
    updatedAt: '2026-07-15',
    marginPercent: 30,
    laborHoursTotal: 16,
    discountValue: 200,
    paymentTerms: '50% de sinal e 50% na conclusão da obra',
    validDays: 15,
    notes: 'Início previsto para próxima segunda-feira.',
    totalAreaM2: 42.5,
    totalMaterialCost: 2840.00,
    totalLaborCost: 1615.00,
    totalFinalPrice: 5790.00,
    rooms: [
      {
        id: 'room_1',
        name: 'Sala de Estar',
        lengthM: 6.0,
        widthM: 4.5,
        areaM2: 27.0,
        wallHeightM: 2.70,
        perimeterM: 21.0,
        serviceType: 'sanca' as ServiceType,
        placaWidthM: 1.20,
        placaLengthM: 2.40,
        placaType: 'ST' as const,
        wasteMarginPercent: 10,
        tiranteStyle: 'tirante_regulador' as const,
        massaType: 'pronta_balde' as const,
        fitaType: 'papel_microperfurada' as const,
        hasTabica: true,
        hasLadeAcoustica: false,
        laborHoursEstimate: 10,
        workersCount: 2,
        calculatedPlacasCount: 11,
        materials: [],
        roomMaterialCost: 1820.00,
        roomLaborCost: 1485.00,
      },
      {
        id: 'room_2',
        name: 'Suíte Casal',
        lengthM: 4.0,
        widthM: 3.87,
        areaM2: 15.5,
        wallHeightM: 2.70,
        perimeterM: 15.74,
        serviceType: 'forro' as ServiceType,
        placaWidthM: 1.20,
        placaLengthM: 2.40,
        placaType: 'ST' as const,
        wasteMarginPercent: 10,
        tiranteStyle: 'tirante_regulador' as const,
        massaType: 'pronta_balde' as const,
        fitaType: 'papel_microperfurada' as const,
        hasTabica: false,
        hasLadeAcoustica: false,
        laborHoursEstimate: 6,
        workersCount: 2,
        calculatedPlacasCount: 6,
        materials: [],
        roomMaterialCost: 1020.00,
        roomLaborCost: 589.00,
      }
    ]
  },
  {
    id: 'orc_2',
    code: 'ORC-2026-002',
    title: 'Divisórias e Forro para Consultório Médico',
    clientId: 'cli_2',
    clientName: 'Mariana Santos - Clínica Médica',
    clientPhone: '(11) 97123-9988',
    clientEmail: 'contato@clinicamariana.com.br',
    address: 'Rua Vergueiro, 800 - Sala 402',
    city: 'São Paulo - SP',
    status: 'enviado' as const,
    createdAt: '2026-07-20',
    updatedAt: '2026-07-21',
    marginPercent: 35,
    laborHoursTotal: 24,
    discountValue: 0,
    paymentTerms: 'A vista com 5% ou 3x no cartão',
    validDays: 10,
    notes: 'Aguardando aprovação da diretoria da clínica.',
    totalAreaM2: 65.0,
    totalMaterialCost: 5120.00,
    totalLaborCost: 2850.00,
    totalFinalPrice: 10760.00,
    rooms: [
      {
        id: 'room_3',
        name: 'Recepção e Consultório 1',
        lengthM: 8.0,
        widthM: 6.0,
        areaM2: 48.0,
        wallHeightM: 2.80,
        perimeterM: 28.0,
        serviceType: 'parede_divisoria' as ServiceType,
        placaWidthM: 1.20,
        placaLengthM: 2.40,
        placaType: 'ST' as const,
        wasteMarginPercent: 12,
        tiranteStyle: 'pendural_f530' as const,
        massaType: 'pronta_balde' as const,
        fitaType: 'papel_microperfurada' as const,
        hasTabica: true,
        hasLadeAcoustica: true,
        laborHoursEstimate: 18,
        workersCount: 2,
        calculatedPlacasCount: 38,
        materials: [],
        roomMaterialCost: 3950.00,
        roomLaborCost: 2160.00,
      },
      {
        id: 'room_4',
        name: 'Sanitário da Clínica',
        lengthM: 3.5,
        widthM: 2.85,
        areaM2: 10.0,
        wallHeightM: 2.80,
        perimeterM: 12.7,
        serviceType: 'forro' as ServiceType,
        placaWidthM: 1.20,
        placaLengthM: 2.40,
        placaType: 'RU' as const,
        wasteMarginPercent: 10,
        tiranteStyle: 'tirante_regulador' as const,
        massaType: 'po_secagem_rapida' as const,
        fitaType: 'telada_fibra' as const,
        hasTabica: true,
        hasLadeAcoustica: false,
        laborHoursEstimate: 6,
        workersCount: 2,
        calculatedPlacasCount: 4,
        materials: [],
        roomMaterialCost: 1170.00,
        roomLaborCost: 690.00,
      }
    ]
  }
];

export const INITIAL_WHATSAPP_BOOKINGS: WhatsAppBooking[] = [
  {
    id: 'wsp_001',
    code: 'AGD-2026-001',
    clientName: 'Fernando Alencar',
    clientPhone: '(11) 98844-3322',
    address: 'Rua Bela Cintra, 1420 - Apt 82',
    neighborhood: 'Consolação',
    city: 'São Paulo - SP',
    preferredDate: '2026-07-28',
    preferredTime: '10:00',
    totalAreaM2: 42.5,
    estimatedPrice: 3850.00,
    status: 'pendente',
    createdAt: '2026-07-24',
    notes: 'Cliente enviou metragem prévia pelo WhatsApp da sala e 2 quartos. Solicita visita para validação e medição fina.',
    blueprintFileName: 'Planta_Apt_ Bela_Cintra.pdf',
    rooms: [
      { id: 'wr_1', name: 'Sala de Estar e Jantar', serviceType: 'forro', lengthM: 5.5, widthM: 4.0, areaM2: 22.0 },
      { id: 'wr_2', name: 'Suíte Casal', serviceType: 'forro', lengthM: 4.0, widthM: 3.5, areaM2: 14.0 },
      { id: 'wr_3', name: 'Banheiro Social', serviceType: 'forro', lengthM: 2.5, widthM: 2.6, areaM2: 6.5 },
    ]
  },
  {
    id: 'wsp_002',
    code: 'AGD-2026-002',
    clientName: 'Dra. Patricia Mendes',
    clientPhone: '(11) 97112-9988',
    address: 'Av. Paulista, 2000 - Cj 51',
    neighborhood: 'Bela Vista',
    city: 'São Paulo - SP',
    preferredDate: '2026-07-29',
    preferredTime: '14:30',
    totalAreaM2: 65.0,
    estimatedPrice: 6200.00,
    status: 'visita_agendada',
    createdAt: '2026-07-23',
    notes: 'Reforma de consultório. Divisórias com acústica e teto rebaixado.',
    blueprintFileName: 'Layout_Consultorio_DraPatricia.png',
    rooms: [
      { id: 'wr_4', name: 'Recepção e Consultório', serviceType: 'parede_divisoria', lengthM: 8.0, widthM: 6.0, areaM2: 48.0 },
      { id: 'wr_5', name: 'Sanitário da Clínica', serviceType: 'forro', lengthM: 3.5, widthM: 2.85, areaM2: 17.0 },
    ]
  },
  {
    id: 'wsp_003',
    code: 'AGD-2026-003',
    clientName: 'Roberto Vasconcelos',
    clientPhone: '(11) 99111-5544',
    address: 'Rua Funchal, 500 - Bloco B',
    neighborhood: 'Vila Olímpia',
    city: 'São Paulo - SP',
    preferredDate: '2026-07-30',
    preferredTime: '09:00',
    totalAreaM2: 28.0,
    estimatedPrice: 2750.00,
    status: 'confirmado',
    createdAt: '2026-07-22',
    notes: 'Sanca iluminada e forro para sala comercial.',
    rooms: [
      { id: 'wr_6', name: 'Sala de Reunião', serviceType: 'sanca', lengthM: 5.0, widthM: 5.6, areaM2: 28.0 },
    ]
  }
];
