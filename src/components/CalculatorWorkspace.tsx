import React, { useState } from 'react';
import {
  Box,
  Calculator,
  Edit3,
  Layers,
  Plus,
  Save,
  Scissors,
  Send,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { FINISH_COLORS, TYPOLOGY_PRESETS } from '../data/catalogPresets';
import {
  computeQuoteLineTotal,
  PROJECT_CATEGORIES,
  type EditableGlassPrice,
  type ProjectCategoryId,
  type ProjectStyleTemplate,
  type QuoteBuilderLine,
} from '../data/projectStyles';
import { formatBRL, type CalculationResult } from '../lib/calculations';
import type {
  AppSection,
  CalculatorConfig,
  ClientRecord,
  GlassTypeId,
  TypologyId,
} from '../types';
import { ProjectTypePicker } from './ProjectTypePicker';
import { TechnicalBlueprintSVG } from './TechnicalBlueprintSVG';

interface Props {
  config: CalculatorConfig;
  setConfig: React.Dispatch<React.SetStateAction<CalculatorConfig>>;
  calc: CalculationResult;
  clients: ClientRecord[];
  selectedClientName: string;
  setSelectedClientName: (v: string) => void;
  selectedClientPhone: string;
  setSelectedClientPhone: (v: string) => void;
  selectedClientAddress: string;
  setSelectedClientAddress: (v: string) => void;
  paymentTerms: string;
  setPaymentTerms: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
  editingQuoteId: string | null;
  saving: boolean;
  onSaveQuote: () => void;
  onOpenProposal: () => void;
  onNavigate: (section: AppSection) => void;
  // Multi-item & editable glass/styles
  quoteLines: QuoteBuilderLine[];
  setQuoteLines: React.Dispatch<React.SetStateAction<QuoteBuilderLine[]>>;
  activeLineUid: string;
  setActiveLineUid: (uid: string) => void;
  projectStyles: ProjectStyleTemplate[];
  setProjectStyles: React.Dispatch<React.SetStateAction<ProjectStyleTemplate[]>>;
  glassPrices: EditableGlassPrice[];
  setGlassPrices: React.Dispatch<React.SetStateAction<EditableGlassPrice[]>>;
  showProjectPicker?: boolean;
  onChangeShowProjectPicker?: (v: boolean) => void;
}

const StyleMiniPreview: React.FC<{ typology: TypologyId; code: string }> = ({
  typology,
  code,
}) => {
  const isBox = typology === 'box_temperado';
  const isWindow = typology === 'janela_vidro_esquadria';
  const isDoor = typology === 'porta_pivotante_vidro' || typology === 'portao_social';
  const isRailing = typology === 'guarda_corpo_vidro' || typology === 'corrimao_aco';

  return (
    <div className="w-16 h-16 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden">
      <svg viewBox="0 0 64 64" className="w-14 h-14">
        {isWindow && (
          <>
            <rect x="8" y="14" width="48" height="36" fill="#dbeafe" stroke="#475569" strokeWidth="2" />
            <line x1="32" y1="14" x2="32" y2="50" stroke="#475569" strokeWidth="2" />
            {code.includes('BF') && (
              <line x1="8" y1="24" x2="56" y2="24" stroke="#64748b" strokeWidth="1.5" />
            )}
          </>
        )}
        {isBox && (
          <>
            <rect x="10" y="8" width="44" height="48" fill="#dbeafe" stroke="#475569" strokeWidth="2" />
            <line x1="32" y1="8" x2="32" y2="56" stroke="#475569" strokeWidth="2" />
            <text x="21" y="34" fontSize="8" textAnchor="middle" fill="#334155" fontFamily="monospace">
              F2
            </text>
            <text x="43" y="34" fontSize="8" textAnchor="middle" fill="#334155" fontFamily="monospace">
              F1
            </text>
          </>
        )}
        {isDoor && (
          <>
            <rect x="18" y="6" width="28" height="52" fill="#dbeafe" stroke="#334155" strokeWidth="2" />
            <line x1="41" y1="26" x2="41" y2="38" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {isRailing && (
          <>
            <rect x="8" y="20" width="48" height="28" fill="#dbeafe" stroke="#334155" strokeWidth="2" />
            <line x1="24" y1="20" x2="24" y2="52" stroke="#334155" strokeWidth="2" />
            <line x1="40" y1="20" x2="40" y2="52" stroke="#334155" strokeWidth="2" />
          </>
        )}
        {!isWindow && !isBox && !isDoor && !isRailing && (
          <>
            <rect x="8" y="14" width="48" height="38" fill="#e2e8f0" stroke="#1e293b" strokeWidth="2.2" />
            <line x1="18" y1="14" x2="18" y2="52" stroke="#475569" strokeWidth="1.5" />
            <line x1="28" y1="14" x2="28" y2="52" stroke="#475569" strokeWidth="1.5" />
            <line x1="38" y1="14" x2="38" y2="52" stroke="#475569" strokeWidth="1.5" />
            <line x1="48" y1="14" x2="48" y2="52" stroke="#475569" strokeWidth="1.5" />
          </>
        )}
      </svg>
    </div>
  );
};

export const CalculatorWorkspace: React.FC<Props> = ({
  config,
  setConfig,
  calc,
  clients,
  selectedClientName,
  setSelectedClientName,
  selectedClientPhone,
  setSelectedClientPhone,
  selectedClientAddress,
  setSelectedClientAddress,
  paymentTerms,
  setPaymentTerms,
  notes,
  setNotes,
  editingQuoteId,
  saving,
  onSaveQuote,
  onOpenProposal,
  onNavigate,
  quoteLines,
  setQuoteLines,
  activeLineUid,
  setActiveLineUid,
  projectStyles,
  setProjectStyles,
  glassPrices,
  setGlassPrices,
  showProjectPicker = false,
  onChangeShowProjectPicker,
}) => {
  const [selectedStyleToAdd, setSelectedStyleToAdd] = useState(projectStyles[0]?.id ?? 'j2bf-8mm');
  const [editingLineUid, setEditingLineUid] = useState<string | null>(null);
  const [showPriceEditor, setShowPriceEditor] = useState(false);
  const [localPickerOpen, setLocalPickerOpen] = useState(false);

  const isPickerOpen = onChangeShowProjectPicker ? showProjectPicker : localPickerOpen;
  const setPickerOpen = (open: boolean) => {
    if (onChangeShowProjectPicker) {
      onChangeShowProjectPicker(open);
    } else {
      setLocalPickerOpen(open);
    }
  };

  // Add new custom project style form
  const [newStyleCode, setNewStyleCode] = useState('');
  const [newStyleName, setNewStyleName] = useState('');
  const [newStylePriceM2, setNewStylePriceM2] = useState(480);
  const [newStyleTypology, setNewStyleTypology] = useState<TypologyId>('janela_vidro_esquadria');
  const [newStyleCategory, setNewStyleCategory] = useState<ProjectCategoryId>('janela');

  const selectLineForTechnicalView = (line: QuoteBuilderLine) => {
    setActiveLineUid(line.uid);
    const preset = TYPOLOGY_PRESETS.find((t) => t.id === line.typology);
    setConfig((prev) => ({
      ...prev,
      typology: line.typology,
      title: `${line.code} · ${line.name}`,
      widthM: Math.max(0.3, line.widthMm / 1000),
      heightM: Math.max(0.3, line.heightMm / 1000),
      glassType: line.glassType,
      infillMode:
        line.glassType !== 'sem_vidro'
          ? 'vidro_temperado'
          : preset?.defaultInfill ?? prev.infillMode,
    }));
  };

  const handleAddLine = (styleId: string) => {
    const style = projectStyles.find((s) => s.id === styleId) ?? projectStyles[0];
    if (!style) return;
    const newLine: QuoteBuilderLine = {
      uid: `line_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      styleId: style.id,
      code: style.code,
      name: style.name,
      subtitle: style.subtitle,
      typology: style.typology,
      widthMm: style.defaultWidthMm,
      heightMm: style.defaultHeightMm,
      qty: 1,
      glassType: style.defaultGlassType,
      pricePerM2: style.pricePerM2,
      manualTotalOverride: null,
    };
    setQuoteLines((prev) => [...prev, newLine]);
    selectLineForTechnicalView(newLine);
  };

  const updateLine = (uid: string, patch: Partial<QuoteBuilderLine>) => {
    setQuoteLines((prev) =>
      prev.map((l) => {
        if (l.uid !== uid) return l;
        const updated = { ...l, ...patch };
        if (l.uid === activeLineUid) {
          setConfig((cfg) => ({
            ...cfg,
            widthM: Math.max(0.3, updated.widthMm / 1000),
            heightM: Math.max(0.3, updated.heightMm / 1000),
            glassType: updated.glassType,
            title: `${updated.code} · ${updated.name}`,
          }));
        }
        return updated;
      }),
    );
  };

  const removeLine = (uid: string) => {
    setQuoteLines((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((l) => l.uid !== uid);
      if (uid === activeLineUid && next[0]) {
        selectLineForTechnicalView(next[0]);
      }
      return next;
    });
  };

  const totalQuoteItemsSum = quoteLines.reduce((acc, line) => {
    return acc + computeQuoteLineTotal(line, glassPrices).total;
  }, 0);

  const handleSelectClient = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    setSelectedClientName(client.name);
    setSelectedClientPhone(client.phone);
    setSelectedClientAddress([client.address, client.city].filter(Boolean).join(' - '));
  };

  const handleAddCustomStyle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStyleCode.trim() || !newStyleName.trim()) return;
    const created: ProjectStyleTemplate = {
      id: `custom_${Date.now()}`,
      code: newStyleCode.trim().toUpperCase(),
      name: newStyleName.trim(),
      subtitle: 'Estilo personalizado da oficina',
      category: newStyleCategory,
      typology: newStyleTypology,
      defaultWidthMm: 1200,
      defaultHeightMm: 1500,
      pricePerM2: Number(newStylePriceM2) || 400,
      defaultGlassType: newStyleTypology === 'cobertura_metalica' || newStyleTypology === 'portao_deslizante' ? 'sem_vidro' : 'incolor_8mm',
      kind: 'misto',
    };
    setProjectStyles((prev) => [created, ...prev]);
    setSelectedStyleToAdd(created.id);
    setNewStyleCode('');
    setNewStyleName('');
  };

  if (isPickerOpen) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <ProjectTypePicker
          projectStyles={projectStyles}
          onPickStyle={(style) => {
            handleAddLine(style.id);
            setPickerOpen(false);
          }}
          onCancel={quoteLines.length > 0 ? () => setPickerOpen(false) : undefined}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {editingQuoteId ? 'Editando Orçamento Salvo' : 'Calculadora de Orçamento por Itens'}
          </h2>
          <p className="text-sm text-slate-500">
            Adicione janelas, boxes, portas ou portões, ajuste as medidas em mm e edite os valores dos vidros e estilos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPriceEditor((v) => !v)}
            className={`px-3 py-2 text-xs font-semibold rounded-lg border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              showPriceEditor
                ? 'border-amber-600 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600" />
            Editar Valores de Vidros & Estilos
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projeto_3d')}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Box className="w-3.5 h-3.5 text-amber-600" />
            Projeto 3D
          </button>
          <button
            type="button"
            onClick={() => onNavigate('plano_corte')}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Scissors className="w-3.5 h-3.5 text-slate-600" />
            Plano de Corte
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tempera')}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-sky-600" />
            Têmpera
          </button>
          <button
            type="button"
            onClick={onOpenProposal}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-900 bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            Enviar Orçamento
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={onSaveQuote}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Salvando...' : editingQuoteId ? 'Atualizar' : 'Salvar'}
          </button>
        </div>
      </div>

      {/* Collapsible Editable Glass Values & Project Styles Panel */}
      {showPriceEditor && (
        <div className="bg-white border border-amber-300 rounded-xl p-5 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Editor de Valores dos Vidros (R$/m²) e Estilos de Projetos
              </h3>
              <p className="text-xs text-slate-500">
                Qualquer alteração nos valores abaixo atualiza automaticamente os cálculos dos seus orçamentos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPriceEditor(false)}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 underline"
            >
              Fechar editor
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Glass Prices */}
            <div className="lg:col-span-5 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">Valores dos Vidros por m²</h4>
              <div className="space-y-2">
                {glassPrices
                  .filter((g) => g.id !== 'sem_vidro')
                  .map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between gap-3 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded border border-slate-300 shrink-0"
                          style={{ backgroundColor: g.hex }}
                        />
                        <span className="font-medium text-slate-800">{g.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-500">R$</span>
                        <input
                          type="number"
                          step="5"
                          min="0"
                          value={g.pricePerM2}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setGlassPrices((prev) =>
                              prev.map((item) =>
                                item.id === g.id ? { ...item, pricePerM2: val } : item,
                              ),
                            );
                          }}
                          className="w-20 text-right font-mono font-semibold border border-slate-300 rounded px-2 py-1"
                        />
                        <span className="text-slate-400">/m²</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Project Styles Editor */}
            <div className="lg:col-span-7 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Estilos de Projetos (Código, Nome e Valor Base por m²)
              </h4>
              <form onSubmit={handleAddCustomStyle} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Código (ex: J3F_8MM)"
                  value={newStyleCode}
                  onChange={(e) => setNewStyleCode(e.target.value)}
                  className="sm:col-span-3 text-xs font-mono border border-slate-300 rounded-lg px-2.5 py-2"
                />
                <input
                  type="text"
                  required
                  placeholder="Nome do estilo (ex: Janela 3 folhas)"
                  value={newStyleName}
                  onChange={(e) => setNewStyleName(e.target.value)}
                  className="sm:col-span-4 text-xs border border-slate-300 rounded-lg px-2.5 py-2"
                />
                <select
                  value={newStyleCategory}
                  onChange={(e) => setNewStyleCategory(e.target.value as ProjectCategoryId)}
                  className="sm:col-span-2 text-xs border border-slate-300 rounded-lg px-2 py-2 bg-white"
                  title="Tipo de projeto"
                >
                  {PROJECT_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <select
                  value={newStyleTypology}
                  onChange={(e) => setNewStyleTypology(e.target.value as TypologyId)}
                  className="sm:col-span-1 text-xs border border-slate-300 rounded-lg px-2 py-2 bg-white"
                  title="Modelo estrutural 3D"
                >
                  {TYPOLOGY_PRESETS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <div className="sm:col-span-2 flex gap-1">
                  <input
                    type="number"
                    min="0"
                    placeholder="R$/m²"
                    value={newStylePriceM2}
                    onChange={(e) => setNewStylePriceM2(Number(e.target.value) || 0)}
                    className="w-full text-xs font-mono border border-slate-300 rounded-lg px-2 py-2"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0"
                    title="Adicionar estilo"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </form>

              <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
                {projectStyles.map((st) => (
                  <div key={st.id} className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <input
                        type="text"
                        value={st.code}
                        onChange={(e) =>
                          setProjectStyles((prev) =>
                            prev.map((x) => (x.id === st.id ? { ...x, code: e.target.value } : x)),
                          )
                        }
                        className="w-24 font-mono font-semibold text-sky-800 border border-slate-200 rounded px-1.5 py-1"
                      />
                      <input
                        type="text"
                        value={st.name}
                        onChange={(e) =>
                          setProjectStyles((prev) =>
                            prev.map((x) => (x.id === st.id ? { ...x, name: e.target.value } : x)),
                          )
                        }
                        className="w-48 sm:w-56 text-slate-800 border border-slate-200 rounded px-2 py-1"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">R$</span>
                      <input
                        type="number"
                        step="5"
                        min="0"
                        value={st.pricePerM2}
                        onChange={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          setProjectStyles((prev) =>
                            prev.map((x) => (x.id === st.id ? { ...x, pricePerM2: val } : x)),
                          );
                        }}
                        className="w-20 text-right font-mono font-semibold border border-slate-200 rounded px-2 py-1"
                      />
                      <span className="text-slate-400">/m²</span>
                      {projectStyles.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProjectStyles((prev) => prev.filter((x) => x.id !== st.id))
                          }
                          className="p-1 text-slate-400 hover:text-red-600"
                          title="Remover estilo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main 2-Column Layout: Left = Quote Items Stack (Screenshot Pattern), Right = Client + Technical Blueprint & Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Multi-Item Quote Builder Cards */}
        <div className="xl:col-span-7 space-y-4">
          {/* Quick Add Item Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-[11px] font-medium text-slate-500 mb-1">
                Adicionar Estilo de Projeto ao Orçamento
              </label>
              <select
                value={selectedStyleToAdd}
                onChange={(e) => setSelectedStyleToAdd(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900"
              >
                {projectStyles.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.code} — {st.name} ({formatBRL(st.pricePerM2)}/m²)
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => handleAddLine(selectedStyleToAdd)}
              className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Adicionar Item
            </button>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="mt-4 px-3.5 py-2 text-xs font-semibold rounded-lg border-2 border-blue-600 text-blue-700 hover:bg-blue-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Escolher Tipo de Projeto
            </button>
          </div>

          {/* Item Cards Stack (Matching User's Reference Screenshot!) */}
          <div className="space-y-3">
            {quoteLines.map((line) => {
              const { areaM2, effectivePriceM2, total } = computeQuoteLineTotal(line, glassPrices);
              const isSelected = line.uid === activeLineUid;
              const isEditingThis = editingLineUid === line.uid;
              const activeGlass = glassPrices.find((g) => g.id === line.glassType);

              return (
                <div
                  key={line.uid}
                  onClick={() => selectLineForTechnicalView(line)}
                  className={`bg-white rounded-xl p-4 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-sky-600 ring-1 ring-sky-600/25'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Card Top Row: Thumbnail + Code/Title + Qty */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <StyleMiniPreview typology={line.typology} code={line.code} />
                      <div>
                        <div className="text-base font-bold text-sky-800 leading-tight">
                          {line.code}
                        </div>
                        <div className="text-sm text-slate-700 mt-0.5">{line.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {activeGlass && line.glassType !== 'sem_vidro'
                            ? activeGlass.name
                            : line.subtitle}
                        </div>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-2 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <label className="text-[11px] text-slate-500">Qtd:</label>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={line.qty}
                        onChange={(e) =>
                          updateLine(line.uid, { qty: Math.max(1, Number(e.target.value) || 1) })
                        }
                        className="w-12 text-center text-xs font-mono font-semibold border border-slate-300 rounded-md py-1"
                      />
                      {quoteLines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLine(line.uid)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50"
                          title="Remover item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Card Middle Row: [ Width mm ] x [ Height mm ]  and  Area + Price + Pencil */}
                  <div
                    className="mt-4 flex flex-wrap items-center justify-between gap-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white focus-within:border-sky-600">
                        <input
                          type="number"
                          step="10"
                          min="200"
                          max="20000"
                          value={line.widthMm}
                          onChange={(e) =>
                            updateLine(line.uid, {
                              widthMm: Math.max(200, Number(e.target.value) || 200),
                            })
                          }
                          className="w-16 text-right font-mono font-bold text-sky-900 text-base outline-none"
                        />
                        <span className="ml-1 text-xs text-slate-500">mm</span>
                      </div>
                      <span className="text-slate-400 font-semibold">×</span>
                      <div className="flex items-center border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white focus-within:border-sky-600">
                        <input
                          type="number"
                          step="10"
                          min="200"
                          max="12000"
                          value={line.heightMm}
                          onChange={(e) =>
                            updateLine(line.uid, {
                              heightMm: Math.max(200, Number(e.target.value) || 200),
                            })
                          }
                          className="w-16 text-right font-mono font-bold text-sky-900 text-base outline-none"
                        />
                        <span className="ml-1 text-xs text-slate-500">mm</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-mono text-slate-500">
                        {areaM2.toFixed(2).replace('.', ',')} m²
                      </div>
                      <div className="flex items-center justify-end gap-2 mt-0.5">
                        <span className="text-xl font-bold font-mono text-sky-900">
                          {formatBRL(total)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingLineUid(isEditingThis ? null : line.uid)
                          }
                          className={`p-1.5 rounded-full border transition-colors ${
                            isEditingThis
                              ? 'border-amber-500 bg-amber-50 text-amber-700'
                              : 'border-slate-200 hover:bg-slate-100 text-slate-500'
                          }`}
                          title="Editar vidro, estilo ou valor do item"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Line: R$/m² + Style info */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="text-emerald-700 font-semibold font-mono">
                      {formatBRL(effectivePriceM2)}/m² · {line.qty} un.
                    </div>
                    <div className="text-slate-500">
                      {isSelected ? 'Selecionado para 3D, Corte e Têmpera' : 'Clique para inspecionar 3D/Corte'}
                    </div>
                  </div>

                  {/* Inline Item Editor (Opened by Pencil Button) */}
                  {isEditingThis && (
                    <div
                      className="mt-3 pt-3 border-t border-slate-200 bg-slate-50 rounded-lg p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">
                          Estilo do Projeto
                        </label>
                        <select
                          value={line.styleId}
                          onChange={(e) => {
                            const st = projectStyles.find((s) => s.id === e.target.value);
                            if (!st) return;
                            updateLine(line.uid, {
                              styleId: st.id,
                              code: st.code,
                              name: st.name,
                              subtitle: st.subtitle,
                              typology: st.typology,
                              pricePerM2: st.pricePerM2,
                              glassType: st.defaultGlassType,
                              manualTotalOverride: null,
                            });
                          }}
                          className="w-full border border-slate-300 rounded-md px-2 py-1.5 bg-white"
                        >
                          {projectStyles.map((st) => (
                            <option key={st.id} value={st.id}>
                              {st.code} · {st.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">
                          Tipo de Vidro
                        </label>
                        <select
                          value={line.glassType}
                          onChange={(e) =>
                            updateLine(line.uid, { glassType: e.target.value as GlassTypeId })
                          }
                          className="w-full border border-slate-300 rounded-md px-2 py-1.5 bg-white"
                        >
                          {glassPrices.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name} ({formatBRL(g.pricePerM2)}/m²)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">
                          Valor Base (R$/m²)
                        </label>
                        <input
                          type="number"
                          step="5"
                          min="0"
                          value={line.pricePerM2}
                          onChange={(e) =>
                            updateLine(line.uid, {
                              pricePerM2: Math.max(0, Number(e.target.value) || 0),
                              manualTotalOverride: null,
                            })
                          }
                          className="w-full font-mono border border-slate-300 rounded-md px-2 py-1.5 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 font-medium mb-1">
                          Preço Manual Fixo (R$)
                        </label>
                        <div className="flex gap-1">
                          <input
                            type="number"
                            step="10"
                            min="0"
                            placeholder="Automático"
                            value={line.manualTotalOverride ?? ''}
                            onChange={(e) =>
                              updateLine(line.uid, {
                                manualTotalOverride:
                                  e.target.value === '' ? null : Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-full font-mono border border-slate-300 rounded-md px-2 py-1.5 bg-white"
                          />
                          {line.manualTotalOverride !== null && (
                            <button
                              type="button"
                              onClick={() => updateLine(line.uid, { manualTotalOverride: null })}
                              className="px-2 py-1 rounded border border-slate-300 bg-white text-[11px]"
                            >
                              Auto
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Total Bar matching user's screenshot */}
          <div className="bg-sky-900 text-white rounded-xl px-6 py-4 flex items-center justify-between shadow-sm">
            <div>
              <div className="text-base font-semibold">Total do orçamento</div>
              <div className="text-xs text-sky-200">
                {quoteLines.length} {quoteLines.length === 1 ? 'item' : 'itens'} · Soma direta dos projetos
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono">
              {formatBRL(totalQuoteItemsSum)}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Client Details + Technical Blueprint + Serralheria Cost Engine */}
        <div className="xl:col-span-5 space-y-5">
          {/* Client Info */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Dados do Cliente e Obra</h3>
            <div className="space-y-2.5">
              <input
                type="text"
                placeholder="Nome do cliente *"
                value={selectedClientName}
                onChange={(e) => setSelectedClientName(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
              />
              {clients.length > 0 && (
                <select
                  value=""
                  onChange={(e) => handleSelectClient(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 text-slate-700"
                >
                  <option value="">Selecionar cliente já cadastrado...</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  placeholder="WhatsApp / Telefone"
                  value={selectedClientPhone}
                  onChange={(e) => setSelectedClientPhone(e.target.value)}
                  className="w-full text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  min="1"
                  placeholder="Prazo (dias úteis)"
                  value={config.deliveryDays}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, deliveryDays: Math.max(1, Number(e.target.value) || 1) }))
                  }
                  className="w-full text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <input
                type="text"
                placeholder="Endereço da instalação"
                value={selectedClientAddress}
                onChange={(e) => setSelectedClientAddress(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
              />
              <input
                type="text"
                placeholder="Condições de pagamento"
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
              />
              <textarea
                rows={2}
                placeholder="Observações técnicas do orçamento..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
          </div>

          {/* Active Item Technical Blueprint & Finish Controls */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Desenho Técnico · {config.title}
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-500">
                {calc.totalBars6m} barras 6m
              </span>
            </div>
            <TechnicalBlueprintSVG config={config} compact />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Cor da Estrutura
                </label>
                <select
                  value={config.finishColor}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      finishColor: e.target.value as CalculatorConfig['finishColor'],
                    }))
                  }
                  className="w-full text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                >
                  {FINISH_COLORS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Espaçamento / Travessas
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min="6"
                    max="200"
                    value={config.barSpacingCm}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        barSpacingCm: Math.max(6, Number(e.target.value) || 12),
                      }))
                    }
                    className="w-1/2 text-xs font-mono border border-slate-300 rounded-lg px-2 py-1.5"
                    title="Espaçamento entre barras (cm)"
                  />
                  <input
                    type="number"
                    min="0"
                    max="8"
                    value={config.horizontalRails}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        horizontalRails: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="w-1/2 text-xs font-mono border border-slate-300 rounded-lg px-2 py-1.5"
                    title="Travessas horizontais"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Serralheria Internal Cost Breakdown */}
          <div className="bg-slate-900 text-slate-100 rounded-xl p-5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-semibold text-slate-200">
                Custo Técnico Estimado (Item Selecionado)
              </span>
              <span className="font-mono text-emerald-400">
                Peso ~{calc.estimatedSteelWeightKg} kg
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Materiais ({calc.totalBars6m} barras 6m + vidro/ferragem)</span>
              <span className="font-mono">{formatBRL(calc.materialCost)}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Consumíveis ({config.consumablesPct}%)</span>
              <span className="font-mono">{formatBRL(calc.consumablesCost)}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Mão de Obra ({config.laborDays} dias × {formatBRL(config.laborRatePerDay)})</span>
              <span className="font-mono">{formatBRL(calc.laborCost)}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Custo Direto do Item</span>
              <span className="font-mono font-semibold text-white">{formatBRL(calc.directCost)}</span>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
              <span className="text-slate-400">Margem de Lucro Configurada (%)</span>
              <input
                type="number"
                min="0"
                max="300"
                value={config.profitPct}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, profitPct: Math.max(0, Number(e.target.value) || 0) }))
                }
                className="w-16 text-right font-mono bg-slate-800 border border-slate-700 rounded px-2 py-1 text-white"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
