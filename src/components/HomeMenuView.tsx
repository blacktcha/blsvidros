import React, { useState } from 'react';
import {
  Box,
  Calculator,
  CalendarClock,
  Eye,
  EyeOff,
  FileCheck2,
  FolderKanban,
  Layers,
  List,
  Megaphone,
  MessageSquareText,
  Package,
  Plus,
  Receipt,
  Scissors,
  Star,
  Trash2,
  Truck,
  User,
  Warehouse,
} from 'lucide-react';
import type { AppSection } from '../types';

export interface AgendaItem {
  id: string;
  date: string;
  time: string;
  type: 'medicao' | 'instalacao' | 'entrega';
  clientName: string;
  address: string;
  notes: string;
  done: boolean;
}

interface ToolCardConfig {
  id: string;
  title: string;
  subtitle: string;
  primarySection: AppSection;
  listSection: AppSection;
  primaryLabel: string;
  topBorderColor: string;
  iconBgClass: string;
  iconColorClass: string;
  icon: React.ReactNode;
}

const TOOL_CATALOG: ToolCardConfig[] = [
  {
    id: 'orcamentos',
    title: 'Orçamentos',
    subtitle: 'Crie e acompanhe orçamentos',
    primarySection: 'calculadora',
    listSection: 'orcamentos',
    primaryLabel: '+ Novo orçamento',
    topBorderColor: 'border-t-emerald-600',
    iconBgClass: 'bg-emerald-50',
    iconColorClass: 'text-emerald-600',
    icon: <MessageSquareText className="w-5 h-5" />,
  },
  {
    id: 'clientes',
    title: 'Clientes',
    subtitle: 'Cadastro e histórico de clientes',
    primarySection: 'clientes',
    listSection: 'clientes',
    primaryLabel: '+ Novo cliente',
    topBorderColor: 'border-t-violet-600',
    iconBgClass: 'bg-violet-50',
    iconColorClass: 'text-violet-600',
    icon: <User className="w-5 h-5" />,
  },
  {
    id: 'financeiro',
    title: 'Financeiro',
    subtitle: 'Receitas, despesas e lançamentos',
    primarySection: 'financeiro',
    listSection: 'financeiro',
    primaryLabel: '+ Nova receita',
    topBorderColor: 'border-t-teal-600',
    iconBgClass: 'bg-teal-50',
    iconColorClass: 'text-teal-600',
    icon: <Receipt className="w-5 h-5" />,
  },
  {
    id: 'projetos',
    title: 'Projetos',
    subtitle: 'Projetos 3D e tipologias',
    primarySection: 'projeto_3d',
    listSection: 'tipologias',
    primaryLabel: '+ Abrir 3D',
    topBorderColor: 'border-t-sky-600',
    iconBgClass: 'bg-sky-50',
    iconColorClass: 'text-sky-600',
    icon: <Box className="w-5 h-5" />,
  },
  {
    id: 'contrato',
    title: 'Contrato',
    subtitle: 'Modelos e contratos gerados',
    primarySection: 'contratos',
    listSection: 'contratos',
    primaryLabel: '+ Novo contrato',
    topBorderColor: 'border-t-cyan-600',
    iconBgClass: 'bg-cyan-50',
    iconColorClass: 'text-cyan-600',
    icon: <FileCheck2 className="w-5 h-5" />,
  },
  {
    id: 'materiais',
    title: 'Valor dos Materiais',
    subtitle: 'Tabela de preços e compras',
    primarySection: 'materiais',
    listSection: 'materiais',
    primaryLabel: '+ Novo material',
    topBorderColor: 'border-t-blue-600',
    iconBgClass: 'bg-blue-50',
    iconColorClass: 'text-blue-600',
    icon: <Package className="w-5 h-5" />,
  },
  {
    id: 'agenda',
    title: 'Agenda',
    subtitle: 'Visitas e instalações',
    primarySection: 'agenda',
    listSection: 'agenda',
    primaryLabel: '+ Agendar visita',
    topBorderColor: 'border-t-emerald-600',
    iconBgClass: 'bg-emerald-50',
    iconColorClass: 'text-emerald-600',
    icon: <CalendarClock className="w-5 h-5" />,
  },
  {
    id: 'plano_corte',
    title: 'Plano de Corte',
    subtitle: 'Barras 6m e ângulos 45°/90°',
    primarySection: 'plano_corte',
    listSection: 'plano_corte',
    primaryLabel: 'Ver cortes',
    topBorderColor: 'border-t-amber-600',
    iconBgClass: 'bg-amber-50',
    iconColorClass: 'text-amber-600',
    icon: <Scissors className="w-5 h-5" />,
  },
  {
    id: 'nota_fiscal',
    title: 'Nota Fiscal',
    subtitle: 'Emissão de NF-e / RPS',
    primarySection: 'nota_fiscal',
    listSection: 'nota_fiscal',
    primaryLabel: '+ Nova NFS-e',
    topBorderColor: 'border-t-purple-600',
    iconBgClass: 'bg-purple-50',
    iconColorClass: 'text-purple-600',
    icon: <FolderKanban className="w-5 h-5" />,
  },
  {
    id: 'anuncio',
    title: 'Anúncios',
    subtitle: 'Divulgue seus serviços',
    primarySection: 'anuncio',
    listSection: 'anuncio',
    primaryLabel: 'Editar anúncio',
    topBorderColor: 'border-t-fuchsia-600',
    iconBgClass: 'bg-fuchsia-50',
    iconColorClass: 'text-fuchsia-600',
    icon: <Megaphone className="w-5 h-5" />,
  },
  {
    id: 'calculadora',
    title: 'Calculadora',
    subtitle: 'Cálculos de vidro, aço e alumínio',
    primarySection: 'calculadora',
    listSection: 'calculadora',
    primaryLabel: 'Abrir calculadora',
    topBorderColor: 'border-t-teal-600',
    iconBgClass: 'bg-teal-50',
    iconColorClass: 'text-teal-600',
    icon: <Calculator className="w-5 h-5" />,
  },
  {
    id: 'fornecedor',
    title: 'Fornecedor',
    subtitle: 'Cadastro de fornecedores',
    primarySection: 'fornecedores',
    listSection: 'fornecedores',
    primaryLabel: '+ Novo fornecedor',
    topBorderColor: 'border-t-indigo-600',
    iconBgClass: 'bg-indigo-50',
    iconColorClass: 'text-indigo-600',
    icon: <Truck className="w-5 h-5" />,
  },
  {
    id: 'tempera',
    title: 'Projeto para Têmpera',
    subtitle: 'Folgas, medidas e furos p/ vidro',
    primarySection: 'tempera',
    listSection: 'tempera',
    primaryLabel: 'Ver ficha',
    topBorderColor: 'border-t-sky-600',
    iconBgClass: 'bg-sky-50',
    iconColorClass: 'text-sky-600',
    icon: <Layers className="w-5 h-5" />,
  },
  {
    id: 'estoque',
    title: 'Estoque',
    subtitle: 'Controle de barras e insumos',
    primarySection: 'estoque',
    listSection: 'estoque',
    primaryLabel: 'Gerenciar estoque',
    topBorderColor: 'border-t-slate-700',
    iconBgClass: 'bg-slate-100',
    iconColorClass: 'text-slate-700',
    icon: <Warehouse className="w-5 h-5" />,
  },
];

