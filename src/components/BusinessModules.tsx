import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Boxes,
  ChevronRight,
  Copy,
  Equal,
  LayoutGrid,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Square,
  Trash2,
  Truck,
  Users,
  Warehouse,
  Wrench,
} from 'lucide-react';
import {
  MATERIAL_CATEGORY_LABELS,
  MATERIAL_UNIT_LABELS,
  TYPOLOGY_PRESETS,
} from '../data/catalogPresets';
import type { EditableGlassPrice } from '../data/projectStyles';
import { formatBRL, type CalculationResult } from '../lib/calculations';
import type {
  AppSection,
  ClientRecord,
  MaterialCategory,
  MaterialRecord,
  MaterialUnit,
  SupplierCategory,
  SupplierRecord,
  TypologyId,
} from '../types';

export const TypologiesCatalogView: React.FC<{
  activeTypology: TypologyId;
  onSelectTypology: (id: TypologyId) => void;
}> = ({ activeTypology, onSelectTypology }) => {
  const [groupFilter, setGroupFilter] = useState<string>('todos');
  const groups = ['todos', 'Serralheria Pesada', 'Vidro Temperado', 'Esquadrias & Coberturas'];

  const filtered = TYPOLOGY_PRESETS.filter(
    (t) => groupFilter === 'todos' || t.group === groupFilter,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Projetos de Vidro, Esquadrias e Serralheria
          </h2>
          <p className="text-sm text-slate-500">
            Escolha uma tipologia para carregar medidas padrão, perfis, folgas de têmpera e modelo 3D na calculadora.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                groupFilter === g
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {g === 'todos' ? 'Todas' : g}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((t) => {
          const isActive = activeTypology === t.id;
          return (
            <div
              key={t.id}
              className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                isActive ? 'border-amber-500 ring-1 ring-amber-500/30' : 'border-slate-200'
              }`}
            >
              <div className="space-y-2">
                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <span>{t.group}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">
                    {t.defaultWidthM.toFixed(2)}m × {t.defaultHeightM.toFixed(2)}m
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-900">{t.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{t.subtitle}</p>
                <ul className="pt-2 space-y-1 text-xs text-slate-700 border-t border-slate-100">
                  {t.highlights.map((h, i) => (
                    <li key={i}>• {h}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onSelectTypology(t.id)}
                className="w-full py-2 px-4 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                Abrir na Calculadora & 3D
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ClientsView: React.FC<{
  clients: ClientRecord[];
  onCreateClient: (data: Omit<ClientRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDeleteClient: (id: string) => Promise<void>;
  onUseClientInCalc: (client: ClientRecord) => void;
}> = ({ clients, onCreateClient, onDeleteClient, onUseClientInCalc }) => {
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [document, setDocument] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await onCreateClient({
        name: name.trim(),
        phone: phone.trim(),
        document: document.trim(),
        email: email.trim(),
        address: address.trim(),
        city: city.trim(),
        notes: notes.trim(),
      });
      setName('');
      setPhone('');
      setDocument('');
      setEmail('');
      setAddress('');
      setCity('');
      setNotes('');
    } finally {
      setBusy(false);
    }
  };

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Users className="w-4 h-4 text-amber-600" />
          <h2 className="text-base font-semibold text-slate-900">Cadastrar Novo Cliente</h2>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Nome completo / Empresa *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="WhatsApp / Telefone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="CPF ou CNPJ"
            value={document}
            onChange={(e) => setDocument(e.target.value)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="Endereço da obra"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Cidade"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {busy ? 'Salvando...' : 'Salvar Cliente'}
          </button>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Clientes Cadastrados ({filtered.length})
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome, telefone ou cidade..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs border border-slate-300 rounded-lg pl-9 pr-3 py-2"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-lg p-8 text-center text-sm text-slate-500">
            Nenhum cliente cadastrado ainda. Adicione seu primeiro cliente acima para preencher orçamentos e contratos com 1 clique.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                  <th className="p-2.5 font-semibold">Nome</th>
                  <th className="p-2.5 font-semibold">Telefone / WhatsApp</th>
                  <th className="p-2.5 font-semibold">CPF / CNPJ</th>
                  <th className="p-2.5 font-semibold">Endereço / Cidade</th>
                  <th className="p-2.5 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-semibold text-slate-900">{c.name}</td>
                    <td className="p-2.5 font-mono text-slate-700">{c.phone || '—'}</td>
                    <td className="p-2.5 font-mono text-slate-600">{c.document || '—'}</td>
                    <td className="p-2.5 text-slate-600">
                      {[c.address, c.city].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="p-2.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onUseClientInCalc(c)}
                        className="px-2.5 py-1 text-xs font-medium rounded bg-slate-900 text-white hover:bg-slate-800"
                      >
                        Novo Orçamento
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteClient(c.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                        title="Excluir cliente"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export const SuppliersView: React.FC<{
  suppliers: SupplierRecord[];
  onCreateSupplier: (data: Omit<SupplierRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDeleteSupplier: (id: string) => Promise<void>;
  onSeedDefaults: () => Promise<void>;
}> = ({ suppliers, onCreateSupplier, onDeleteSupplier, onSeedDefaults }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SupplierCategory>('aco');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [deliveryDays, setDeliveryDays] = useState(2);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const catLabels: Record<SupplierCategory, string> = {
    aco: 'Aço / Metalon / Chapas',
    aluminio: 'Alumínio / Esquadrias',
    vidro_tempera: 'Têmpera / Vidros',
    ferragens: 'Ferragens & Motores',
    tintas_consumiveis: 'Tintas & Consumíveis',
    geral: 'Geral',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await onCreateSupplier({
        name: name.trim(),
        category,
        contactName: contactName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        deliveryDays: Number(deliveryDays) || 0,
        notes: notes.trim(),
      });
      setName('');
      setContactName('');
      setPhone('');
      setCity('');
      setNotes('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-semibold text-slate-900">Cadastrar Fornecedor</h2>
          </div>
          {suppliers.length === 0 && (
            <button
              type="button"
              onClick={() => void onSeedDefaults()}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800"
            >
              Carregar 3 Fornecedores Modelo
            </button>
          )}
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Nome do Fornecedor *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as SupplierCategory)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            {Object.entries(catLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Vendedor / Contato"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="WhatsApp / Telefone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="Cidade"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            min="0"
            placeholder="Prazo entrega (dias)"
            value={deliveryDays}
            onChange={(e) => setDeliveryDays(Number(e.target.value) || 0)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="Observações (frete, pedido mínimo...)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {busy ? 'Salvando...' : 'Salvar Fornecedor'}
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map((s) => (
          <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs text-slate-500">{catLabels[s.category]}</div>
                <h3 className="text-base font-semibold text-slate-900">{s.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => void onDeleteSupplier(s.id)}
                className="p-1 text-slate-400 hover:text-red-600"
                title="Excluir fornecedor"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <div>
                Contato: <span className="font-medium text-slate-900">{s.contactName || '—'}</span> ·{' '}
                <span className="font-mono">{s.phone || '—'}</span>
              </div>
              <div>
                Cidade: {s.city || '—'} · Prazo médio:{' '}
                <span className="font-mono font-semibold">{s.deliveryDays} dias</span>
              </div>
              {s.notes && <p className="text-slate-500 pt-1">{s.notes}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

type MaterialsTab = 'engenharia' | 'esquadria';

interface MaterialMenuCardDef {
  id: string;
  tab: MaterialsTab;
  title: string;
  description: string;
  categories: MaterialCategory[];
  matcher: (m: MaterialRecord) => boolean;
  defaultNewCategory: MaterialCategory;
  defaultNewUnit: MaterialUnit;
  includeGlassEditor?: boolean;
  iconBg: string;
  iconText: string;
  icon: React.ReactNode;
}

const isKitAluminioItem = (m: MaterialRecord) => {
  const n = m.name.toLowerCase();
  return (
    n.includes('kit box') ||
    n.includes('kit alumínio') ||
    n.includes('kit aluminio') ||
    n.includes('kit versatik') ||
    n.includes('kit sacada')
  );
};

const isAluminioVidracaria = (m: MaterialRecord) => {
  const n = m.name.toLowerCase();
  return (
    m.category === 'perfil' ||
    n.includes('alumínio') ||
    n.includes('aluminio') ||
    n.includes('trilho') ||
    n.includes('suprema')
  );
};

const MATERIAL_MENU_CARDS: MaterialMenuCardDef[] = [
  // Engenharia
  {
    id: 'eng_aluminios',
    tab: 'engenharia',
    title: 'Alumínios',
    description: 'Perfis, tubos e barras por liga e acabamento',
    categories: ['perfil'],
    matcher: (m) => isAluminioVidracaria(m) && !isKitAluminioItem(m),
    defaultNewCategory: 'perfil',
    defaultNewUnit: 'barra_6m',
    iconBg: 'bg-blue-50',
    iconText: 'text-blue-700',
    icon: <Equal className="w-4 h-4" />,
  },
  {
    id: 'eng_ferragens',
    tab: 'engenharia',
    title: 'Ferragens',
    description: 'Fechos, roldanas, dobradiças e trilhos',
    categories: ['ferragem'],
    matcher: (m) => m.category === 'ferragem' && !isKitAluminioItem(m),
    defaultNewCategory: 'ferragem',
    defaultNewUnit: 'unidade',
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    icon: <Wrench className="w-4 h-4" />,
  },
  {
    id: 'eng_acessorios',
    tab: 'engenharia',
    title: 'Acessórios / Kits',
    description: 'Componentes avulsos e conjuntos prontos',
    categories: ['consumivel'],
    matcher: (m) => m.category === 'consumivel',
    defaultNewCategory: 'consumivel',
    defaultNewUnit: 'unidade',
    iconBg: 'bg-indigo-50',
    iconText: 'text-indigo-700',
    icon: <LayoutGrid className="w-4 h-4" />,
  },
  {
    id: 'eng_vidros',
    tab: 'engenharia',
    title: 'Vidros',
    description: 'Temperado, laminado e insulado por espessura',
    categories: ['vidro'],
    matcher: (m) => m.category === 'vidro',
    defaultNewCategory: 'vidro',
    defaultNewUnit: 'm2',
    includeGlassEditor: true,
    iconBg: 'bg-sky-50',
    iconText: 'text-sky-700',
    icon: <Square className="w-4 h-4" />,
  },
  {
    id: 'eng_kits_aluminios',
    tab: 'engenharia',
    title: 'Kits Alumínios',
    description: 'Kits de esquadria com lista de materiais',
    categories: ['ferragem', 'perfil'],
    matcher: (m) => isKitAluminioItem(m),
    defaultNewCategory: 'ferragem',
    defaultNewUnit: 'unidade',
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    icon: <Boxes className="w-4 h-4" />,
  },
  // Esquadria
  {
    id: 'esq_perfis',
    tab: 'esquadria',
    title: 'Perfis Esquadria (Suprema / Gold)',
    description: 'Marcos, folhas, baguetes e travessas de esquadria',
    categories: ['perfil'],
    matcher: (m) => m.category === 'perfil' && !isKitAluminioItem(m),
    defaultNewCategory: 'perfil',
    defaultNewUnit: 'barra_6m',
    iconBg: 'bg-blue-50',
    iconText: 'text-blue-700',
    icon: <Equal className="w-4 h-4" />,
  },
  {
    id: 'esq_aco',
    tab: 'esquadria',
    title: 'Metalon / Aço Serralheria',
    description: 'Tubos metalon, cantoneiras, perfis U e chapas',
    categories: ['metalon', 'chapa'],
    matcher: (m) => m.category === 'metalon' || m.category === 'chapa',
    defaultNewCategory: 'metalon',
    defaultNewUnit: 'barra_6m',
    iconBg: 'bg-indigo-50',
    iconText: 'text-indigo-700',
    icon: <LayoutGrid className="w-4 h-4" />,
  },
  {
    id: 'esq_vidros',
    tab: 'esquadria',
    title: 'Vidros para Esquadria',
    description: 'Comuns, temperados e laminados por espessura',
    categories: ['vidro'],
    matcher: (m) => m.category === 'vidro',
    defaultNewCategory: 'vidro',
    defaultNewUnit: 'm2',
    includeGlassEditor: true,
    iconBg: 'bg-sky-50',
    iconText: 'text-sky-700',
    icon: <Square className="w-4 h-4" />,
  },
  {
    id: 'esq_ferragens',
    tab: 'esquadria',
    title: 'Ferragens & Motores',
    description: 'Fechaduras, roldanas, dobradiças e automatizadores',
    categories: ['ferragem'],
    matcher: (m) => m.category === 'ferragem',
    defaultNewCategory: 'ferragem',
    defaultNewUnit: 'unidade',
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    icon: <Wrench className="w-4 h-4" />,
  },
  {
    id: 'esq_consumiveis',
    tab: 'esquadria',
    title: 'Consumíveis & Coberturas',
    description: 'Telhas galvalume, solda, discos e pintura',
    categories: ['consumivel', 'cobertura'],
    matcher: (m) => m.category === 'consumivel' || m.category === 'cobertura',
    defaultNewCategory: 'consumivel',
    defaultNewUnit: 'unidade',
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    icon: <Boxes className="w-4 h-4" />,
  },
];

export const MaterialsAndStockView: React.FC<{
  mode: 'materiais' | 'estoque';
  materials: MaterialRecord[];
  calc: CalculationResult;
  onCreateMaterial: (
    data: Omit<MaterialRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onUpdatePrice: (id: string, price: number) => Promise<void>;
  onAdjustStock: (id: string, newQty: number) => Promise<void>;
  onDeleteMaterial: (id: string) => Promise<void>;
  onSeedDefaults: () => Promise<void>;
  onNavigate?: (section: AppSection) => void;
  glassPrices?: EditableGlassPrice[];
  setGlassPrices?: React.Dispatch<React.SetStateAction<EditableGlassPrice[]>>;
}> = ({
  mode,
  materials,
  calc,
  onCreateMaterial,
  onUpdatePrice,
  onAdjustStock,
  onDeleteMaterial,
  onSeedDefaults,
  onNavigate,
  glassPrices,
  setGlassPrices,
}) => {
  const [materialsTab, setMaterialsTab] = useState<MaterialsTab>('engenharia');
  const [selectedMenuCard, setSelectedMenuCard] = useState<MaterialMenuCardDef | null>(null);
  const [showAllMaterialsTable, setShowAllMaterialsTable] = useState(false);

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('todos');
  const [copiedPurchase, setCopiedPurchase] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('metalon');
  const [unit, setUnit] = useState<MaterialUnit>('barra_6m');
  const [unitPrice, setUnitPrice] = useState(120);
  const [stockQty, setStockQty] = useState(5);
  const [minStockQty, setMinStockQty] = useState(3);
  const [supplierName, setSupplierName] = useState('');

  const handleOpenMenuCard = (card: MaterialMenuCardDef) => {
    setSelectedMenuCard(card);
    setCategory(card.defaultNewCategory);
    setUnit(card.defaultNewUnit);
    setCatFilter('todos');
    setSearch('');
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreateMaterial({
      name: name.trim(),
      category,
      unit,
      standardLengthM: unit === 'barra_6m' ? 6 : unit === 'chapa' ? 2 : 1,
      unitPrice: Number(unitPrice) || 0,
      stockQty: Number(stockQty) || 0,
      minStockQty: Number(minStockQty) || 0,
      supplierName: supplierName.trim() || 'Fornecedor Geral',
    });
    setName('');
  };

  const filtered = materials.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.supplierName.toLowerCase().includes(search.toLowerCase());
    if (mode === 'materiais' && selectedMenuCard) {
      const matchesCard = selectedMenuCard.matcher(m);
      const matchesCat = catFilter === 'todos' || m.category === catFilter;
      return matchesSearch && matchesCard && matchesCat;
    }
    const matchesCat = catFilter === 'todos' || m.category === catFilter;
    return matchesSearch && matchesCat;
  });

  const lowStockItems = materials.filter((m) => m.minStockQty > 0 && m.stockQty <= m.minStockQty);

  const handleCopyPurchaseList = () => {
    const lines = [
      'LISTA DE COMPRAS PARA FORNECEDOR (ORÇAMENTO ATUAL)',
      ...calc.items.map(
        (i) => `• ${i.qty}x ${i.name} (${i.unit}) — Est. ${formatBRL(i.total)}`,
      ),
      '',
      `Total Estimado de Compra: ${formatBRL(calc.materialCost)}`,
    ];
    void navigator.clipboard.writeText(lines.join('\n'));
    setCopiedPurchase(true);
    window.setTimeout(() => setCopiedPurchase(false), 2500);
  };

  // Hub Menu matching reference screenshot when in 'materiais' mode and no card is drilled into
  if (mode === 'materiais' && !selectedMenuCard && !showAllMaterialsTable) {
    const visibleCards = MATERIAL_MENU_CARDS.filter((c) => c.tab === materialsTab);

    return (
      <div className="space-y-6">
        {/* Top Row: Segmented Toggle [ Engenharia | Esquadria ] + Green Meu Estoque button */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setMaterialsTab('engenharia')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                materialsTab === 'engenharia'
                  ? 'bg-blue-800 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Engenharia
            </button>
            <button
              type="button"
              onClick={() => setMaterialsTab('esquadria')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                materialsTab === 'esquadria'
                  ? 'bg-blue-800 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Esquadria
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate?.('estoque')}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-2 shadow-xs whitespace-nowrap shrink-0"
          >
            <Warehouse className="w-4 h-4" />
            Meu Estoque
          </button>
        </div>

        {/* 3-Column Card Grid with Top Blue Border */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleCards.map((card) => {
            const count = materials.filter(card.matcher).length;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleOpenMenuCard(card)}
                className="group bg-white border border-slate-200 border-t-[3px] border-t-blue-900 hover:border-blue-400 hover:border-t-blue-800 rounded-xl p-5 flex items-start justify-between gap-4 text-left shadow-xs transition-all"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg ${card.iconBg} ${card.iconText} flex items-center justify-center shrink-0 mt-0.5`}
                  >
                    {card.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-blue-900 group-hover:text-blue-700">
                      {card.title}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {card.description}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-2">
                      {count} {count === 1 ? 'item cadastrado' : 'itens cadastrados'}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0 mt-1" />
              </button>
            );
          })}
        </div>

        {/* Secondary shortcut to full table & current quote purchase list */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80">
          <p className="text-xs text-slate-500">
            Clique em uma categoria acima para editar preços unitários ou consultar a tabela completa.
          </p>
          <button
            type="button"
            onClick={() => setShowAllMaterialsTable(true)}
            className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1.5"
          >
            <ShoppingCart className="w-3.5 h-3.5 text-amber-600" />
            Ver Lista de Compras & Tabela Completa
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {mode === 'materiais' && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedMenuCard(null);
                setShowAllMaterialsTable(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800 hover:text-blue-950"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar às categorias
            </button>
            <span className="text-slate-300">|</span>
            <h2 className="text-sm font-bold text-slate-900">
              {selectedMenuCard ? selectedMenuCard.title : 'Todos os Materiais & Lista de Compras'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate?.('estoque')}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1.5"
          >
            <Warehouse className="w-3.5 h-3.5" />
            Meu Estoque
          </button>
        </div>
      )}

      {mode === 'materiais' && selectedMenuCard?.includeGlassEditor && glassPrices && setGlassPrices && (
        <div className="bg-white border border-sky-200 rounded-xl p-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Tabela de Preços de Vidros Temperados (R$/m²) — Sincronizada com a Calculadora
            </h3>
            <p className="text-xs text-slate-500">
              Altere o valor do m² abaixo e todos os orçamentos passam a calcular automaticamente com o novo preço.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {glassPrices
              .filter((g) => g.id !== 'sem_vidro')
              .map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-3 border border-slate-200 rounded-lg px-3 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-4 h-4 rounded border border-slate-300 shrink-0"
                      style={{ backgroundColor: g.hex }}
                    />
                    <span className="font-medium text-slate-800 truncate">{g.name}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-slate-500">R$</span>
                    <input
                      type="number"
                      step="5"
                      min="0"
                      value={g.pricePerM2}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        setGlassPrices((prev) =>
                          prev.map((item) => (item.id === g.id ? { ...item, pricePerM2: val } : item)),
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
      )}
      {mode === 'estoque' && lowStockItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <div className="text-sm font-semibold">
                Alerta de Reposição: {lowStockItems.length} material(is) abaixo do estoque mínimo
              </div>
              <div className="text-xs text-amber-800">
                {lowStockItems.map((i) => `${i.name} (${i.stockQty}/${i.minStockQty})`).join(' · ')}
              </div>
            </div>
          </div>
        </div>
      )}

      {mode === 'materiais' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-amber-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Lista de Compras do Orçamento Atual
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCopyPurchaseList}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedPurchase ? 'Lista Copiada!' : 'Copiar Pedido p/ Fornecedor'}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {calc.items.map((item, idx) => (
              <div key={idx} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  <div className="text-slate-500">
                    Qtd: <span className="font-mono font-semibold text-slate-800">{item.qty}</span> {item.unit}
                  </div>
                </div>
                <div className="font-mono font-bold text-slate-900">{formatBRL(item.total)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Material Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-amber-600" />
            <h3 className="text-base font-semibold text-slate-900">
              {mode === 'estoque'
                ? 'Adicionar Material ao Controle de Estoque'
                : 'Cadastrar Material na Tabela de Preços'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => void onSeedDefaults()}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800"
          >
            Restaurar / Adicionar Itens Padrão
          </button>
        </div>

        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Descrição do material (ex: Metalon 40x20 #18)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 sm:col-span-2"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MaterialCategory)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            {Object.entries(MATERIAL_CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as MaterialUnit)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            {Object.entries(MATERIAL_UNIT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Preço Unit. (R$)"
            value={unitPrice}
            onChange={(e) => setUnitPrice(Number(e.target.value) || 0)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            min="0"
            placeholder="Estoque Atual"
            value={stockQty}
            onChange={(e) => setStockQty(Number(e.target.value) || 0)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            min="0"
            placeholder="Estoque Mínimo"
            value={minStockQty}
            onChange={(e) => setMinStockQty(Number(e.target.value) || 0)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Fornecedor"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white whitespace-nowrap shrink-0"
            >
              Adicionar
            </button>
          </div>
        </form>
      </div>

      {/* Materials / Stock Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white"
            >
              <option value="todos">Todas as Categorias</option>
              {Object.entries(MATERIAL_CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filtrar material..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs border border-slate-300 rounded-lg pl-9 pr-3 py-2"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="p-2.5 font-semibold">Material</th>
                <th className="p-2.5 font-semibold">Categoria</th>
                <th className="p-2.5 font-semibold">Fornecedor</th>
                <th className="p-2.5 font-semibold text-right">Preço (R$)</th>
                <th className="p-2.5 font-semibold text-center">Estoque Atual / Mín.</th>
                <th className="p-2.5 font-semibold">Situação</th>
                <th className="p-2.5 font-semibold text-right">Remover</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => {
                const isLow = m.minStockQty > 0 && m.stockQty <= m.minStockQty;
                return (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-semibold text-slate-900">
                      <div>{m.name}</div>
                      <div className="text-[11px] font-normal text-slate-400">
                        Unidade: {MATERIAL_UNIT_LABELS[m.unit]}
                      </div>
                    </td>
                    <td className="p-2.5 text-slate-600">{MATERIAL_CATEGORY_LABELS[m.category]}</td>
                    <td className="p-2.5 text-slate-600">{m.supplierName || '—'}</td>
                    <td className="p-2.5 text-right">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        defaultValue={m.unitPrice}
                        onBlur={(e) => {
                          const val = Math.max(0, Number(e.target.value) || 0);
                          if (val !== m.unitPrice) void onUpdatePrice(m.id, val);
                        }}
                        className="w-24 text-right font-mono font-semibold border border-slate-200 rounded px-2 py-1 bg-white"
                      />
                    </td>
                    <td className="p-2.5 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void onAdjustStock(m.id, Math.max(0, m.stockQty - 1))}
                          className="p-1 rounded border border-slate-200 hover:bg-slate-100"
                          title="Dar baixa de 1 unidade"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono font-semibold w-14 text-center">
                          {m.stockQty} / {m.minStockQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => void onAdjustStock(m.id, m.stockQty + 1)}
                          className="p-1 rounded border border-slate-200 hover:bg-slate-100"
                          title="Dar entrada de 1 unidade"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="p-2.5">
                      {isLow ? (
                        <span className="text-amber-700 font-semibold">Repor estoque</span>
                      ) : (
                        <span className="text-emerald-700 font-medium">Normal</span>
                      )}
                    </td>
                    <td className="p-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => void onDeleteMaterial(m.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                        title="Excluir item"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
