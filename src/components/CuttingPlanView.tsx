import React, { useState } from 'react';
import { Copy, Layers, Printer, Scissors } from 'lucide-react';
import { GLASS_OPTIONS } from '../data/catalogPresets';
import type { CalculationResult } from '../lib/calculations';
import type { CalculatorConfig } from '../types';
import { TechnicalBlueprintSVG } from './TechnicalBlueprintSVG';

interface Props {
  mode: 'plano_corte' | 'tempera';
  config: CalculatorConfig;
  calc: CalculationResult;
}

export const CuttingPlanView: React.FC<Props> = ({ mode, config, calc }) => {
  const [copiedTempera, setCopiedTempera] = useState(false);

  const avgUtilization =
    calc.barAllocations.length > 0
      ? Math.round(
          calc.barAllocations.reduce((acc, b) => acc + b.utilizationPct, 0) /
            calc.barAllocations.length,
        )
      : 0;

  const totalWasteMm = calc.barAllocations.reduce((acc, b) => acc + b.wasteMm, 0);

  const handleCopyTemperaText = () => {
    const lines = [
      `PEDIDO PARA TÊMPERA — ${config.title}`,
      `Vão do Projeto: ${Math.round(config.widthM * 1000)} x ${Math.round(config.heightM * 1000)} mm`,
      '',
      ...calc.temperaSheets.map((s, idx) => {
        const gName = GLASS_OPTIONS.find((g) => g.id === s.glassType)?.name ?? 'Temperado';
        return `${idx + 1}. ${s.label} — ${s.qty} pç(s) | Corte: ${s.cutWidthMm} x ${s.cutHeightMm} mm | ${gName} | ${s.edgeFinish} | Obs: ${s.hardwareNotes}`;
      }),
    ];
    void navigator.clipboard.writeText(lines.join('\n'));
    setCopiedTempera(true);
    window.setTimeout(() => setCopiedTempera(false), 2500);
  };

  if (mode === 'tempera') {
    return (
      <div className="space-y-6">
        <div className="no-print flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Projeto Técnico para Fornecedor de Têmpera
            </h2>
            <p className="text-sm text-slate-500">
              Medidas exatas de corte com folgas de têmpera descontadas, espessura e furação de ferragens.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyTemperaText}
              className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedTempera ? 'Copiado para WhatsApp!' : 'Copiar Pedido p/ Têmpera'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir Ficha de Têmpera
            </button>
          </div>
        </div>

        <div className="print-sheet bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <div className="text-xs font-medium text-slate-500">Ficha Técnica de Vidro Temperado</div>
              <h3 className="text-xl font-bold text-slate-900">{config.title}</h3>
              <p className="text-sm text-slate-600 font-mono">
                Vão Total: {Math.round(config.widthM * 1000)} mm × {Math.round(config.heightM * 1000)} mm
              </p>
            </div>
            <div className="text-right text-xs text-slate-500 font-mono">
              <div>Norma NBR 14698 (Vidro de Segurança)</div>
              <div>Data: {new Date().toLocaleDateString('pt-BR')}</div>
            </div>
          </div>

          {calc.temperaSheets.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-2">
              <Layers className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="text-sm font-medium text-slate-800">
                A tipologia atual ({config.title}) não possui lâminas de vidro temperado configuradas.
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Selecione uma tipologia com vidro na Calculadora (ex: Guarda-Corpo Aço + Vidro, Janela de Correr, Box Temperado ou Porta Pivotante) para gerar a ficha com folgas automáticas de têmpera.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <TechnicalBlueprintSVG config={config} compact />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Total de Peças de Vidro</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {calc.temperaSheets.reduce((a, s) => a + s.qty, 0)} un.
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Área Total de Têmpera</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {calc.temperaSheets.reduce((a, s) => a + s.areaM2, 0).toFixed(2)} m²
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">Peso Estimado Total</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {calc.temperaSheets.reduce((a, s) => a + s.weightKg, 0).toFixed(1)} kg
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500">Observação Padrão</span>
                    <span className="text-xs text-slate-700 font-medium">
                      Conferir esquadro e prumo antes da têmpera
                    </span>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="p-2.5 font-semibold">Peça</th>
                      <th className="p-2.5 font-semibold">Vidro / Espessura</th>
                      <th className="p-2.5 font-semibold text-right">Vão (mm)</th>
                      <th className="p-2.5 font-semibold text-right">Corte Final (mm)</th>
                      <th className="p-2.5 font-semibold text-right">Qtd</th>
                      <th className="p-2.5 font-semibold text-right">Área / Peso</th>
                      <th className="p-2.5 font-semibold">Furações, Recortes e Lapidação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {calc.temperaSheets.map((s) => {
                      const gOpt = GLASS_OPTIONS.find((g) => g.id === s.glassType);
                      return (
                        <tr key={s.id}>
                          <td className="p-2.5 font-semibold text-slate-900">{s.label}</td>
                          <td className="p-2.5 text-slate-700">{gOpt?.name ?? `${s.thicknessMm}mm`}</td>
                          <td className="p-2.5 text-right font-mono text-slate-500">
                            {s.openingWidthMm} × {s.openingHeightMm}
                          </td>
                          <td className="p-2.5 text-right font-mono font-bold text-sky-700">
                            {s.cutWidthMm} × {s.cutHeightMm}
                          </td>
                          <td className="p-2.5 text-right font-mono font-semibold">{s.qty}</td>
                          <td className="p-2.5 text-right font-mono text-slate-700">
                            {s.areaM2} m² · {s.weightKg} kg
                          </td>
                          <td className="p-2.5 text-slate-700">
                            <div>{s.hardwareNotes}</div>
                            <div className="text-[11px] text-slate-400">{s.edgeFinish}</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Plano de Corte Otimizado (Barras de 6.000 mm)
          </h2>
          <p className="text-sm text-slate-500">
            Lista de cortes com ângulos de esquadria (45° / 90°) e distribuição por barra para reduzir retalhos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Printer className="w-3.5 h-3.5" />
          Imprimir Plano de Corte
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total de Barras (6m)</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{calc.totalBars6m}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Aproveitamento Médio</div>
          <div className="text-2xl font-bold font-mono text-emerald-700 mt-1">{avgUtilization}%</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Sobra / Retalhos Totais</div>
          <div className="text-2xl font-bold font-mono text-amber-700 mt-1">
            {(totalWasteMm / 1000).toFixed(2)} m
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Peso Estimado em Aço</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {calc.estimatedSteelWeightKg} kg
          </div>
        </div>
      </div>

      <div className="print-sheet space-y-6">
        {/* Piece List Table */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Lista de Peças para Serra de Corte — {config.title}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                  <th className="p-2.5 font-semibold">Perfil</th>
                  <th className="p-2.5 font-semibold">Função na Estrutura</th>
                  <th className="p-2.5 font-semibold text-right">Comprimento (mm)</th>
                  <th className="p-2.5 font-semibold text-right">Qtd</th>
                  <th className="p-2.5 font-semibold text-center">Ângulos Esq. / Dir.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {calc.cutPieces.map((p) => (
                  <tr key={p.id}>
                    <td className="p-2.5 font-medium text-slate-900">{p.profileName}</td>
                    <td className="p-2.5 text-slate-600">{p.role}</td>
                    <td className="p-2.5 text-right font-mono font-semibold text-slate-900">
                      {p.lengthMm} mm
                    </td>
                    <td className="p-2.5 text-right font-mono">{p.qty}</td>
                    <td className="p-2.5 text-center font-mono text-slate-700">
                      {p.angleLeft}° / {p.angleRight}°
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visual Bar-by-Bar Nesting */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Otimização Barra por Barra (6.000 mm · perda de disco 3mm)
          </h3>
          <div className="space-y-3">
            {calc.barAllocations.map((bar) => (
              <div key={bar.barIndex} className="border border-slate-200 rounded-lg p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-semibold text-slate-900">
                    Barra #{bar.barIndex} · <span className="text-slate-600">{bar.profileName}</span>
                  </div>
                  <div className="font-mono text-slate-600">
                    Uso: {bar.usedMm} mm ({bar.utilizationPct}%) · Sobra:{' '}
                    <span className="text-amber-700 font-semibold">{bar.wasteMm} mm</span>
                  </div>
                </div>
                <div className="w-full h-7 bg-slate-100 rounded border border-slate-200 flex overflow-hidden">
                  {bar.cuts.map((c, idx) => {
                    const widthPct = (c.lengthMm / bar.barLengthMm) * 100;
                    return (
                      <div
                        key={idx}
                        style={{ width: `${widthPct}%` }}
                        title={`${c.role}: ${c.lengthMm}mm (${c.angleLeft}°/${c.angleRight}°)`}
                        className="h-full bg-slate-800 border-r border-white text-white text-[10px] font-mono flex items-center justify-center px-1 truncate"
                      >
                        {c.lengthMm}mm
                      </div>
                    );
                  })}
                  {bar.wasteMm > 0 && (
                    <div
                      style={{ width: `${(bar.wasteMm / bar.barLengthMm) * 100}%` }}
                      className="h-full bg-amber-100 text-amber-800 text-[10px] font-mono flex items-center justify-center px-1 truncate"
                    >
                      {bar.wasteMm}mm
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