export const HomeMenuView: React.FC<{
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onNavigate: (section: AppSection) => void;
  onStartNewQuote: () => void;
}> = ({ favorites, onToggleFavorite, onNavigate, onStartNewQuote }) => {
  const [showTools, setShowTools] = useState(true);

  const favoriteTools = favorites
    .map((id) => TOOL_CATALOG.find((t) => t.id === id))
    .filter((t): t is ToolCardConfig => Boolean(t))
    .slice(0, 3);

  const handlePrimaryAction = (tool: ToolCardConfig) => {
    if (tool.id === 'orcamentos') {
      onStartNewQuote();
      return;
    }
    onNavigate(tool.primarySection);
  };

  return (
    <div className="space-y-8">
      {/* Acesso rápido */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Acesso rápido</h2>
          <span className="text-xs font-mono text-slate-500">
            <strong className="text-slate-900">{favoriteTools.length}</strong>/3 favoritos
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {favoriteTools.map((tool) => (
            <div
              key={tool.id}
              className={`bg-white border border-slate-200 border-t-2 ${tool.topBorderColor} rounded-xl p-5 shadow-xs flex flex-col justify-between gap-4`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg ${tool.iconBgClass} ${tool.iconColorClass} flex items-center justify-center shrink-0`}
                  >
                    {tool.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 truncate">{tool.title}</h3>
                    <p className="text-xs text-slate-500 truncate">{tool.subtitle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(tool.id)}
                  title="Remover dos favoritos"
                  className="p-1 text-amber-500 hover:scale-110 transition-transform shrink-0"
                >
                  <Star className="w-5 h-5 fill-amber-500" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePrimaryAction(tool)}
                  className="py-2 px-3 rounded-lg bg-sky-800 hover:bg-sky-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  {tool.primaryLabel}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(tool.listSection)}
                  className="py-2 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sky-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <List className="w-3.5 h-3.5" />
                  Listar
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ferramentas */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Ferramentas</h2>
            <p className="text-xs text-slate-500 inline-flex items-center gap-1.5 mt-0.5">
              <Star className="w-3.5 h-3.5 text-slate-400" />
              Escolha até 3 favoritos para o acesso rápido
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowTools((v) => !v)}
            className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-sky-900 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {showTools ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showTools ? 'Ocultar ferramentas' : 'Mostrar ferramentas'}
          </button>
        </div>

        {showTools && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {TOOL_CATALOG.map((tool) => {
              const isFav = favorites.includes(tool.id);
              return (
                <div
                  key={tool.id}
                  onClick={() => onNavigate(tool.primarySection)}
                  className={`bg-white rounded-xl p-4 border cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                    isFav
                      ? 'border-amber-400 hover:border-amber-500'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg ${tool.iconBgClass} ${tool.iconColorClass} flex items-center justify-center shrink-0`}
                    >
                      {tool.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{tool.title}</div>
                      <div className="text-xs text-slate-500 truncate">{tool.subtitle}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(tool.id);
                    }}
                    title={isFav ? 'Remover dos favoritos' : 'Fixar no Acesso rápido'}
                    className={`p-1 shrink-0 transition-transform hover:scale-110 ${
                      isFav ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'
                    }`}
                  >
                    <Star className={`w-5 h-5 ${isFav ? 'fill-amber-500' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export const AgendaView: React.FC<{
  items: AgendaItem[];
  onAdd: (item: Omit<AgendaItem, 'id' | 'done'>) => void;
  onToggleDone: (id: string) => void;
  onDelete: (id: string) => void;
}> = ({ items, onAdd, onToggleDone, onDelete }) => {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState('09:00');
  const [type, setType] = useState<AgendaItem['type']>('medicao');
  const [clientName, setClientName] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const typeLabel: Record<AgendaItem['type'], string> = {
    medicao: 'Visita de Medição',
    instalacao: 'Instalação na Obra',
    entrega: 'Entrega de Material',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;
    onAdd({
      date,
      time,
      type,
      clientName: clientName.trim(),
      address: address.trim(),
      notes: notes.trim(),
    });
    setClientName('');
    setAddress('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <CalendarClock className="w-4 h-4 text-emerald-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Agendar Visita Técnica ou Instalação
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as AgendaItem['type'])}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="medicao">Visita de Medição</option>
            <option value="instalacao">Instalação na Obra</option>
            <option value="entrega">Entrega de Material</option>
          </select>
          <input
            type="text"
            required
            placeholder="Nome do cliente *"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="Endereço / Bairro"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-800 hover:bg-sky-900 text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Agendar
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Compromissos Agendados ({items.length})
        </h3>
        {items.length === 0 ? (
          <p className="text-xs text-slate-500">
            Nenhuma visita ou instalação agendada ainda.
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="border border-slate-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => onToggleDone(item.id)}
                    className="rounded border-slate-300 text-emerald-600"
                  />
                  <div className={item.done ? 'line-through text-slate-400' : ''}>
                    <div className="font-semibold text-slate-900">
                      <span className="font-mono text-sky-800 mr-2">
                        {item.date} {item.time}
                      </span>
                      {typeLabel[item.type]} · {item.clientName}
                    </div>
                    <div className="text-slate-500">{item.address || 'Endereço não informado'}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  className="p-1 text-slate-400 hover:text-red-600"
                  title="Remover agendamento"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
