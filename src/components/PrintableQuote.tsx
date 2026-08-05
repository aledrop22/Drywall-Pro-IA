import React, { useRef, useState } from 'react';
import { Quote, UserSession } from '../types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { 
  Printer, 
  MessageSquare, 
  X, 
  HardHat, 
  CheckCircle, 
  Phone, 
  MapPin, 
  Building,
  Calendar,
  Sparkles,
  FileText,
  Download,
  Mail,
  Send,
  Share2,
  FileDown,
  Layers
} from 'lucide-react';

interface PrintableQuoteProps {
  quote: Quote;
  userSession: UserSession;
  onClose: () => void;
}

export const PrintableQuote: React.FC<PrintableQuoteProps> = ({
  quote,
  userSession,
  onClose,
}) => {
  const documentRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [copiedNote, setCopiedNote] = useState<string | null>(null);
  const [showBlueprintsInPdf, setShowBlueprintsInPdf] = useState(true);

  const handlePrint = () => {
    window.print();
  };

  const generatePdfBlobOrDownload = async (shouldDownload = true) => {
    if (!documentRef.current) return null;
    setIsGeneratingPdf(true);

    try {
      const element = documentRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // High resolution
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

      const fileName = `Proposta_Drywall_${quote.code}.pdf`;

      if (shouldDownload) {
        pdf.save(fileName);
      }

      return pdf.output('blob');
    } catch (err) {
      console.error('Erro ao gerar arquivo PDF:', err);
      alert('Não foi possível gerar o arquivo PDF automaticamente. Tente a opção "Imprimir / Salvar PDF".');
      return null;
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const getWhatsAppMessageText = () => {
    let msg = `*PROPOSTA COMERCIAL DE DRYWALL E GESSO*\n`;
    msg += `*${userSession.companyName}*\n`;
    msg += `-----------------------------------\n`;
    msg += `*Orçamento:* ${quote.code}\n`;
    msg += `*Cliente:* ${quote.clientName}\n`;
    msg += `*Endereço:* ${quote.address}\n\n`;
    msg += `*RESUMO DOS CÔMODOS E MEDIÇÃO:*\n`;

    quote.rooms.forEach((r) => {
      msg += `• *${r.name}*: ${r.lengthM}m x ${r.widthM}m (${r.areaM2} m²) - ${r.calculatedPlacasCount} placas ${r.placaType}\n`;
    });

    msg += `\n*Área Total Medida:* ${quote.totalAreaM2} m²\n`;
    msg += `*Tempo Estimado:* ${quote.laborHoursTotal} horas de execução\n`;
    msg += `*VALOR TOTAL:* R$ ${quote.totalFinalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
    msg += `*Condições:* ${quote.paymentTerms || '50% sinal e 50% na entrega'}\n\n`;
    msg += `Fico à disposição para dúvidas e agendamento do início da obra!`;

    return msg;
  };

  // WhatsApp Option 1: Send formatted summary text
  const handleShareWhatsAppText = () => {
    const cleanPhone = quote.clientPhone.replace(/\D/g, '');
    const text = getWhatsAppMessageText();
    window.open(`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  // WhatsApp Option 2: Download PDF file & open WhatsApp ready to attach
  const handleShareWhatsAppPdfFile = async () => {
    await generatePdfBlobOrDownload(true);
    const cleanPhone = quote.clientPhone.replace(/\D/g, '');
    const introMsg = `Olá ${quote.clientName}! Segue em anexo a nossa Proposta Comercial oficial em PDF referente ao orçamento *${quote.code}* da sua obra (${quote.title}).\n\nFico à disposição!`;
    
    setCopiedNote('Arquivo PDF baixado! Abrindo WhatsApp para você anexar o documento...');
    setTimeout(() => setCopiedNote(null), 5000);

    window.open(`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(introMsg)}`, '_blank');
  };

  // Option 3: Send by E-mail
  const handleSendEmail = () => {
    const subject = `Proposta Comercial de Drywall ${quote.code} - ${userSession.companyName}`;
    const body = getWhatsAppMessageText();
    const mailToUrl = `mailto:${quote.clientEmail || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailToUrl, '_blank');
  };

  // Option 4: Send by Telegram
  const handleSendTelegram = () => {
    const text = getWhatsAppMessageText();
    window.open(`https://t.me/share/url?url=${encodeURIComponent('https://obrasdrywall.com.br')}&text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl text-slate-900 my-auto overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Top Control Bar (Hidden on print) */}
        <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-600" />
            <div>
              <span className="font-bold text-sm text-slate-900 block leading-tight">Proposta Comercial PDF</span>
              <span className="text-[11px] text-slate-500">Escolha o canal para enviar em PDF ou Texto ao cliente</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            
            {/* WhatsApp Text Button */}
            <button
              onClick={handleShareWhatsAppText}
              className="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all"
              title="Enviar mensagem rápida de texto no WhatsApp"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Whats (Texto)</span>
            </button>

            {/* WhatsApp PDF File Button */}
            <button
              onClick={handleShareWhatsAppPdfFile}
              disabled={isGeneratingPdf}
              className="py-2 px-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all"
              title="Baixar arquivo PDF e abrir WhatsApp para anexar"
            >
              <FileDown className="w-4 h-4 text-emerald-300" />
              <span>Whats (Arquivo PDF)</span>
            </button>

            {/* Email Button */}
            <button
              onClick={handleSendEmail}
              className="py-2 px-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all"
              title="Enviar por E-mail"
            >
              <Mail className="w-4 h-4 text-blue-300" />
              <span>E-mail</span>
            </button>

            {/* Telegram Button */}
            <button
              onClick={handleSendTelegram}
              className="py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all"
              title="Enviar via Telegram"
            >
              <Send className="w-4 h-4" />
              <span>Telegram</span>
            </button>

            {/* Toggle Blueprints on Proposal */}
            <button
              onClick={() => setShowBlueprintsInPdf(!showBlueprintsInPdf)}
              className={`py-2 px-3 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all ${
                showBlueprintsInPdf
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>{showBlueprintsInPdf ? 'Planta 2D Inclusa' : '+ Incluir Desenho 2D Placas'}</span>
            </button>

            {/* Download PDF Direct */}
            <button
              onClick={() => generatePdfBlobOrDownload(true)}
              disabled={isGeneratingPdf}
              className="py-2 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Baixar PDF</span>
            </button>

            {/* Native Print */}
            <button
              onClick={handlePrint}
              className="py-2 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1 transition-all"
              title="Imprimir ou salvar via impressora do navegador"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {copiedNote && (
          <div className="px-6 py-2 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{copiedNote}</span>
          </div>
        )}

        {/* Printable Proposal Document Body */}
        <div className="p-8 bg-white text-slate-900 overflow-y-auto flex-1 font-sans space-y-6 print:p-0 print:overflow-visible">
          
          <div ref={documentRef} className="p-6 bg-white space-y-6">
            
            {/* Header Paper */}
            <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-slate-900 text-amber-400 rounded-xl">
                  <HardHat className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                    {userSession.companyName}
                  </h1>
                  <p className="text-xs text-slate-600">
                    Especialistas em Drywall, Gesso, Forros e Divisórias
                  </p>
                  <p className="text-xs text-slate-600 font-semibold">
                    Contato: {userSession.phone} | {userSession.email}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-bold text-amber-600 uppercase">Proposta Comercial</div>
                <div className="text-lg font-black text-slate-900 font-mono">{quote.code}</div>
                <div className="text-xs text-slate-500">Data: {quote.createdAt}</div>
              </div>
            </div>

            {/* Client & Project Details Box */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div>
                <div className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1">
                  Dados do Cliente
                </div>
                <div className="font-bold text-sm text-slate-900">{quote.clientName}</div>
                <div className="text-slate-700">Telefone: {quote.clientPhone}</div>
                {quote.clientEmail && <div className="text-slate-700">E-mail: {quote.clientEmail}</div>}
              </div>

              <div>
                <div className="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1">
                  Localização da Obra
                </div>
                <div className="font-bold text-slate-900">{quote.title}</div>
                <div className="text-slate-700">{quote.address}</div>
                <div className="text-slate-700">{quote.city}</div>
              </div>
            </div>

            {/* Rooms and Materials Table */}
            <div className="space-y-3">
              <h3 className="font-bold text-sm uppercase text-slate-800 border-b border-slate-200 pb-1">
                Detalhamento de Cômodos e Medição
              </h3>

              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold">
                    <th className="py-2.5 px-3">Ambiente / Cômodo</th>
                    <th className="py-2.5 px-3">Tipo de Serviço</th>
                    <th className="py-2.5 px-3 text-center">Dimensões (m)</th>
                    <th className="py-2.5 px-3 text-center">Área (m²)</th>
                    <th className="py-2.5 px-3 text-center">Qtd. Placas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {quote.rooms.map((room, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {room.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {room.serviceType === 'parede_divisoria' ? 'Divisória Drywall' : 'Forro Rebaixado'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono">
                        {room.lengthM}m x {room.widthM}m
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-slate-900 font-mono">
                        {room.areaM2} m²
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-amber-700 font-mono">
                        {room.calculatedPlacasCount} ({room.placaType})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Visual 2D Board Blueprints Page/Section */}
            {showBlueprintsInPdf && (
              <div className="space-y-4 pt-2 page-break-before">
                <h3 className="font-bold text-sm uppercase text-slate-800 border-b-2 border-slate-900 pb-1 flex items-center justify-between">
                  <span>Plantas Técnicas de Paginação de Placas e Perfis (2D / 3D)</span>
                  <span className="text-[10px] text-slate-500 font-normal">Norma ABNT NBR 15758</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {quote.rooms.map((room, rIdx) => {
                    const rL = room.lengthM || 4.0;
                    const rW = room.widthM || 3.5;
                    const rbw = room.placaWidthM || 1.20;
                    const rbl = room.placaLengthM || 2.40;
                    const rCols = Math.max(1, Math.ceil(rW / rbw));
                    const rRows = Math.max(1, Math.ceil(rL / rbl));

                    return (
                      <div key={rIdx} className="p-3 bg-slate-50 border border-slate-300 rounded-xl space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                          <span>{rIdx + 1}. {room.name}</span>
                          <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                            {rL}m x {rW}m ({room.areaM2}m²)
                          </span>
                        </div>

                        {/* Mini SVG Board Layout */}
                        <div className="bg-white p-2 border border-slate-200 rounded-lg flex justify-center">
                          <svg viewBox={`0 0 ${rW * 60 + 30} ${rL * 60 + 30}`} className="w-full h-auto max-h-40">
                            <rect x="15" y="15" width={rW * 50} height={rL * 50} fill="#f8fafc" stroke="#334155" strokeWidth="2" rx="2" />
                            {Array.from({ length: rRows }).map((_, row) => (
                              Array.from({ length: rCols }).map((_, col) => {
                                const bx = 15 + col * (rbw * 50);
                                const by = 15 + row * (rbl * 50);
                                const bwPx = Math.min(rW * 50 - col * (rbw * 50), rbw * 50);
                                const bhPx = Math.min(rL * 50 - row * (rbl * 50), rbl * 50);

                                return (
                                  <rect
                                    key={`r_${row}_${col}`}
                                    x={bx + 1}
                                    y={by + 1}
                                    width={Math.max(5, bwPx - 2)}
                                    height={Math.max(5, bhPx - 2)}
                                    fill={room.placaType === 'RU' ? '#d1fae5' : room.placaType === 'RF' ? '#ffe4e6' : '#e2e8f0'}
                                    stroke="#64748b"
                                    strokeWidth="1"
                                    rx="1"
                                  />
                                );
                              })
                            ))}
                            {/* F47 Profile lines */}
                            {Array.from({ length: Math.floor(rL / 0.60) + 1 }).map((_, pIdx) => (
                              <line
                                key={`pf_${pIdx}`}
                                x1="15"
                                y1={15 + pIdx * 30}
                                x2={15 + rW * 50}
                                y2={15 + pIdx * 30}
                                stroke="#6366f1"
                                strokeWidth="1"
                                strokeDasharray="3,2"
                              />
                            ))}
                          </svg>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-600 font-semibold pt-1">
                          <span>Placas: <strong>{room.calculatedPlacasCount} un ({room.placaType})</strong></span>
                          <span>Perfis F47: <strong>~{Math.round((Math.floor(rL / 0.60) + 1) * rW)}m</strong></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Aggregated Total Materials List */}
            <div className="space-y-2">
              <h3 className="font-bold text-sm uppercase text-slate-800 border-b border-slate-200 pb-1">
                Resumo Consolidado de Insumos Inclusos
              </h3>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  • Placas Drywall e Cimentícias especificadas por ambiente
                  <br />• Perfilaria metálica reforçada (F530, Tabicas e Cantoneiras)
                  <br />• Sistema de tirantes com regulador e ancoragem laje
                </div>
                <div>
                  • Parafusos autorroscantes GN25 / TA25 e buchas nylon
                  <br />• Tratamento de juntas com Massa e Fita Microperfurada ABNT
                  <br />• Mão de obra qualificada e limpeza do local após a obra
                </div>
              </div>
            </div>

            {/* Financial Summary Box */}
            <div className="p-4 bg-amber-50 border-2 border-amber-400 rounded-xl flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-amber-900 uppercase">Área Total Medida: {quote.totalAreaM2} m²</div>
                <div className="text-xs text-slate-600 font-semibold">Tempo de execução estimado: {quote.laborHoursTotal} horas</div>
                <div className="text-xs text-slate-600">Condições: {quote.paymentTerms || '50% de sinal e 50% na conclusão'}</div>
              </div>

              <div className="text-right">
                <div className="text-xs font-bold text-slate-500 uppercase">VALOR TOTAL DA PROPOSTA</div>
                <div className="text-2xl font-black text-amber-700 font-mono">
                  R$ {quote.totalFinalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            {/* Signatures Footer */}
            <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs">
              <div>
                <div className="border-t border-slate-400 pt-1 font-bold text-slate-800">{userSession.companyName}</div>
                <div className="text-slate-500">Responsável Técnico / Instalador</div>
              </div>

              <div>
                <div className="border-t border-slate-400 pt-1 font-bold text-slate-800">{quote.clientName}</div>
                <div className="text-slate-500">Aceite do Cliente</div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
