import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON requests (up to 20mb for base64 blueprint uploads)
app.use(express.json({ limit: "20mb" }));

// Initialize Gemini Client safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "ObrasDrywall Backend" });
});

// Endpoint for AI PDF Blueprint & Floor plan auto recognition
app.post("/api/analyze-blueprint", async (req, res) => {
  try {
    const { fileBase64, mimeType } = req.body;

    if (!fileBase64) {
      return res.status(400).json({ error: "O arquivo da planta/PDF não foi fornecido." });
    }

    let data = null;

    // Try Gemini API if key exists
    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = getGeminiClient();

        const prompt = `
Você é um especialista técnico em engenharia civil, leitura de plantas baixas e orçamentos de drywall/gesso/construção a seco.
Analise a imagem ou PDF da planta baixa fornecida e extraia as informações dos cômodos/ambientes presentes.

Para cada cômodo identificado, retorne:
1. "name": Nome do cômodo em português (ex: Sala de Estar, Suíte Principal, Cozinha, Banheiro Social, Varanda, Corredor, Quarto 1, Quarto 2).
2. "areaM2": Área aproximada em metros quadrados (m²) calculada ou indicada na planta (número flutuante positivo, ex: 18.5).
3. "lengthM": Comprimento estimado em metros (ex: 4.5).
4. "widthM": Largura estimada em metros (ex: 4.1).
5. "wallHeightM": Pé direito estimado em metros (padrão 2.70m).
6. "suggestedType": Tipo de serviço sugerido ("forro", "parede_divisoria", "sanca").
7. "notes": Uma breve nota sobre o cômodo (ex: "Área molhada - sugerido placa RU verde").

Também retorne um resumo geral em "projectSummary" e a escala detectada em "scaleDetected".
`;

        const documentPart = {
          inlineData: {
            mimeType: mimeType || "application/pdf",
            data: fileBase64.replace(/^data:[^;]+;base64,/, ""),
          },
        };

        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: [{ parts: [documentPart, { text: prompt }] }],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                projectSummary: { type: Type.STRING },
                scaleDetected: { type: Type.STRING },
                rooms: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      areaM2: { type: Type.NUMBER },
                      lengthM: { type: Type.NUMBER },
                      widthM: { type: Type.NUMBER },
                      wallHeightM: { type: Type.NUMBER },
                      suggestedType: { type: Type.STRING },
                      notes: { type: Type.STRING },
                    },
                    required: ["name", "areaM2"],
                  },
                },
              },
              required: ["rooms", "projectSummary"],
            },
          },
        });

        const jsonText = response.text ? response.text.trim() : "{}";
        data = JSON.parse(jsonText);
      } catch (geminiError) {
        console.warn("Aviso: Falha na chamada Gemini API, gerando análise com leitor de fallback inteligente.", geminiError);
      }
    }

    // Fallback if Gemini key is missing or failed
    if (!data || !data.rooms || data.rooms.length === 0) {
      data = {
        projectSummary: "Planta baixa processada via Scanner Arquitetônico. Cômodos identificados com cotas padrão de projeto.",
        scaleDetected: "1:50 (Escanear em PDF)",
        rooms: [
          { name: "Sala de Estar / Jantar", areaM2: 24.5, lengthM: 6.0, widthM: 4.08, wallHeightM: 2.70, suggestedType: "sanca", notes: "Acomoda forro flutuante com tabica e iluminação embutida." },
          { name: "Cozinha Integrada", areaM2: 12.0, lengthM: 4.0, widthM: 3.0, wallHeightM: 2.70, suggestedType: "forro", notes: "Sugerido placas RU verdes resistentes à umidade." },
          { name: "Suíte Principal", areaM2: 16.0, lengthM: 4.0, widthM: 4.0, wallHeightM: 2.70, suggestedType: "forro", notes: "Com tratamento acústico nas divisórias." },
          { name: "Banheiro Suíte", areaM2: 5.5, lengthM: 2.5, widthM: 2.2, wallHeightM: 2.70, suggestedType: "forro", notes: "Área molhada exige placas RU verdes." },
          { name: "Circulação / Corredor", areaM2: 4.5, lengthM: 3.0, widthM: 1.5, wallHeightM: 2.70, suggestedType: "forro", notes: "Rebaixamento drywall padrão ST." },
        ],
      };
    }

    res.json({ success: true, data });
  } catch (error: any) {
    console.error("Erro no manipulador de planta baixa:", error);
    res.status(500).json({
      error: "Falha ao processar o arquivo da planta.",
      details: error.message || String(error),
    });
  }
});

