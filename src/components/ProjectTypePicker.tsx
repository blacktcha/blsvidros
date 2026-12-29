import React, { useState } from 'react';
import { ArrowLeft, Plus, Search } from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  type ProjectCategoryId,
  type ProjectStyleTemplate,
} from '../data/projectStyles';
import { formatBRL } from '../lib/calculations';

const CategoryIconSVG: React.FC<{ category: ProjectCategoryId }> = ({ category }) => {
  switch (category) {
    case 'janela':
    case 'sacadas':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
          <rect x="4" y="8" width="32" height="24" fill="#dbeafe" stroke="#64748b" strokeWidth="1.4" />
          <line x1="20" y1="8" x2="20" y2="32" stroke="#64748b" strokeWidth="1.4" />
          <line x1="12" y1="20" x2="17" y2="20" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="23" y1="20" x2="28" y2="20" stroke="#94a3b8" strokeWidth="1.2" />
        </svg>
      );
    case 'porta':
    case 'reposicao':
    case 'espelho':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
          <rect x="12" y="4" width="16" height="32" fill="#dbeafe" stroke="#64748b" strokeWidth="1.4" />
          <circle cx="24" cy="20" r="1.3" fill="#475569" />
        </svg>
      );
    case 'fixo':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
          <rect x="6" y="6" width="28" height="28" fill="#dbeafe" stroke="#64748b" strokeWidth="1.4" />
          <line x1="10" y1="14" x2="18" y2="10" stroke="#ffffff" strokeWidth="1.5" />
        </svg>
      );
    case 'box':
    case 'articulados':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
          <polygon points="8,8 22,5 22,34 8,32" fill="#cfe7f5" stroke="#64748b" strokeWidth="1.3" />
          <polygon points="22,5 33,9 33,31 22,34" fill="#dbeafe" stroke="#64748b" strokeWidth="1.3" />
        </svg>
      );
    case 'fechamento_pia':
    case 'vitrine':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
          <rect x="4" y="10" width="32" height="20" fill="#dbeafe" stroke="#64748b" strokeWidth="1.4" />
          <line x1="20" y1="10" x2="20" y2="30" stroke="#64748b" strokeWidth="1.4" />
          <circle cx="17.5" cy="20" r="1" fill="#334155" />
          <circle cx="22.5" cy="20" r="1" fill="#334155" />
        </svg>
      );
    case 'bascula_maxiar':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
          <rect x="8" y="6" width="24" height="28" fill="#dbeafe" stroke="#64748b" strokeWidth="1.4" />
          <line x1="8" y1="18" x2="32" y2="18" stroke="#475569" strokeWidth="1.4" />
          <circle cx="20" cy="14" r="1.2" fill="#334155" />
        </svg>
      );
    case 'guarda_corpo':
    case 'muro':
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
          <rect x="4" y="12" width="32" height="18" fill="#dbeafe" stroke="#64748b" strokeWidth="1.4" />
          <line x1="4" y1="12" x2="36" y2="12" stroke="#334155" strokeWidth="2.2" />
          <line x1="15" y1="12" x2="15" y2="32" stroke="#475569" strokeWidth="1.6" />
          <line x1="25" y1="12" x2="25" y2="32" stroke="#475569" strokeWidth="1.6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
          <rect x="5" y="9" width="30" height="22" fill="#e2e8f0" stroke="#334155" strokeWidth="1.6" />
          <line x1="12" y1="9" x2="12" y2="31" stroke="#475569" strokeWidth="1.2" />
          <line x1="20" y1="9" x2="20" y2="31" stroke="#475569" strokeWidth="1.2" />
          <line x1="28" y1="9" x2="28" y2="31" stroke="#475569" strokeWidth="1.2" />
        </svg>
      );
  }
};

