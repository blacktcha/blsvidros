import React, { useState } from 'react';
import { Check, Copy, Printer, X } from 'lucide-react';
import { FINISH_COLORS } from '../data/catalogPresets';
import {
  computeQuoteLineTotal,
  type EditableGlassPrice,
  type QuoteBuilderLine,
} from '../data/projectStyles';
import { formatBRL } from '../lib/calculations';
import type { CalculatorConfig, QuoteRecord, WorkshopProfile } from '../types';
import { TechnicalBlueprintSVG } from './TechnicalBlueprintSVG';

interface Props {
  open: boolean;
  onClose: () => void;
  workshop: WorkshopProfile;
  quoteNumber: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  config: CalculatorConfig;
  quoteLines: QuoteBuilderLine[];
  glassPrices: EditableGlassPrice[];
  totalPrice: number;
  paymentTerms: string;
  notes: string;
  snapshot3dUrl: string | null;
  savedQuote?: QuoteRecord | null;
}

export const QuoteProposalModal: React.FC<Props> = ({
  open,
  onClose,
  workshop,
  quoteNumber,
  clientName,
  clientPhone,
  clientAddress,
  config,
  quoteLines,
  glassPrices,
  totalPrice,
  paymentTerms,
  notes,
  snapshot3dUrl,
}) => {
  const [copiedWa, setCopiedWa] = useState(false);

  if (!open) return null;

  const finishLabel =
    FINISH_COLORS.find((f) => f.id === config.finishColor)?.name ?? config.finishColor;

  const handleCopyWhatsApp = () => {
    const itemLines = quoteLines.map((line, i) => {
      const { areaM2, total } = computeQuoteLineTotal(line, glassPrices);
      const glassName = glassPrices.find((g) => g.id === line.glassType)?.name ?? '';
      return `${i + 1}. *${line.code}* (${line.name}) — ${line.widthMm}×${line.heightMm}mm (${areaM2.toFixed(2)}m²) · ${line.qty}un.${glassName && line.glassType !== 'sem_vidro' ? ` · ${glassName}` : ''} — *${formatBRL(total)}*`;
    });

    const msg = [
      `*ORÇAMENTO ${quoteNumber} — ${workshop.workshopName}*`,
      `Olá ${clientName || 'Cliente'}, segue a proposta personalizada:`,
      '',
      ...itemLines,
      '',
      `*Acabamento:* ${finishLabel}`,
      `*Total do Orçamento:* ${formatBRL(totalPrice)}`,
      `*Prazo de Entrega:* ${config.deliveryDays} dias úteis`,
      `*Pagamento:* ${paymentTerms}`,
      `*Garantia:* ${workshop.warrantyText}`,
      notes ? `*Obs.:* ${notes}` : '',
      '',
      `Qualquer dúvida estou à disposição! ${workshop.phone}`,
    ]
      .filter(Boolean)
      .join('\n');

    void navigator.clipboard.writeText(msg);
    setCopiedWa(true);
    window.setTimeout(() => setCopiedWa(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 overflow-y-auto p-4 sm:p-6 flex items-start justify-center">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-4xl overflow-hidden">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Proposta Comercial para o Cliente ({quoteNumber})
            </h3>
            <p className="text-xs text-slate-500">
              Apresentação limpa com itens, medidas, desenho técnico e opção de 3D.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {copiedWa ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedWa ? 'Copiado para WhatsApp!' : 'Copiar p/ WhatsApp'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir / Salvar PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 hover:text-slate-900"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="print-sheet p-8 space-y-6 bg-white text-slate-900">
          <div className="flex flex-wrap justify-between items-start gap-4 border-b-2 border-slate-900 pb-5">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{workshop.workshopName}</h1>
              <div className="text-xs text-slate-600 mt-1 space-x-2">
                {workshop.ownerName && <span>Resp.: {workshop.ownerName}</span>}
                {workshop.phone && <span>· {workshop.phone}</span>}
                {workshop.city && (
                  <span>
                    · {workshop.city}/{workshop.state}
                  </span>
                )}
              </div>
              {workshop.document && (
                <div className="text-xs font-mono text-slate-500 mt-0.5">
                  CPF/CNPJ: {workshop.document}
                </div>
              )}
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-wider text-slate-500">Orçamento</div>
              <div className="text-xl font-bold font-mono text-amber-700">{quoteNumber}</div>
              <div className="text-xs text-slate-500 mt-0.5">
                Emissão: {new Date().toLocaleDateString('pt-BR')} · Validade: 10 dias
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
            <div>
              <div className="text-xs text-slate-500">Cliente</div>
              <div className="font-semibold text-slate-900">{clientName || 'Cliente à definir'}</div>
              {clientPhone && <div className="text-xs font-mono text-slate-600">{clientPhone}</div>}
            </div>
            <div>
              <div className="text-xs text-slate-500">Local da Obra / Instalação</div>
              <div className="text-slate-800">{clientAddress || 'Endereço não informado'}</div>
            </div>
          </div>

          {/* Items Table */}
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">
              Itens do Orçamento ({quoteLines.length})
            </h2>
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="p-3 font-semibold">Código / Projeto</th>
                    <th className="p-3 font-semibold">Medidas (L × A)</th>
                    <th className="p-3 font-semibold text-right">Qtd</th>
                    <th className="p-3 font-semibold text-right">Área</th>
                    <th className="p-3 font-semibold text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {quoteLines.map((line) => {
                    const { areaM2, total } = computeQuoteLineTotal(line, glassPrices);
                    const gName =
                      glassPrices.find((g) => g.id === line.glassType)?.name ?? '';
                    return (
                      <tr key={line.uid}>
                        <td className="p-3">
                          <div className="font-semibold text-slate-900">
                            {line.code} · {line.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {line.glassType !== 'sem_vidro' ? gName : `Pintura ${finishLabel}`}
                          </div>
                        </td>
                        <td className="p-3 font-mono text-slate-700">
                          {line.widthMm} × {line.heightMm} mm
                        </td>
                        <td className="p-3 text-right font-mono">{line.qty}</td>
                        <td className="p-3 text-right font-mono">
                          {areaM2.toFixed(2).replace('.', ',')} m²
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">
                          {formatBRL(total)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div
            className={`grid gap-4 ${
              config.include3dInQuote && snapshot3dUrl ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <div>
              <div className="text-xs font-medium text-slate-500 mb-1.5">Desenho Técnico Principal</div>
              <TechnicalBlueprintSVG config={config} compact />
            </div>
            {config.include3dInQuote && snapshot3dUrl && (
              <div>
                <div className="text-xs font-medium text-slate-500 mb-1.5">
                  Perspectiva 3D Ilustrativa da Obra
                </div>
                <img
                  src={snapshot3dUrl}
                  alt="Perspectiva 3D do projeto"
                  referrerPolicy="no-referrer"
                  className="w-full h-40 object-cover rounded-lg border border-slate-200"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
            <div className="sm:col-span-7 border border-slate-200 rounded-xl p-4 space-y-2 text-xs text-slate-700">
              <div>
                <span className="font-semibold text-slate-900">Prazo de Fabricação e Instalação:</span>{' '}
                {config.deliveryDays} dias úteis após aprovação e medição final.
              </div>
              <div>
                <span className="font-semibold text-slate-900">Condições de Pagamento:</span>{' '}
                {paymentTerms}
              </div>
              <div>
                <span className="font-semibold text-slate-900">Garantia:</span> {workshop.warrantyText}
              </div>
              {notes && (
                <div>
                  <span className="font-semibold text-slate-900">Observações:</span> {notes}
                </div>
              )}
            </div>
            <div className="sm:col-span-5 bg-slate-900 text-white rounded-xl p-5 flex flex-col justify-center items-end">
              <div className="text-xs text-slate-400">Total do Orçamento</div>
              <div className="text-3xl font-bold font-mono text-amber-400 mt-1">
                {formatBRL(totalPrice)}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-wrap justify-between gap-6 text-xs text-slate-500">
            <div>
              ________________________________________
              <br />
              {workshop.workshopName}
            </div>
            <div>
              ________________________________________
              <br />
              De acordo: {clientName || 'Cliente'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