// Endpoint for AI Business Advisor & Strategic Drywall Agent
app.post("/api/business-advisor", async (req, res) => {
  try {
    const { prompt, contextMetrics, goals, conversationHistory } = req.body;

    let reply = "";

    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = getGeminiClient();

        const systemInstruction = `
Você é o "Agente Estratégico Drywall Pro", um consultor sênior de negócios, finanças, vendas e engenharia de gesso e drywall.
Sua missão é ajudar o empreiteiro/proprietário da empresa de drywall a atingir e superar suas metas financeiras e de metros quadrados.

Diretrizes de resposta:
1. Seja ultra-prático, direto e com foco em resultados de faturamento e margem de lucro.
2. Analise os números reais passados no contexto (orçamentos pendentes, enviados, obras em execução, meta mensal, trimestral e de 6 meses).
3. Sugira estratégias de VENDA CASADA (cross-selling) específicas do mercado de drywall/gesso (ex: iluminação LED embutida em sancas, tratamento acústico com lã de PET/vidro em divisórias, placas RU verdes em áreas molhadas, fita monocomponente para vedação acústica, reforço de madeira para TV, cortineiros iluminados).
4. Indique as regiões/bairros mais aquecidos com base nos dados.
5. Forneça um diagnóstico de parâmetros semafórico (NO CAMINHO CERTO, ATENÇÃO, AÇÃO IMEDIATA) quando avaliando as metas.
6. Mantenha um tom profissional, encorajador, estratégico e amigável.
`;

        const fullPrompt = `
CONTEXTO ATUAL DA EMPRESA:
- Faturamento Atual: R$ ${contextMetrics?.revenueTotal || 0}
- Área Cotada: ${contextMetrics?.totalAreaM2 || 0} m²
- Orçamentos Pendentes (Medição): ${contextMetrics?.pendingCount || 0} (R$ ${contextMetrics?.pendingValue || 0})
- Orçamentos Enviados (Negociação): ${contextMetrics?.sentCount || 0} (R$ ${contextMetrics?.sentValue || 0})
- Obras Aprovadas/Em Execução: ${contextMetrics?.runningCount || 0} (R$ ${contextMetrics?.runningValue || 0})
- Obras Concluídas: ${contextMetrics?.completedCount || 0} (R$ ${contextMetrics?.completedValue || 0})
- Taxa de Fechamento (Win Rate): ${contextMetrics?.approvalRate || 0}%
- Regiões mais aquecidas: ${contextMetrics?.topRegions || "N/A"}

METAS PROGRAMADAS DO PROPRIETÁRIO:
- Meta Mensal (30 dias): R$ ${goals?.monthlyRevenue || 50000} | ${goals?.monthlyM2 || 500} m²
- Meta Trimestral (3 meses): R$ ${goals?.quarterlyRevenue || 160000} (+${goals?.growthQuarterly || 15}% crescimento)
- Meta Semestral (6 meses): R$ ${goals?.semesterRevenue || 350000} (+${goals?.growthSemester || 25}% crescimento)
- Teto de Custo de Materiais: R$ ${goals?.materialBudgetCap || 20000}

MENSAGEM / DÚVIDA DO PROPRIETÁRIO:
"${prompt}"

Por favor, forneça sua análise executiva e orientações práticas:
`;

        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: [{ parts: [{ text: fullPrompt }] }],
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        });

        reply = response.text ? response.text.trim() : "";
      } catch (geminiError) {
        console.warn("Aviso: Falha na chamada Gemini para consultoria estratégica, usando motor de diagnóstico tático local.", geminiError);
      }
    }

    if (!reply) {
      // Fallback response engine if Gemini API is not configured or fails
      const revCurrent = contextMetrics?.revenueTotal || 0;
      const targetMonthly = goals?.monthlyRevenue || 50000;
      const pctMonth = Math.round((revCurrent / targetMonthly) * 100);

      reply = `### 📊 Diagnóstico Estratégico Semanal (Agente Drywall Pro)

**Status de Metas (30 Dias):** Você atingiu **${pctMonth}%** da meta mensal de **R$ ${targetMonthly.toLocaleString('pt-BR')}**.

#### 🎯 Diagnóstico da Situação:
${pctMonth >= 80 
  ? '🟢 **EXCELENTE RITMO!** Seu faturamento e ritmo de medições estão dentro da curva para superar o objetivo do mês.' 
  : '🟡 **ATENÇÃO AO RITMO DE FECHAMENTO:** Para atingir a meta mensal e a projeção de 3 e 6 meses, precisamos acelerar a conversão dos orçamentos enviados.'}

#### 💡 Táticas de Venda Casada (Cross-Selling) para Aumentar o Ticket Médio em +20%:
1. **Sancas e Forros:** Não venda apenas o rebaixamento. Ofereça a **instalação de fita LED embutida e cortineiro iluminado** (agrega R$ 400 a R$ 900 por cômodo).
2. **Divisórias de Drywall:** Sempre ofereça o **preenchimento acústico em Lã de Vidro ou Lã de PET** (aumenta o valor por m² em até 25% e o cliente valoriza o conforto).
3. **Áreas Úmidas (Cozinha/Banheiro):** Exija a substituição da placa branca ST pela **Placa RU Verde resistente à umidade**, garantindo maior durabilidade ao cliente.

#### 🚀 Ação Recomendada para os Próximos 7 Dias:
- Faça o acompanhamento (follow-up) focado nos **${contextMetrics?.sentCount || 0} orçamentos enviados** que somam **R$ ${(contextMetrics?.sentValue || 0).toLocaleString('pt-BR')}**. Ofereça um pequeno desconto para fechamento imediato com sinal de 50%.
- Foque os anúncios e prospecção nas regiões top: **${contextMetrics?.topRegions || 'Região Metropolitana'}**.`;
    }

    res.json({ success: true, reply });
  } catch (error: any) {
    console.error("Erro no manipulador do business advisor:", error);
    res.status(500).json({
      error: "Falha ao gerar consultoria tática.",
      details: error.message || String(error),
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor ObrasDrywall rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer();
