import React, { Component, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Box,
  Calculator,
  CalendarClock,
  ClipboardList,
  FileCheck2,
  FolderKanban,
  Home,
  Layers,
  LayoutGrid,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  Package,
  Receipt,
  Scissors,
  Settings,
  TrendingUp,
  Truck,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import {
  AdAndSettingsView,
  ContractsView,
  FinanceView,
  InvoicesView,
  SavedQuotesView,
} from './components/AdminModules';
import {
  ClientsView,
  MaterialsAndStockView,
  SuppliersView,
  TypologiesCatalogView,
} from './components/BusinessModules';
import { CalculatorWorkspace } from './components/CalculatorWorkspace';
import { CuttingPlanView } from './components/CuttingPlanView';
import { AgendaView, HomeMenuView, type AgendaItem } from './components/HomeMenuView';
import { Project3DViewer } from './components/Project3DViewer';
import { QuoteProposalModal } from './components/QuoteProposalModal';
import {
  createDefaultCalculatorConfig,
  DEFAULT_MATERIALS_SEED,
  DEFAULT_SUPPLIERS_SEED,
  DEFAULT_WORKSHOP_PROFILE,
  TYPOLOGY_PRESETS,
} from './data/catalogPresets';
import {
  computeQuoteLineTotal,
  INITIAL_GLASS_PRICES,
  INITIAL_PROJECT_STYLES,
  mergeProjectStyles,
  type EditableGlassPrice,
  type ProjectStyleTemplate,
  type QuoteBuilderLine,
} from './data/projectStyles';
import { calculateProjectQuote } from './lib/calculations';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import type {
  AppSection,
  CalculatorConfig,
  ClientRecord,
  ContractRecord,
  InvoiceRecord,
  MaterialRecord,
  QuoteRecord,
  QuoteStatus,
  SupplierRecord,
  TransactionRecord,
  TypologyId,
  WorkshopProfile,
} from './types';

class AppErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-red-200 rounded-xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">
              Ocorreu um erro ao processar os dados
            </h2>
            <p className="text-xs font-mono text-red-700 bg-red-50 p-3 rounded-lg break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white"
            >
              Recarregar Aplicativo
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const INITIAL_LINES: QuoteBuilderLine[] = [
  {
    uid: 'line_init_1',
    styleId: 'j2bf-8mm',
    code: 'J2BF - 8mm',
    name: 'Janela 2 folhas · bandeira fixa',
    subtitle: 'Vidro temperado · Esquadria padrão',
    typology: 'janela_vidro_esquadria',
    widthMm: 1300,
    heightMm: 1200,
    qty: 1,
    glassType: 'incolor_8mm',
    pricePerM2: 583,
    manualTotalOverride: null,
  },
  {
    uid: 'line_init_2',
    styleId: 'bf1',
    code: 'BF1',
    name: 'Box frontal · Vidro temperado',
    subtitle: '1 folha fixa + 1 porta correr · Kit alumínio',
    typology: 'box_temperado',
    widthMm: 1200,
    heightMm: 1900,
    qty: 1,
    glassType: 'incolor_8mm',
    pricePerM2: 394,
    manualTotalOverride: null,
  },
  {
    uid: 'line_init_3',
    styleId: 'pg-1520-cp',
    code: 'PG_1520_CP',
    name: 'Porta de giro · Vidro temperado',
    subtitle: 'Ferragem 1101/1103 + fechadura 1520',
    typology: 'porta_pivotante_vidro',
    widthMm: 900,
    heightMm: 2100,
    qty: 1,
    glassType: 'incolor_10mm',
    pricePerM2: 553,
    manualTotalOverride: null,
  },
];

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function SerralhaApp() {
  const [section, setSection] = useState<AppSection>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [toast, setToast] = useState<string>('');

  // Favorites for Acesso Rápido (max 3) & Agenda
  const [favorites, setFavorites] = useState<string[]>(() =>
    loadLocal('serralhapro_favorites_v1', ['orcamentos', 'clientes', 'financeiro']),
  );
  const [agendaItems, setAgendaItems] = useState<AgendaItem[]>(() =>
    loadLocal('serralhapro_agenda_v1', []),
  );

  // Editable Glass Prices & Project Styles (persisted locally so edits stick immediately)
  const [glassPrices, setGlassPrices] = useState<EditableGlassPrice[]>(() =>
    loadLocal('serralhapro_glass_prices_v1', INITIAL_GLASS_PRICES),
  );
  const [projectStyles, setProjectStyles] = useState<ProjectStyleTemplate[]>(() =>
    mergeProjectStyles(loadLocal('serralhapro_project_styles_v2', INITIAL_PROJECT_STYLES)),
  );

  useEffect(() => {
    window.localStorage.setItem('serralhapro_favorites_v1', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    window.localStorage.setItem('serralhapro_agenda_v1', JSON.stringify(agendaItems));
  }, [agendaItems]);

  useEffect(() => {
    window.localStorage.setItem('serralhapro_glass_prices_v1', JSON.stringify(glassPrices));
  }, [glassPrices]);

  useEffect(() => {
    window.localStorage.setItem('serralhapro_project_styles_v2', JSON.stringify(projectStyles));
  }, [projectStyles]);

  // Firestore collections state (with local default materials so calculator always works)
  const [workshop, setWorkshop] = useState<WorkshopProfile>({
    ownerId: '',
    ...DEFAULT_WORKSHOP_PROFILE,
  });
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [materials, setMaterials] = useState<MaterialRecord[]>(() =>
    DEFAULT_MATERIALS_SEED.map((m, idx) => ({
      ...m,
      id: `local_mat_${idx}`,
      ownerId: '',
    })),
  );
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [contracts, setContracts] = useState<ContractRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);

  // Active Calculator & Multi-Item Builder State
  const [quoteLines, setQuoteLines] = useState<QuoteBuilderLine[]>(INITIAL_LINES);
  const [activeLineUid, setActiveLineUid] = useState<string>(INITIAL_LINES[0].uid);
  const [config, setConfig] = useState<CalculatorConfig>(() => ({
    ...createDefaultCalculatorConfig('janela_vidro_esquadria'),
    title: 'J2BF - 8mm · Janela 2 folhas · bandeira fixa',
    widthM: 1.3,
    heightM: 1.2,
    glassType: 'incolor_8mm',
  }));
  const [selectedClientName, setSelectedClientName] = useState('');
  const [selectedClientPhone, setSelectedClientPhone] = useState('');
  const [selectedClientAddress, setSelectedClientAddress] = useState('');
  const [paymentTerms, setPaymentTerms] = useState(DEFAULT_WORKSHOP_PROFILE.paymentTerms);
  const [notes, setNotes] = useState('');
  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null);
  const [savingQuote, setSavingQuote] = useState(false);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [snapshot3dUrl, setSnapshot3dUrl] = useState<string | null>(null);
  const [preselectedQuoteForDoc, setPreselectedQuoteForDoc] = useState<QuoteRecord | null>(null);
  const [showNewQuotePicker, setShowNewQuotePicker] = useState(false);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  // Auth subscription
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load user data when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;

    const loadAllData = async () => {
      try {
        // 1. Workshop profile
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const raw = userSnap.data() as WorkshopProfile;
          const data: WorkshopProfile =
            raw.workshopName === 'Serralheria & Esquadrias Modelo'
              ? { ...raw, workshopName: 'BLS Vidros' }
              : raw;
          if (data.workshopName !== raw.workshopName) {
            await updateDoc(userRef, {
              workshopName: 'BLS Vidros',
              updatedAt: serverTimestamp(),
            });
          }
          setWorkshop(data);
          setPaymentTerms(data.paymentTerms || DEFAULT_WORKSHOP_PROFILE.paymentTerms);
        } else {
          const initialProfile: WorkshopProfile = {
            ownerId: uid,
            ...DEFAULT_WORKSHOP_PROFILE,
            ownerName: user.displayName || '',
          };
          await setDoc(userRef, {
            ...initialProfile,
            updatedAt: serverTimestamp(),
          });
          setWorkshop(initialProfile);
        }

        // 2. Scoped collection reads (limit 50)
        const loadScoped = async <T extends { id: string }>(colName: string): Promise<T[]> => {
          try {
            const q = query(
              collection(db, colName),
              where('ownerId', '==', uid),
              limit(50),
            );
            const snap = await getDocs(q);
            return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) } as T));
          } catch (err) {
            handleFirestoreError(err, OperationType.LIST, colName);
            return [];
          }
        };

        const [cl, sup, mat, qts, trxs, cts, invs] = await Promise.all([
          loadScoped<ClientRecord>('clients'),
          loadScoped<SupplierRecord>('suppliers'),
          loadScoped<MaterialRecord>('materials'),
          loadScoped<QuoteRecord>('quotes'),
          loadScoped<TransactionRecord>('transactions'),
          loadScoped<ContractRecord>('contracts'),
          loadScoped<InvoiceRecord>('invoices'),
        ]);

        setClients(cl);
        setSuppliers(sup);
        if (mat.length > 0) {
          const existingNames = new Set(mat.map((item) => item.name.toLowerCase()));
          const missingSeeds: MaterialRecord[] = DEFAULT_MATERIALS_SEED.filter(
            (seed) => !existingNames.has(seed.name.toLowerCase()),
          ).map((m, idx) => ({
            ...m,
            id: `local_mat_seed_${idx}`,
            ownerId: uid,
          }));
          setMaterials([...mat, ...missingSeeds]);
        }
        setQuotes(qts);
        setTransactions(trxs);
        setContracts(cts);
        setInvoices(invs);
      } catch (err) {
        console.error(err);
      }
    };

    void loadAllData();
  }, [authReady, user]);

  // Technical calculation for active item + aggregated total for multi-item quote
  const calc = useMemo(() => calculateProjectQuote(config, materials), [config, materials]);

  const multiItemTotalPrice = useMemo(
    () =>
      quoteLines.reduce(
        (acc, line) => acc + computeQuoteLineTotal(line, glassPrices).total,
        0,
      ),
    [quoteLines, glassPrices],
  );

  const requireSignedInUser = async (): Promise<User | null> => {
    if (user) return user;
    try {
      const logged = await signInWithGoogle();
      showNotice('Conta conectada! Agora seus dados ficam salvos na nuvem.');
      return logged;
    } catch {
      showNotice('Faça login com o Google para salvar na nuvem.');
      return null;
    }
  };

  // Save Quote
  const handleSaveQuote = async () => {
    const activeUser = await requireSignedInUser();
    if (!activeUser) return;

    setSavingQuote(true);
    try {
      const quoteId = editingQuoteId || `qt_${Date.now()}`;
      const quoteNumber =
        editingQuoteId
          ? quotes.find((q) => q.id === editingQuoteId)?.quoteNumber || `ORC-${quotes.length + 1}`
          : `ORC-${String(quotes.length + 1).padStart(4, '0')}`;

      const formattedItems = quoteLines.slice(0, 35).map((line) => {
        const { areaM2, effectivePriceM2, total } = computeQuoteLineTotal(line, glassPrices);
        return {
          name: `${line.code} · ${line.name} (${line.widthMm}×${line.heightMm}mm)`,
          unit: `${areaM2.toFixed(2)} m²`,
          qty: line.qty,
          unitPrice: effectivePriceM2,
          total,
        };
      });

      const payload = {
        ownerId: activeUser.uid,
        quoteNumber,
        title:
          quoteLines.length === 0
            ? config.title
            : quoteLines.length > 1
              ? `${quoteLines[0].code} + ${quoteLines.length - 1} ${quoteLines.length - 1 === 1 ? 'item' : 'itens'}`
              : `${quoteLines[0].code} · ${quoteLines[0].name}`,
        clientName: selectedClientName.trim() || 'Cliente Avulso',
        clientPhone: selectedClientPhone.trim(),
        clientAddress: selectedClientAddress.trim(),
        status: 'rascunho' as QuoteStatus,
        typology: config.typology,
        widthM: config.widthM,
        heightM: config.heightM,
        dimensionsSummary: `${quoteLines.length} ${quoteLines.length === 1 ? 'item' : 'itens'} · ${calc.dimensionsSummary}`,
        materialCost: calc.materialCost,
        consumablesCost: calc.consumablesCost,
        laborCost: calc.laborCost,
        freightCost: calc.freightCost,
        profitPct: config.profitPct,
        discountAmount: config.discountAmount,
        totalPrice: multiItemTotalPrice,
        deliveryDays: config.deliveryDays,
        paymentTerms,
        notes,
        include3dInQuote: config.include3dInQuote,
        finishColor: config.finishColor,
        glassType: config.glassType,
        itemsCount: formattedItems.length,
        items: formattedItems,
        updatedAt: serverTimestamp(),
      };

      const ref = doc(db, 'quotes', quoteId);
      if (editingQuoteId) {
        await updateDoc(ref, payload);
        setQuotes((prev) =>
          prev.map((q) => (q.id === quoteId ? ({ ...q, ...payload, id: quoteId } as QuoteRecord) : q)),
        );
        showNotice(`Orçamento ${quoteNumber} atualizado!`);
      } else {
        await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
        setQuotes((prev) => [{ ...payload, id: quoteId } as QuoteRecord, ...prev]);
        setEditingQuoteId(quoteId);
        showNotice(`Orçamento ${quoteNumber} salvo na nuvem!`);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'quotes');
    } finally {
      setSavingQuote(false);
    }
  };

  // Generic CRUD helpers
  const createClient = async (
    data: Omit<ClientRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => {
    const u = await requireSignedInUser();
    if (!u) return;
    const id = `cl_${Date.now()}`;
    const docData = { ...data, ownerId: u.uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
    try {
      await setDoc(doc(db, 'clients', id), docData);
      setClients((prev) => [{ id, ownerId: u.uid, ...data }, ...prev]);
      showNotice('Cliente salvo!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `clients/${id}`);
    }
  };

  const deleteClient = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'clients', id));
      setClients((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `clients/${id}`);
    }
  };

  const createSupplier = async (
    data: Omit<SupplierRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => {
    const u = await requireSignedInUser();
    if (!u) return;
    const id = `sup_${Date.now()}`;
    try {
      await setDoc(doc(db, 'suppliers', id), {
        ...data,
        ownerId: u.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSuppliers((prev) => [{ id, ownerId: u.uid, ...data }, ...prev]);
      showNotice('Fornecedor salvo!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `suppliers/${id}`);
    }
  };

  const deleteSupplier = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'suppliers', id));
      setSuppliers((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `suppliers/${id}`);
    }
  };

  const seedDefaultSuppliers = async () => {
    const u = await requireSignedInUser();
    if (!u) return;
    try {
      const batch = writeBatch(db);
      const created: SupplierRecord[] = [];
      DEFAULT_SUPPLIERS_SEED.forEach((s, i) => {
        const id = `sup_${Date.now()}_${i}`;
        batch.set(doc(db, 'suppliers', id), {
          ...s,
          ownerId: u.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        created.push({ id, ownerId: u.uid, ...s });
      });
      await batch.commit();
      setSuppliers(created);
      showNotice('Fornecedores padrão carregados!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'suppliers');
    }
  };

  const createMaterial = async (
    data: Omit<MaterialRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => {
    const u = await requireSignedInUser();
    if (!u) return;
    const id = `mat_${Date.now()}`;
    try {
      await setDoc(doc(db, 'materials', id), {
        ...data,
        ownerId: u.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setMaterials((prev) => [{ id, ownerId: u.uid, ...data }, ...prev]);
      showNotice('Material adicionado!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `materials/${id}`);
    }
  };

  const updateMaterialPrice = async (id: string, price: number) => {
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, unitPrice: price } : m)));
    if (!user || id.startsWith('local_')) return;
    try {
      await updateDoc(doc(db, 'materials', id), {
        unitPrice: price,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `materials/${id}`);
    }
  };

  const adjustMaterialStock = async (id: string, newQty: number) => {
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, stockQty: newQty } : m)));
    if (!user || id.startsWith('local_')) return;
    try {
      await updateDoc(doc(db, 'materials', id), {
        stockQty: newQty,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `materials/${id}`);
    }
  };

  const deleteMaterial = async (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
    if (!user || id.startsWith('local_')) return;
    try {
      await deleteDoc(doc(db, 'materials', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `materials/${id}`);
    }
  };

  const seedDefaultMaterials = async () => {
    const u = await requireSignedInUser();
    if (!u) return;
    try {
      const batch = writeBatch(db);
      const created: MaterialRecord[] = [];
      DEFAULT_MATERIALS_SEED.forEach((m, i) => {
        const id = `mat_${Date.now()}_${i}`;
        batch.set(doc(db, 'materials', id), {
          ...m,
          ownerId: u.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        created.push({ id, ownerId: u.uid, ...m });
      });
      await batch.commit();
      setMaterials(created);
      showNotice('Tabela padrão de materiais salva na nuvem!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'materials');
    }
  };

  const updateQuoteStatus = async (id: string, status: QuoteStatus) => {
    try {
      await updateDoc(doc(db, 'quotes', id), { status, updatedAt: serverTimestamp() });
      setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `quotes/${id}`);
    }
  };

  const deleteQuote = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'quotes', id));
      setQuotes((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `quotes/${id}`);
    }
  };

  const createTransaction = async (
    data: Omit<TransactionRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => {
    const u = await requireSignedInUser();
    if (!u) return;
    const id = `trx_${Date.now()}`;
    try {
      await setDoc(doc(db, 'transactions', id), {
        ...data,
        ownerId: u.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTransactions((prev) => [{ id, ownerId: u.uid, ...data }, ...prev]);
      showNotice('Lançamento registrado no Financeiro!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `transactions/${id}`);
    }
  };

  const toggleTransactionPaid = async (id: string, current: 'pago' | 'pendente') => {
    const next = current === 'pago' ? 'pendente' : 'pago';
    try {
      await updateDoc(doc(db, 'transactions', id), { status: next, updatedAt: serverTimestamp() });
      setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, status: next } : t)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `transactions/${id}`);
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'transactions', id));
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `transactions/${id}`);
    }
  };

  const createContract = async (
    data: Omit<ContractRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => {
    const u = await requireSignedInUser();
    if (!u) return;
    const id = `ct_${Date.now()}`;
    try {
      await setDoc(doc(db, 'contracts', id), {
        ...data,
        ownerId: u.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setContracts((prev) => [{ id, ownerId: u.uid, ...data }, ...prev]);
      showNotice(`Contrato ${data.contractNumber} gerado!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `contracts/${id}`);
    }
  };

  const updateContractStatus = async (id: string, status: ContractRecord['status']) => {
    try {
      await updateDoc(doc(db, 'contracts', id), { status, updatedAt: serverTimestamp() });
      setContracts((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `contracts/${id}`);
    }
  };

  const deleteContract = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contracts', id));
      setContracts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contracts/${id}`);
    }
  };

  const createInvoice = async (
    data: Omit<InvoiceRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => {
    const u = await requireSignedInUser();
    if (!u) return;
    const id = `inv_${Date.now()}`;
    try {
      await setDoc(doc(db, 'invoices', id), {
        ...data,
        ownerId: u.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setInvoices((prev) => [{ id, ownerId: u.uid, ...data }, ...prev]);
      showNotice(`Espelho ${data.rpsNumber} salvo!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `invoices/${id}`);
    }
  };

  const updateInvoiceStatus = async (id: string, status: InvoiceRecord['status']) => {
    try {
      await updateDoc(doc(db, 'invoices', id), { status, updatedAt: serverTimestamp() });
      setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `invoices/${id}`);
    }
  };

  const deleteInvoice = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'invoices', id));
      setInvoices((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `invoices/${id}`);
    }
  };

  const saveWorkshopProfile = async (updated: WorkshopProfile) => {
    setWorkshop(updated);
    const u = await requireSignedInUser();
    if (!u) return;
    try {
      await setDoc(doc(db, 'users', u.uid), {
        ...updated,
        ownerId: u.uid,
        updatedAt: serverTimestamp(),
      });
      showNotice('Configurações salvas!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${u.uid}`);
    }
  };

  const handleSelectTypologyFromCatalog = (typologyId: TypologyId) => {
    const style = projectStyles.find((s) => s.typology === typologyId);
    const preset = TYPOLOGY_PRESETS.find((t) => t.id === typologyId);
    if (style) {
      const newLine: QuoteBuilderLine = {
        uid: `line_${Date.now()}`,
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
      setActiveLineUid(newLine.uid);
      setConfig((prev) => ({
        ...prev,
        typology: style.typology,
        title: `${style.code} · ${style.name}`,
        widthM: style.defaultWidthMm / 1000,
        heightM: style.defaultHeightMm / 1000,
        glassType: style.defaultGlassType,
        infillMode: preset?.defaultInfill ?? prev.infillMode,
      }));
    } else if (preset) {
      setConfig((prev) => ({
        ...prev,
        typology: preset.id,
        title: preset.name,
        widthM: preset.defaultWidthM,
        heightM: preset.defaultHeightM,
        infillMode: preset.defaultInfill,
        glassType: preset.defaultGlass,
      }));
    }
    setShowNewQuotePicker(false);
    setSection('calculadora');
  };

  const toggleFavoriteTool = (toolId: string) => {
    setFavorites((prev) => {
      if (prev.includes(toolId)) {
        return prev.filter((id) => id !== toolId);
      }
      if (prev.length >= 3) {
        showNotice('Você pode escolher até 3 favoritos. Remova um antes de adicionar outro.');
        return prev;
      }
      return [...prev, toolId];
    });
  };

  const navGroups: {
    groupLabel: string;
    items: { id: AppSection; label: string; icon: React.ReactNode }[];
  }[] = [
    {
      groupLabel: 'Orçamento & Engenharia',
      items: [
        { id: 'inicio', label: 'Menu Inicial', icon: <Home className="w-4 h-4" /> },
        { id: 'calculadora', label: 'Calculadora', icon: <Calculator className="w-4 h-4" /> },
        { id: 'tipologias', label: 'Vidro e Esquadria', icon: <LayoutGrid className="w-4 h-4" /> },
        { id: 'projeto_3d', label: 'Projetos 3D', icon: <Box className="w-4 h-4" /> },
        { id: 'plano_corte', label: 'Plano de Corte', icon: <Scissors className="w-4 h-4" /> },
        { id: 'tempera', label: 'Projeto p/ Têmpera', icon: <Layers className="w-4 h-4" /> },
      ],
    },
    {
      groupLabel: 'Comercial & Fiscal',
      items: [
        { id: 'orcamentos', label: 'Orçamentos Salvos', icon: <FolderKanban className="w-4 h-4" /> },
        { id: 'contratos', label: 'Emissão de Contrato', icon: <FileCheck2 className="w-4 h-4" /> },
        { id: 'nota_fiscal', label: 'Nota Fiscal (NFS-e)', icon: <Receipt className="w-4 h-4" /> },
        { id: 'financeiro', label: 'Financeiro', icon: <TrendingUp className="w-4 h-4" /> },
        { id: 'agenda', label: 'Agenda de Obras', icon: <CalendarClock className="w-4 h-4" /> },
        { id: 'anuncio', label: 'Anúncio', icon: <Megaphone className="w-4 h-4" /> },
      ],
    },
    {
      groupLabel: 'Oficina & Suprimentos',
      items: [
        { id: 'clientes', label: 'Cadastro de Clientes', icon: <Users className="w-4 h-4" /> },
        { id: 'materiais', label: 'Materiais & Compras', icon: <Package className="w-4 h-4" /> },
        { id: 'fornecedores', label: 'Fornecedores', icon: <Truck className="w-4 h-4" /> },
        { id: 'estoque', label: 'Estoque', icon: <Warehouse className="w-4 h-4" /> },
        { id: 'configuracoes', label: 'Configurações', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  const activeNavTitle =
    navGroups.flatMap((g) => g.items).find((i) => i.id === section)?.label ?? 'Menu Inicial';

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-slate-900 text-slate-200 border-r border-slate-800">
        <div className="px-5 py-4 border-b border-slate-800">
          <span className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap">
            BLS Vidros
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((g) => (
            <div key={g.groupLabel} className="space-y-1">
              <div className="px-3 text-[11px] font-semibold text-slate-400">
                {g.groupLabel}
              </div>
              {g.items.map((item) => {
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'calculadora') {
                        setShowNewQuotePicker(false);
                      }
                      setSection(item.id);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-amber-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs">
          {user ? (
            <div className="flex items-center justify-between gap-2">
              <div className="truncate text-slate-300">{user.displayName || user.email}</div>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white shrink-0"
                title="Sair"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium inline-flex items-center justify-center gap-2"
            >
              <LogIn className="w-3.5 h-3.5" />
              Entrar com Google
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-slate-900 text-slate-200 h-full flex flex-col z-10">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-display text-lg font-bold text-white">BLS Vidros</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {navGroups.map((g) => (
                <div key={g.groupLabel} className="space-y-1">
                  <div className="px-3 text-[11px] font-semibold text-slate-400">
                    {g.groupLabel}
                  </div>
                  {g.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (item.id === 'calculadora') {
                          setShowNewQuotePicker(false);
                        }
                        setSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                        section === item.id
                          ? 'bg-amber-600 text-white'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (3-zone contract) */}
        <header className="no-print bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Abrir menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 truncate">
              <span className="font-semibold text-slate-900 whitespace-nowrap">
                {workshop.workshopName}
              </span>
              <span aria-hidden="true">/</span>
              <span className="truncate">{activeNavTitle}</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setSection('inicio')}
              className="hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => {
                setShowNewQuotePicker(false);
                setSection('calculadora');
              }}
              className="hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Calculadora
            </button>
            <button
              type="button"
              onClick={() => setSection('projeto_3d')}
              className="hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              3D
            </button>
            <button
              type="button"
              onClick={() => setSection('plano_corte')}
              className="hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Plano de Corte
            </button>
            <button
              type="button"
              onClick={() => setSection('orcamentos')}
              className="hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Orçamentos
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setProposalOpen(true)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Enviar Orçamento
            </button>
          </div>
        </header>

        {toast && (
          <div className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg">
            {toast}
          </div>
        )}

        <main className="flex-1 p-5 sm:p-6 max-w-[1400px] w-full mx-auto">
          {section === 'inicio' && (
            <HomeMenuView
              favorites={favorites}
              onToggleFavorite={toggleFavoriteTool}
              onNavigate={(target) => {
                if (target === 'calculadora') {
                  setShowNewQuotePicker(false);
                }
                setSection(target);
              }}
              onStartNewQuote={() => {
                setEditingQuoteId(null);
                setSelectedClientName('');
                setSelectedClientPhone('');
                setSelectedClientAddress('');
                setQuoteLines([]);
                setShowNewQuotePicker(true);
                setSection('calculadora');
              }}
            />
          )}

          {section === 'agenda' && (
            <AgendaView
              items={agendaItems}
              onAdd={(item) =>
                setAgendaItems((prev) => [
                  { ...item, id: `ag_${Date.now()}`, done: false },
                  ...prev,
                ])
              }
              onToggleDone={(id) =>
                setAgendaItems((prev) =>
                  prev.map((a) => (a.id === id ? { ...a, done: !a.done } : a)),
                )
              }
              onDelete={(id) =>
                setAgendaItems((prev) => prev.filter((a) => a.id !== id))
              }
            />
          )}

          {section === 'calculadora' && (
            <CalculatorWorkspace
              config={config}
              setConfig={setConfig}
              calc={calc}
              clients={clients}
              selectedClientName={selectedClientName}
              setSelectedClientName={setSelectedClientName}
              selectedClientPhone={selectedClientPhone}
              setSelectedClientPhone={setSelectedClientPhone}
              selectedClientAddress={selectedClientAddress}
              setSelectedClientAddress={setSelectedClientAddress}
              paymentTerms={paymentTerms}
              setPaymentTerms={setPaymentTerms}
              notes={notes}
              setNotes={setNotes}
              editingQuoteId={editingQuoteId}
              saving={savingQuote}
              onSaveQuote={() => void handleSaveQuote()}
              onOpenProposal={() => setProposalOpen(true)}
              onNavigate={setSection}
              quoteLines={quoteLines}
              setQuoteLines={setQuoteLines}
              activeLineUid={activeLineUid}
              setActiveLineUid={setActiveLineUid}
              projectStyles={projectStyles}
              setProjectStyles={setProjectStyles}
              glassPrices={glassPrices}
              setGlassPrices={setGlassPrices}
              showProjectPicker={showNewQuotePicker}
              onChangeShowProjectPicker={setShowNewQuotePicker}
            />
          )}

          {section === 'tipologias' && (
            <TypologiesCatalogView
              activeTypology={config.typology}
              onSelectTypology={handleSelectTypologyFromCatalog}
            />
          )}

          {section === 'projeto_3d' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Projeto 3D Interativo — {config.title}
                  </h2>
                  <p className="text-sm text-slate-500">
                    Gire em 360°, troque pintura e vidro, e anexe a perspectiva 3D direto no orçamento do cliente.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProposalOpen(true)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white whitespace-nowrap shrink-0"
                >
                  Visualizar Proposta com 3D
                </button>
              </div>
              <Project3DViewer
                config={config}
                onChangeFinish={(finishColor) => setConfig((p) => ({ ...p, finishColor }))}
                onChangeGlass={(glassType) => setConfig((p) => ({ ...p, glassType }))}
                onCaptureSnapshot={(url) => {
                  setSnapshot3dUrl(url);
                  setConfig((p) => ({ ...p, include3dInQuote: true }));
                  showNotice('Imagem 3D anexada à proposta!');
                }}
              />
            </div>
          )}

          {(section === 'plano_corte' || section === 'tempera') && (
            <CuttingPlanView mode={section} config={config} calc={calc} />
          )}

          {section === 'orcamentos' && (
            <SavedQuotesView
              quotes={quotes}
              onLoadQuote={(q) => {
                setEditingQuoteId(q.id);
                setSelectedClientName(q.clientName);
                setSelectedClientPhone(q.clientPhone);
                setSelectedClientAddress(q.clientAddress);
                setPaymentTerms(q.paymentTerms);
                setNotes(q.notes);
                setConfig((p) => ({
                  ...p,
                  typology: q.typology,
                  title: q.title,
                  widthM: q.widthM,
                  heightM: q.heightM,
                  deliveryDays: q.deliveryDays,
                  finishColor: q.finishColor,
                  glassType: q.glassType,
                }));
                setShowNewQuotePicker(false);
                setSection('calculadora');
              }}
              onUpdateStatus={updateQuoteStatus}
              onDeleteQuote={deleteQuote}
              onGenerateContract={(q) => {
                setPreselectedQuoteForDoc(q);
                setSection('contratos');
              }}
              onGenerateInvoice={(q) => {
                setPreselectedQuoteForDoc(q);
                setSection('nota_fiscal');
              }}
              onAddRevenueFromQuote={async (q) => {
                await createTransaction({
                  type: 'receita',
                  category: 'obra',
                  description: `Recebimento Orçamento ${q.quoteNumber} - ${q.clientName}`,
                  quoteId: q.id,
                  quoteTitle: `${q.quoteNumber} - ${q.title}`,
                  amount: q.totalPrice,
                  date: new Date().toISOString().slice(0, 10),
                  status: 'pago',
                });
                setSection('financeiro');
              }}
            />
          )}

          {section === 'contratos' && (
            <ContractsView
              contracts={contracts}
              quotes={quotes}
              workshop={workshop}
              preselectedQuote={preselectedQuoteForDoc}
              onCreateContract={createContract}
              onUpdateStatus={updateContractStatus}
              onDeleteContract={deleteContract}
            />
          )}

          {section === 'nota_fiscal' && (
            <InvoicesView
              invoices={invoices}
              quotes={quotes}
              workshop={workshop}
              preselectedQuote={preselectedQuoteForDoc}
              onCreateInvoice={createInvoice}
              onUpdateStatus={updateInvoiceStatus}
              onDeleteInvoice={deleteInvoice}
            />
          )}

          {section === 'financeiro' && (
            <FinanceView
              transactions={transactions}
              quotes={quotes}
              onCreateTransaction={createTransaction}
              onTogglePaid={toggleTransactionPaid}
              onDeleteTransaction={deleteTransaction}
            />
          )}

          {section === 'clientes' && (
            <ClientsView
              clients={clients}
              onCreateClient={createClient}
              onDeleteClient={deleteClient}
              onUseClientInCalc={(client) => {
                setSelectedClientName(client.name);
                setSelectedClientPhone(client.phone);
                setSelectedClientAddress([client.address, client.city].filter(Boolean).join(' - '));
                setShowNewQuotePicker(false);
                setSection('calculadora');
              }}
            />
          )}

          {section === 'fornecedores' && (
            <SuppliersView
              suppliers={suppliers}
              onCreateSupplier={createSupplier}
              onDeleteSupplier={deleteSupplier}
              onSeedDefaults={seedDefaultSuppliers}
            />
          )}

          {(section === 'materiais' || section === 'estoque') && (
            <MaterialsAndStockView
              mode={section}
              materials={materials}
              calc={calc}
              onCreateMaterial={createMaterial}
              onUpdatePrice={updateMaterialPrice}
              onAdjustStock={adjustMaterialStock}
              onDeleteMaterial={deleteMaterial}
              onSeedDefaults={seedDefaultMaterials}
              onNavigate={setSection}
              glassPrices={glassPrices}
              setGlassPrices={setGlassPrices}
            />
          )}

          {(section === 'anuncio' || section === 'configuracoes') && (
            <AdAndSettingsView
              mode={section}
              workshop={workshop}
              onSaveProfile={saveWorkshopProfile}
              onCreateLeadQuote={(leadName, leadPhone, leadService) => {
                setSelectedClientName(leadName);
                setSelectedClientPhone(leadPhone);
                setConfig((p) => ({ ...p, title: leadService || p.title }));
                setEditingQuoteId(null);
                setShowNewQuotePicker(false);
                setSection('calculadora');
              }}
            />
          )}
        </main>
      </div>

      <QuoteProposalModal
        open={proposalOpen}
        onClose={() => setProposalOpen(false)}
        workshop={workshop}
        quoteNumber={
          editingQuoteId
            ? quotes.find((q) => q.id === editingQuoteId)?.quoteNumber || 'ORC-EDIT'
            : `ORC-${String(quotes.length + 1).padStart(4, '0')}`
        }
        clientName={selectedClientName}
        clientPhone={selectedClientPhone}
        clientAddress={selectedClientAddress}
        config={config}
        quoteLines={quoteLines}
        glassPrices={glassPrices}
        totalPrice={multiItemTotalPrice}
        paymentTerms={paymentTerms}
        notes={notes}
        snapshot3dUrl={snapshot3dUrl}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SerralhaApp />
    </AppErrorBoundary>
  );
}