const StyleSchematicSVG: React.FC<{ style: ProjectStyleTemplate }> = ({ style }) => {
  const code = style.code.toUpperCase();

  if (style.category === 'janela') {
    const hasBandeira = code.includes('BF');
    const panes = code.includes('4') ? 4 : code.includes('3') || code.includes('VERSATIK') ? 3 : 2;
    const topY = hasBandeira ? 14 : 8;
    return (
      <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0">
        <rect x="4" y="8" width="40" height="32" fill="#dbeafe" stroke="#475569" strokeWidth="1.5" />
        {hasBandeira && <line x1="4" y1={topY} x2="44" y2={topY} stroke="#475569" strokeWidth="1.5" />}
        {Array.from({ length: panes - 1 }).map((_, idx) => {
          const x = 4 + ((idx + 1) * 40) / panes;
          return <line key={idx} x1={x} y1={topY} x2={x} y2="40" stroke="#475569" strokeWidth="1.4" />;
        })}
        <path d="M 13 24 L 18 24 M 30 24 L 35 24" stroke="#1e40af" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }

  if (style.category === 'porta') {
    const hasBandeira = code.includes('BF');
    if (code.startsWith('PC')) {
      const panes = code.includes('4') || code.includes('STANLEY') ? 4 : code.includes('3') || code.includes('VERSATIK') ? 3 : code.includes('2') ? 2 : 1;
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0">
          <rect x="4" y="8" width="40" height="34" fill="#dbeafe" stroke="#475569" strokeWidth="1.5" />
          <line x1="4" y1="8" x2="44" y2="8" stroke="#1e3a8a" strokeWidth="2.2" />
          {panes === 1 ? (
            <line x1="26" y1="8" x2="26" y2="42" stroke="#475569" strokeDasharray="2 2" strokeWidth="1.3" />
          ) : (
            Array.from({ length: panes - 1 }).map((_, idx) => {
              const x = 4 + ((idx + 1) * 40) / panes;
              return <line key={idx} x1={x} y1="8" x2={x} y2="42" stroke="#475569" strokeWidth="1.4" />;
            })
          )}
          <line x1="16" y1="22" x2="16" y2="28" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }
    if (code.includes('2F')) {
      return (
        <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0">
          <rect x="10" y="6" width="28" height="36" fill="#dbeafe" stroke="#475569" strokeWidth="1.5" />
          <line x1="24" y1="6" x2="24" y2="42" stroke="#475569" strokeWidth="1.5" />
          <line x1="21" y1="22" x2="21" y2="28" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="27" y1="22" x2="27" y2="28" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0">
        <rect x="14" y="6" width="20" height="36" fill="#dbeafe" stroke="#475569" strokeWidth="1.5" />
        {hasBandeira && <line x1="14" y1="14" x2="34" y2="14" stroke="#475569" strokeWidth="1.5" />}
        <line x1="30" y1="22" x2="30" y2="30" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (style.category === 'fixo') {
    const isBandeira = code.includes('BANDEIRA');
    const isBotoes = code.includes('BOTOES');
    const panes = code.includes('3') ? 3 : code.includes('2') ? 2 : 1;
    return (
      <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0">
        <rect x="6" y="7" width="36" height="34" fill="#dbeafe" stroke="#475569" strokeWidth="1.5" />
        {isBandeira && <line x1="6" y1="16" x2="42" y2="16" stroke="#475569" strokeWidth="1.6" />}
        {Array.from({ length: panes - 1 }).map((_, idx) => {
          const x = 6 + ((idx + 1) * 36) / panes;
          return <line key={idx} x1={x} y1="7" x2={x} y2="41" stroke="#475569" strokeWidth="1.4" />;
        })}
        {isBotoes && (
          <>
            <circle cx="11" cy="12" r="1.8" fill="#1e293b" />
            <circle cx="37" cy="12" r="1.8" fill="#1e293b" />
            <circle cx="11" cy="36" r="1.8" fill="#1e293b" />
            <circle cx="37" cy="36" r="1.8" fill="#1e293b" />
          </>
        )}
      </svg>
    );
  }

  return <CategoryIconSVG category={style.category} />;
};

export const ProjectTypePicker: React.FC<{
  projectStyles: ProjectStyleTemplate[];
  onPickStyle: (style: ProjectStyleTemplate) => void;
  onCancel?: () => void;
  heading?: string;
}> = ({
  projectStyles,
  onPickStyle,
  onCancel,
  heading = 'Selecione o tipo de projeto',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategoryId | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const matchingStyles = selectedCategory
    ? projectStyles.filter((s) => {
        if (s.category !== selectedCategory) return false;
        if (!searchTerm.trim()) return true;
        const q = searchTerm.toLowerCase();
        return (
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.subtitle.toLowerCase().includes(q)
        );
      })
    : [];

  const handleCategoryClick = (catId: ProjectCategoryId) => {
    const stylesInCat = projectStyles.filter((s) => s.category === catId);
    if (stylesInCat.length === 1) {
      onPickStyle(stylesInCat[0]);
      return;
    }
    setSearchTerm('');
    setSelectedCategory(catId);
  };

  return (
    <div className="space-y-6">
      <div className="relative flex items-center justify-center min-h-[32px]">
        {selectedCategory ? (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(null);
              setSearchTerm('');
            }}
            className="absolute left-0 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar aos tipos
          </button>
        ) : (
          onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="absolute left-0 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao orçamento
            </button>
          )
        )}
        <h2 className="text-lg font-semibold text-slate-900 text-center">
          {selectedCategory
            ? `Modelos de ${PROJECT_CATEGORIES.find((c) => c.id === selectedCategory)?.label}`
            : heading}
        </h2>
      </div>

      {!selectedCategory ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROJECT_CATEGORIES.map((cat) => {
            const count = projectStyles.filter((s) => s.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className="group bg-white border-2 border-blue-600/80 hover:border-blue-700 hover:bg-blue-50/40 rounded-2xl px-5 py-4 flex items-center justify-between gap-4 text-left shadow-xs transition-all"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <CategoryIconSVG category={cat.id} />
                  <span className="text-sm font-medium text-slate-800 group-hover:text-blue-900 truncate">
                    {cat.label}
                  </span>
                </div>
                {count > 1 && (
                  <span className="text-[11px] font-mono text-slate-400 group-hover:text-blue-700 shrink-0">
                    {count} modelos
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative max-w-md mx-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filtrar por código ou modelo (ex: J4F, Versatik, PC2F, FX2)..."
              className="w-full text-xs border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 bg-white focus:border-blue-600 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingStyles.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onPickStyle(st)}
                className="bg-white border-2 border-blue-600/80 hover:border-blue-700 hover:bg-blue-50/40 rounded-2xl p-4 flex items-center justify-between gap-3 text-left shadow-xs transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <StyleSchematicSVG style={st} />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-blue-900">{st.code}</div>
                    <div className="text-xs font-medium text-slate-800 truncate">{st.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{st.subtitle}</div>
                    <div className="text-[11px] font-mono text-emerald-700 mt-1">
                      {st.defaultWidthMm} × {st.defaultHeightMm} mm · {formatBRL(st.pricePerM2)}/m²
                    </div>
                  </div>
                </div>
                <Plus className="w-5 h-5 text-blue-700 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
