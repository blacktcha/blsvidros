import React, { useState } from 'react';
import {
  Check,
  Copy,
  FileCheck2,
  FileText,
  Megaphone,
  Plus,
  Printer,
  Receipt,
  Settings,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { formatBRL } from '../lib/calculations';
import type {
  ContractRecord,
  InvoiceRecord,
  QuoteRecord,
  QuoteStatus,
  TransactionRecord,
  WorkshopProfile,
} from '../types';

const STATUS_LABEL: Record<QuoteStatus, string> = {
  rascunho: 'Rascunho',
  enviado: 'Enviado',
  aprovado: 'Aprovado',
  recusado: 'Recusado',
  concluido: 'Concluído',
};

const STATUS_CLASS: Record<QuoteStatus, string> = {
  rascunho: 'text-slate-600',
  enviado: 'text-sky-700 font-medium',
  aprovado: 'text-emerald-700 font-semibold',
  recusado: 'text-red-700',
  concluido: 'text-slate-900 font-semibold',
};

export const SavedQuotesView: React.FC<{
  quotes: QuoteRecord[];
  onLoadQuote: (q: QuoteRecord) => void;
  onUpdateStatus: (id: string, status: QuoteStatus) => Promise<void>;
  onDeleteQuote: (id: string) => Promise<void>;
  onGenerateContract: (q: QuoteRecord) => void;
  onGenerateInvoice: (q: QuoteRecord) => void;
  onAddRevenueFromQuote: (q: QuoteRecord) => Promise<void>;
}> = ({
  quotes,
  onLoadQuote,
  onUpdateStatus,
  onDeleteQuote,
  onGenerateContract,
  onGenerateInvoice,
  onAddRevenueFromQuote,
}) => {
  const [filter, setFilter] = useState<'todos' | QuoteStatus>('todos');
  const [search, setSearch] = useState('');

  const filtered = quotes.filter((q) => {
    const okStatus = filter === 'todos' || q.status === filter;
    const okSearch =
      q.title.toLowerCase().includes(search.toLowerCase()) ||
      q.clientName.toLowerCase().includes(search.toLowerCase()) ||
      q.quoteNumber.toLowerCase().includes(search.toLowerCase());
    return okStatus && okSearch;
  });

  const approvedTotal = quotes
    .filter((q) => q.status === 'aprovado' || q.status === 'concluido')
    .reduce((acc, q) => acc + q.totalPrice, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total de Orçamentos Salvos</div>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{quotes.length}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Aprovados / Concluídos</div>
          <div className="text-2xl font-bold font-mono text-emerald-700 mt-1">
            {quotes.filter((q) => q.status === 'aprovado' || q.status === 'concluido').length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Volume Aprovado</div>
          <div className="text-2xl font-bold font-mono text-amber-700 mt-1">
            {formatBRL(approvedTotal)}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['todos', 'rascunho', 'enviado', 'aprovado', 'concluido', 'recusado'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                    filter === st
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st === 'todos' ? 'Todos' : STATUS_LABEL[st]}
                </button>
              ),
            )}
          </div>
          <input
            type="text"
            placeholder="Buscar cliente, nº ou serviço..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg px-3 py-2 w-full sm:w-64"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center text-sm text-slate-500">
            Nenhum orçamento encontrado com este filtro. Crie e salve um orçamento na Calculadora.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-semibold">Nº</th>
                  <th className="p-2.5 font-semibold">Projeto / Medidas</th>
                  <th className="p-2.5 font-semibold">Cliente</th>
                  <th className="p-2.5 font-semibold">Status</th>
                  <th className="p-2.5 font-semibold text-right">Valor Total</th>
                  <th className="p-2.5 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-semibold text-slate-700">{q.quoteNumber}</td>
                    <td className="p-2.5">
                      <div className="font-semibold text-slate-900">{q.title}</div>
                      <div className="text-[11px] font-mono text-slate-500">{q.dimensionsSummary}</div>
                    </td>
                    <td className="p-2.5 text-slate-700">
                      <div>{q.clientName}</div>
                      <div className="text-[11px] font-mono text-slate-400">{q.clientPhone}</div>
                    </td>
                    <td className="p-2.5">
                      {q.status === 'concluido' ? (
                        <span className={STATUS_CLASS[q.status]}>{STATUS_LABEL[q.status]} (Finalizado)</span>
                      ) : (
                        <select
                          value={q.status}
                          onChange={(e) => void onUpdateStatus(q.id, e.target.value as QuoteStatus)}
                          className={`text-xs border border-slate-200 rounded px-2 py-1 bg-white ${STATUS_CLASS[q.status]}`}
                        >
                          {(['rascunho', 'enviado', 'aprovado', 'recusado', 'concluido'] as QuoteStatus[]).map(
                            (s) => (
                              <option key={s} value={s}>
                                {STATUS_LABEL[s]}
                              </option>
                            ),
                          )}
                        </select>
                      )}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-slate-900">
                      {formatBRL(q.totalPrice)}
                    </td>
                    <td className="p-2.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onLoadQuote(q)}
                        className="px-2 py-1 rounded bg-slate-900 text-white hover:bg-slate-800"
                      >
                        Abrir
                      </button>
                      <button
                        type="button"
                        onClick={() => onGenerateContract(q)}
                        className="px-2 py-1 rounded border border-slate-300 hover:bg-slate-100 text-slate-700"
                      >
                        Contrato
                      </button>
                      <button
                        type="button"
                        onClick={() => onGenerateInvoice(q)}
                        className="px-2 py-1 rounded border border-slate-300 hover:bg-slate-100 text-slate-700"
                      >
                        NFS-e
                      </button>
                      <button
                        type="button"
                        onClick={() => void onAddRevenueFromQuote(q)}
                        className="px-2 py-1 rounded border border-emerald-300 text-emerald-800 hover:bg-emerald-50"
                        title="Lançar receita no Financeiro"
                      >
                        + Financeiro
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteQuote(q.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                        title="Excluir orçamento"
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

export const ContractsView: React.FC<{
  contracts: ContractRecord[];
  quotes: QuoteRecord[];
  workshop: WorkshopProfile;
  preselectedQuote?: QuoteRecord | null;
  onCreateContract: (
    data: Omit<ContractRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onUpdateStatus: (id: string, status: ContractRecord['status']) => Promise<void>;
  onDeleteContract: (id: string) => Promise<void>;
}> = ({
  contracts,
  quotes,
  workshop,
  preselectedQuote,
  onCreateContract,
  onUpdateStatus,
  onDeleteContract,
}) => {
  const [quoteId, setQuoteId] = useState(preselectedQuote?.id ?? '');
  const [clientName, setClientName] = useState(preselectedQuote?.clientName ?? '');
  const [clientDocument, setClientDocument] = useState('');
  const [clientAddress, setClientAddress] = useState(preselectedQuote?.clientAddress ?? '');
  const [serviceTitle, setServiceTitle] = useState(
    preselectedQuote
      ? `${preselectedQuote.title} (${preselectedQuote.dimensionsSummary})`
      : '',
  );
  const [totalValue, setTotalValue] = useState(preselectedQuote?.totalPrice ?? 2500);
  const [paymentTerms, setPaymentTerms] = useState(
    preselectedQuote?.paymentTerms ?? workshop.paymentTerms,
  );
  const [deliveryDays, setDeliveryDays] = useState(preselectedQuote?.deliveryDays ?? 15);
  const [warrantyMonths, setWarrantyMonths] = useState(12);
  const [previewContract, setPreviewContract] = useState<ContractRecord | null>(null);

  const handleSelectQuote = (id: string) => {
    setQuoteId(id);
    const q = quotes.find((item) => item.id === id);
    if (!q) return;
    setClientName(q.clientName);
    setClientAddress(q.clientAddress);
    setServiceTitle(`${q.title} (${q.dimensionsSummary})`);
    setTotalValue(q.totalPrice);
    setPaymentTerms(q.paymentTerms);
    setDeliveryDays(q.deliveryDays);
  };

  const buildDefaultClauses = () =>
    [
      `1. DO OBJETO: A CONTRATADA (${workshop.workshopName}) compromete-se a fabricar e instalar: ${serviceTitle}.`,
      `2. DO PREÇO E PAGAMENTO: O valor total dos serviços é de ${formatBRL(totalValue)}, a ser pago conforme: ${paymentTerms}.`,
      `3. DO PRAZO DE ENTREGA: A entrega e instalação ocorrerão em até ${deliveryDays} dias úteis após a confirmação do sinal e medição final em obra.`,
      `4. DAS CONDIÇÕES DE OBRA: Caberá ao CONTRATANTE disponibilizar ponto de energia elétrica (110V/220V) e acesso livre ao local da instalação.`,
      `5. DA GARANTIA: A CONTRATADA concede garantia de ${warrantyMonths} meses contra defeitos de solda, fabricação estrutural e instalação, não cobrindo mau uso ou danos por terceiros.`,
    ].join('\n\n');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !serviceTitle.trim()) return;
    const contractNumber = `CT-${String(contracts.length + 1).padStart(4, '0')}`;
    await onCreateContract({
      quoteId,
      contractNumber,
      clientName: clientName.trim(),
      clientDocument: clientDocument.trim(),
      clientAddress: clientAddress.trim(),
      serviceTitle: serviceTitle.trim(),
      totalValue: Number(totalValue) || 0,
      paymentTerms: paymentTerms.trim(),
      deliveryDays: Number(deliveryDays) || 15,
      warrantyMonths: Number(warrantyMonths) || 12,
      clausesText: buildDefaultClauses(),
      status: 'emitido',
    });
  };

  return (
    <div className="space-y-6">
      <div className="no-print bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <FileCheck2 className="w-4 h-4 text-amber-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Emissão Rápida de Contrato de Prestação de Serviço
          </h2>
        </div>

        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={quoteId}
            onChange={(e) => handleSelectQuote(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white sm:col-span-2"
          >
            <option value="">Puxar dados de um orçamento salvo (opcional)...</option>
            {quotes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.quoteNumber} · {q.clientName} · {formatBRL(q.totalPrice)}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Nome do Contratante *"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="CPF / CNPJ do Contratante"
            value={clientDocument}
            onChange={(e) => setClientDocument(e.target.value)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            required
            placeholder="Descrição do Serviço Contratado *"
            value={serviceTitle}
            onChange={(e) => setServiceTitle(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Endereço completo da obra"
            value={clientAddress}
            onChange={(e) => setClientAddress(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 sm:col-span-2"
          />
          <input
            type="number"
            step="0.01"
            placeholder="Valor Total (R$)"
            value={totalValue}
            onChange={(e) => setTotalValue(Number(e.target.value) || 0)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            placeholder="Prazo (dias úteis)"
            value={deliveryDays}
            onChange={(e) => setDeliveryDays(Number(e.target.value) || 1)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            placeholder="Garantia (meses)"
            value={warrantyMonths}
            onChange={(e) => setWarrantyMonths(Number(e.target.value) || 12)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white"
          >
            Gerar Contrato
          </button>
          <input
            type="text"
            placeholder="Condições de pagamento"
            value={paymentTerms}
            onChange={(e) => setPaymentTerms(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 sm:col-span-4"
          />
        </form>
      </div>

      {/* Contracts List */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Contratos Emitidos ({contracts.length})
        </h3>
        {contracts.length === 0 ? (
          <p className="text-xs text-slate-500">Nenhum contrato gerado ainda.</p>
        ) : (
          <div className="space-y-2">
            {contracts.map((c) => (
              <div
                key={c.id}
                className="border border-slate-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-900">
                    <span className="font-mono text-amber-700 mr-2">{c.contractNumber}</span>
                    {c.clientName} — {c.serviceTitle}
                  </div>
                  <div className="text-slate-500 font-mono">
                    {formatBRL(c.totalValue)} · Prazo {c.deliveryDays}d · Garantia {c.warrantyMonths} meses
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {c.status === 'assinado' ? (
                    <span className="text-emerald-700 font-semibold">Assinado</span>
                  ) : (
                    <select
                      value={c.status}
                      onChange={(e) =>
                        void onUpdateStatus(c.id, e.target.value as ContractRecord['status'])
                      }
                      className="border border-slate-200 rounded px-2 py-1 bg-white"
                    >
                      <option value="rascunho">Rascunho</option>
                      <option value="emitido">Emitido</option>
                      <option value="assinado">Assinado</option>
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewContract(c)}
                    className="px-2.5 py-1 rounded bg-slate-900 text-white hover:bg-slate-800 inline-flex items-center gap-1"
                  >
                    <Printer className="w-3 h-3" />
                    Abrir / Imprimir
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteContract(c.id)}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Printable Contract Sheet */}
      {previewContract && (
        <div className="print-sheet bg-white border border-slate-300 rounded-xl p-8 space-y-5">
          <div className="no-print flex justify-between items-center border-b border-slate-200 pb-3">
            <span className="text-xs font-medium text-slate-500">
              Pré-visualização para Impressão / PDF
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir Contrato
              </button>
              <button
                type="button"
                onClick={() => setPreviewContract(null)}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-300"
              >
                Fechar
              </button>
            </div>
          </div>

          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-slate-900 uppercase">
              Contrato de Prestação de Serviços de Serralheria — {previewContract.contractNumber}
            </h2>
            <p className="text-xs text-slate-500">
              {workshop.workshopName} {workshop.document ? `· CNPJ/CPF: ${workshop.document}` : ''}
            </p>
          </div>

          <div className="text-xs text-slate-700 space-y-1 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <div>
              <strong>CONTRATANTE:</strong> {previewContract.clientName}{' '}
              {previewContract.clientDocument ? `(${previewContract.clientDocument})` : ''}
            </div>
            <div>
              <strong>LOCAL DA OBRA:</strong> {previewContract.clientAddress || 'Conforme combinado'}
            </div>
            <div>
              <strong>CONTRATADA:</strong> {workshop.workshopName} · Tel: {workshop.phone}
            </div>
          </div>

          <div className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">
            {previewContract.clausesText}
          </div>

          <div className="pt-8 grid grid-cols-2 gap-8 text-xs text-center text-slate-700">
            <div>
              <div className="border-t border-slate-900 pt-2 font-semibold">
                {workshop.workshopName} (CONTRATADA)
              </div>
            </div>
            <div>
              <div className="border-t border-slate-900 pt-2 font-semibold">
                {previewContract.clientName} (CONTRATANTE)
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const InvoicesView: React.FC<{
  invoices: InvoiceRecord[];
  quotes: QuoteRecord[];
  workshop: WorkshopProfile;
  preselectedQuote?: QuoteRecord | null;
  onCreateInvoice: (
    data: Omit<InvoiceRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onUpdateStatus: (id: string, status: InvoiceRecord['status']) => Promise<void>;
  onDeleteInvoice: (id: string) => Promise<void>;
}> = ({
  invoices,
  quotes,
  workshop,
  preselectedQuote,
  onCreateInvoice,
  onUpdateStatus,
  onDeleteInvoice,
}) => {
  const [quoteId, setQuoteId] = useState(preselectedQuote?.id ?? '');
  const [clientName, setClientName] = useState(preselectedQuote?.clientName ?? '');
  const [clientDocument, setClientDocument] = useState('');
  const [serviceDescription, setServiceDescription] = useState(
    preselectedQuote
      ? `Fabricação e instalação de ${preselectedQuote.title} (${preselectedQuote.dimensionsSummary})`
      : '',
  );
  const [cnae, setCnae] = useState('2512-8/00 - Fabricação de esquadrias de metal');
  const [grossValue, setGrossValue] = useState(preselectedQuote?.totalPrice ?? 2500);
  const [issRatePct, setIssRatePct] = useState(2.5);
  const [previewInv, setPreviewInv] = useState<InvoiceRecord | null>(null);

  const handleSelectQuote = (id: string) => {
    setQuoteId(id);
    const q = quotes.find((item) => item.id === id);
    if (!q) return;
    setClientName(q.clientName);
    setServiceDescription(
      `Fabricação e instalação de ${q.title} (${q.dimensionsSummary}) conforme orçamento ${q.quoteNumber}.`,
    );
    setGrossValue(q.totalPrice);
  };

  const issValue = Number(((grossValue * issRatePct) / 100).toFixed(2));
  const netValue = Number((grossValue - issValue).toFixed(2));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !serviceDescription.trim()) return;
    const rpsNumber = `RPS-${String(invoices.length + 1).padStart(4, '0')}`;
    await onCreateInvoice({
      quoteId,
      rpsNumber,
      clientName: clientName.trim(),
      clientDocument: clientDocument.trim(),
      serviceDescription: serviceDescription.trim(),
      cnae,
      grossValue: Number(grossValue) || 0,
      issRatePct: Number(issRatePct) || 0,
      issValue,
      netValue,
      issueDate: new Date().toISOString().slice(0, 10),
      status: 'pronta_emissao',
    });
  };

  return (
    <div className="space-y-6">
      <div className="no-print bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Receipt className="w-4 h-4 text-amber-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Preparador de Nota Fiscal de Serviço (Espelho RPS / NFS-e)
            </h2>
            <p className="text-xs text-slate-500">
              Organize discriminação do serviço, CNAE e alíquota ISS para copiar direto no portal da sua Prefeitura/MEI.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={quoteId}
            onChange={(e) => handleSelectQuote(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white sm:col-span-2"
          >
            <option value="">Importar de um orçamento...</option>
            {quotes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.quoteNumber} · {q.clientName} · {formatBRL(q.totalPrice)}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Tomador (Nome / Razão Social) *"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="text"
            placeholder="CPF / CNPJ do Tomador"
            value={clientDocument}
            onChange={(e) => setClientDocument(e.target.value)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <select
            value={cnae}
            onChange={(e) => setCnae(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white sm:col-span-2"
          >
            <option value="2512-8/00 - Fabricação de esquadrias de metal">
              2512-8/00 — Fabricação de esquadrias de metal
            </option>
            <option value="4330-4/04 - Serviços de pintura e instalação de esquadrias">
              4330-4/04 — Instalação de portas, janelas e esquadrias
            </option>
            <option value="2542-0/00 - Serviços de serralheria e soldagem">
              2542-0/00 — Serviços de serralheria e soldagem
            </option>
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="Valor Bruto (R$)"
            value={grossValue}
            onChange={(e) => setGrossValue(Number(e.target.value) || 0)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            step="0.1"
            placeholder="Alíquota ISS (%)"
            value={issRatePct}
            onChange={(e) => setIssRatePct(Number(e.target.value) || 0)}
            className="text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
          <textarea
            rows={2}
            required
            placeholder="Discriminação dos Serviços *"
            value={serviceDescription}
            onChange={(e) => setServiceDescription(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 sm:col-span-3"
          />
          <div className="flex flex-col justify-between bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
            <div className="flex justify-between">
              <span>ISS ({issRatePct}%):</span>
              <span className="font-mono">{formatBRL(issValue)}</span>
            </div>
            <div className="flex justify-between font-semibold text-slate-900">
              <span>Valor Líquido:</span>
              <span className="font-mono">{formatBRL(netValue)}</span>
            </div>
            <button
              type="submit"
              className="mt-2 w-full py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold"
            >
              Salvar RPS / Nota
            </button>
          </div>
        </form>
      </div>

      <div className="no-print bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">Notas e Espelhos Salvos ({invoices.length})</h3>
        {invoices.length === 0 ? (
          <p className="text-xs text-slate-500">Nenhuma nota registrada ainda.</p>
        ) : (
          <div className="space-y-2">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="border border-slate-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-900">
                    <span className="font-mono text-amber-700 mr-2">{inv.rpsNumber}</span>
                    {inv.clientName} · {inv.cnae}
                  </div>
                  <div className="text-slate-500 font-mono">
                    Bruto: {formatBRL(inv.grossValue)} · ISS: {formatBRL(inv.issValue)} · Data: {inv.issueDate}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {inv.status === 'emitida' ? (
                    <span className="text-emerald-700 font-semibold">Emitida</span>
                  ) : (
                    <select
                      value={inv.status}
                      onChange={(e) =>
                        void onUpdateStatus(inv.id, e.target.value as InvoiceRecord['status'])
                      }
                      className="border border-slate-200 rounded px-2 py-1 bg-white"
                    >
                      <option value="rascunho">Rascunho</option>
                      <option value="pronta_emissao">Pronta p/ Emissão</option>
                      <option value="emitida">Emitida no Portal</option>
                    </select>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewInv(inv)}
                    className="px-2.5 py-1 rounded bg-slate-900 text-white hover:bg-slate-800 inline-flex items-center gap-1"
                  >
                    <FileText className="w-3 h-3" />
                    Espelho
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteInvoice(inv.id)}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewInv && (
        <div className="print-sheet bg-white border border-slate-300 rounded-xl p-6 space-y-4 text-xs">
          <div className="no-print flex justify-between items-center border-b border-slate-200 pb-3">
            <span className="font-semibold text-slate-800">Espelho para Emissão de NFS-e</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded bg-slate-900 text-white font-semibold"
              >
                Imprimir Espelho
              </button>
              <button
                type="button"
                onClick={() => setPreviewInv(null)}
                className="px-3 py-1.5 rounded border border-slate-300"
              >
                Fechar
              </button>
            </div>
          </div>
          <div className="flex justify-between border-b border-slate-200 pb-3">
            <div>
              <div className="text-base font-bold text-slate-900">{workshop.workshopName}</div>
              <div>CNPJ/CPF: {workshop.document || 'Preencher nas Configurações'}</div>
            </div>
            <div className="text-right font-mono">
              <div className="font-bold">{previewInv.rpsNumber}</div>
              <div>Data: {previewInv.issueDate}</div>
            </div>
          </div>
          <div>
            <strong>Tomador:</strong> {previewInv.clientName} ({previewInv.clientDocument || 'CPF/CNPJ não informado'})
          </div>
          <div>
            <strong>CNAE:</strong> {previewInv.cnae}
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded p-3">
            <strong>Discriminação dos Serviços:</strong>
            <p className="mt-1 text-slate-800">{previewInv.serviceDescription}</p>
          </div>
          <div className="grid grid-cols-3 gap-4 font-mono pt-2">
            <div>Bruto: <strong>{formatBRL(previewInv.grossValue)}</strong></div>
            <div>ISS ({previewInv.issRatePct}%): <strong>{formatBRL(previewInv.issValue)}</strong></div>
            <div>Líquido: <strong>{formatBRL(previewInv.netValue)}</strong></div>
          </div>
        </div>
      )}
    </div>
  );
};

export const FinanceView: React.FC<{
  transactions: TransactionRecord[];
  quotes: QuoteRecord[];
  onCreateTransaction: (
    data: Omit<TransactionRecord, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  onTogglePaid: (id: string, current: 'pago' | 'pendente') => Promise<void>;
  onDeleteTransaction: (id: string) => Promise<void>;
}> = ({ transactions, quotes, onCreateTransaction, onTogglePaid, onDeleteTransaction }) => {
  const [type, setType] = useState<'receita' | 'despesa'>('despesa');
  const [category, setCategory] = useState<TransactionRecord['category']>('material');
  const [description, setDescription] = useState('');
  const [quoteId, setQuoteId] = useState('');
  const [amount, setAmount] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const totalRevenue = transactions
    .filter((t) => t.type === 'receita')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'despesa')
    .reduce((acc, t) => acc + t.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || amount <= 0) return;
    const q = quotes.find((item) => item.id === quoteId);
    await onCreateTransaction({
      type,
      category,
      description: description.trim(),
      quoteId,
      quoteTitle: q ? `${q.quoteNumber} - ${q.title}` : 'Geral da Oficina',
      amount: Number(amount),
      date,
      status: 'pago',
    });
    setDescription('');
    setAmount(0);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Receitas das Obras</div>
          <div className="text-2xl font-bold font-mono text-emerald-700 mt-1">
            {formatBRL(totalRevenue)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Despesas (Aço, Vidro, Frete...)</div>
          <div className="text-2xl font-bold font-mono text-red-700 mt-1">
            {formatBRL(totalExpenses)}
          </div>
        </div>
        <div className="bg-slate-900 text-white rounded-xl p-4">
          <div className="text-xs text-slate-400">Lucro Líquido Real</div>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
            {formatBRL(netProfit)}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <TrendingUp className="w-4 h-4 text-amber-600" />
          <h2 className="text-base font-semibold text-slate-900">
            Lançar Receita ou Despesa de Obra
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'receita' | 'despesa')}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="receita">Receita (+)</option>
            <option value="despesa">Despesa (-)</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TransactionRecord['category'])}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="obra">Recebimento de Obra</option>
            <option value="material">Compra de Aço / Vidro</option>
            <option value="mao_de_obra">Ajudante / Diária</option>
            <option value="frete">Frete / Combustível</option>
            <option value="imposto">Imposto / DAS / ISS</option>
            <option value="outros">Outros</option>
          </select>
          <input
            type="text"
            required
            placeholder="Descrição do lançamento *"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 lg:col-span-2"
          />
          <select
            value={quoteId}
            onChange={(e) => setQuoteId(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white"
          >
            <option value="">Geral da Oficina</option>
            {quotes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.quoteNumber} · {q.clientName}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="R$"
              value={amount || ''}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              className="w-full text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
            />
            <button
              type="submit"
              className="px-3 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-xs font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-3">
          Histórico Financeiro ({transactions.length})
        </h3>
        {transactions.length === 0 ? (
          <p className="text-xs text-slate-500">Nenhum lançamento financeiro registrado ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-semibold">Data</th>
                  <th className="p-2.5 font-semibold">Descrição</th>
                  <th className="p-2.5 font-semibold">Obra / Vínculo</th>
                  <th className="p-2.5 font-semibold">Situação</th>
                  <th className="p-2.5 font-semibold text-right">Valor</th>
                  <th className="p-2.5 font-semibold text-right">Remover</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono text-slate-500">{t.date}</td>
                    <td className="p-2.5 font-semibold text-slate-900">{t.description}</td>
                    <td className="p-2.5 text-slate-600">{t.quoteTitle}</td>
                    <td className="p-2.5">
                      <button
                        type="button"
                        onClick={() => void onTogglePaid(t.id, t.status)}
                        className={`text-xs font-medium underline ${
                          t.status === 'pago' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {t.status === 'pago' ? 'Pago / Recebido' : 'Pendente'}
                      </button>
                    </td>
                    <td
                      className={`p-2.5 text-right font-mono font-bold ${
                        t.type === 'receita' ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {t.type === 'receita' ? '+' : '-'} {formatBRL(t.amount)}
                    </td>
                    <td className="p-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => void onDeleteTransaction(t.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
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

export const AdAndSettingsView: React.FC<{
  mode: 'anuncio' | 'configuracoes';
  workshop: WorkshopProfile;
  onSaveProfile: (updated: WorkshopProfile) => Promise<void>;
  onCreateLeadQuote: (leadName: string, leadPhone: string, leadService: string) => void;
}> = ({ mode, workshop, onSaveProfile, onCreateLeadQuote }) => {
  const [form, setForm] = useState<WorkshopProfile>(workshop);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedAd, setCopiedAd] = useState(false);

  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadService, setLeadService] = useState('Portão Basculante Automático');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveProfile(form);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleCopyAdText = () => {
    const text = [
      `*${form.workshopName}* — ${form.city}/${form.state}`,
      form.adHeadline,
      '',
      form.adDescription,
      '',
      '*Serviços:*',
      ...form.adServices.map((s) => `✓ ${s}`),
      '',
      `Solicite seu orçamento com projeto 3D pelo WhatsApp: ${form.phone}`,
    ].join('\n');
    void navigator.clipboard.writeText(text);
    setCopiedAd(true);
    window.setTimeout(() => setCopiedAd(false), 2500);
  };

  if (mode === 'anuncio') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-amber-600" />
                <h2 className="text-base font-semibold text-slate-900">
                  Página & Anúncio de Divulgação da Serralheria
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCopyAdText}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1.5"
              >
                {copiedAd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedAd ? 'Texto Copiado!' : 'Copiar Anúncio p/ WhatsApp / Redes'}
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Título de Destaque do Anúncio
                </label>
                <input
                  type="text"
                  value={form.adHeadline}
                  onChange={(e) => setForm((p) => ({ ...p, adHeadline: e.target.value }))}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Descrição dos Diferenciais da Oficina
                </label>
                <textarea
                  rows={3}
                  value={form.adDescription}
                  onChange={(e) => setForm((p) => ({ ...p, adDescription: e.target.value }))}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Serviços Anunciados (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={form.adServices.join(', ')}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      adServices: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .slice(0, 12),
                    }))
                  }
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white"
              >
                {savedNotice ? 'Anúncio Salvo!' : 'Salvar Texto do Anúncio'}
              </button>
            </form>
          </div>

          {/* Public Preview Card + Lead Capture Simulator */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900 text-white rounded-xl p-6 space-y-4">
              <div className="text-xs text-amber-400 font-medium">
                Prévia do Cartão Público · {form.city}/{form.state}
              </div>
              <h3 className="text-xl font-bold">{form.workshopName}</h3>
              <p className="text-sm font-medium text-slate-200">{form.adHeadline}</p>
              <p className="text-xs text-slate-300 leading-relaxed">{form.adDescription}</p>
              <ul className="space-y-1 text-xs text-slate-200 pt-2 border-t border-slate-800">
                {form.adServices.map((s, idx) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
              <div className="pt-2 text-xs font-mono text-amber-300">WhatsApp: {form.phone}</div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Captação Rápida (Novo Pedido de Cliente)
              </h4>
              <p className="text-xs text-slate-500">
                Registre rapidamente um cliente interessado que veio pelo seu anúncio e abra direto na calculadora.
              </p>
              <input
                type="text"
                placeholder="Nome do cliente interessado"
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
              />
              <input
                type="text"
                placeholder="WhatsApp do cliente"
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                className="w-full text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
              />
              <input
                type="text"
                placeholder="O que ele pediu?"
                value={leadService}
                onChange={(e) => setLeadService(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
              />
              <button
                type="button"
                onClick={() => {
                  if (!leadName.trim()) return;
                  onCreateLeadQuote(leadName.trim(), leadPhone.trim(), leadService.trim());
                }}
                className="w-full py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white"
              >
                Iniciar Orçamento para Este Pedido
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-3xl space-y-5">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Settings className="w-4 h-4 text-amber-600" />
        <h2 className="text-base font-semibold text-slate-900">
          Dados da Serralheria & Padrões de Cálculo
        </h2>
      </div>
      <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Nome da Serralheria / Empresa
          </label>
          <input
            type="text"
            required
            value={form.workshopName}
            onChange={(e) => setForm((p) => ({ ...p, workshopName: e.target.value }))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Responsável</label>
          <input
            type="text"
            value={form.ownerName}
            onChange={(e) => setForm((p) => ({ ...p, ownerName: e.target.value }))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Telefone / WhatsApp</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            className="w-full text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">CNPJ ou CPF</label>
          <input
            type="text"
            value={form.document}
            onChange={(e) => setForm((p) => ({ ...p, document: e.target.value }))}
            className="w-full text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Cidade</label>
          <input
            type="text"
            value={form.city}
            onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">UF</label>
          <input
            type="text"
            maxLength={4}
            value={form.state}
            onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Margem de Lucro Padrão (%)
          </label>
          <input
            type="number"
            value={form.defaultMarginPct}
            onChange={(e) => setForm((p) => ({ ...p, defaultMarginPct: Number(e.target.value) || 0 }))}
            className="w-full text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Diária Padrão de Mão de Obra (R$)
          </label>
          <input
            type="number"
            value={form.defaultLaborRatePerDay}
            onChange={(e) =>
              setForm((p) => ({ ...p, defaultLaborRatePerDay: Number(e.target.value) || 0 }))
            }
            className="w-full text-sm font-mono border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Condição de Pagamento Padrão
          </label>
          <input
            type="text"
            value={form.paymentTerms}
            onChange={(e) => setForm((p) => ({ ...p, paymentTerms: e.target.value }))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Texto de Garantia</label>
          <input
            type="text"
            value={form.warrantyText}
            onChange={(e) => setForm((p) => ({ ...p, warrantyText: e.target.value }))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 text-white"
          >
            Salvar Configurações
          </button>
          {savedNotice && <span className="text-xs font-medium text-emerald-700">Configurações salvas!</span>}
        </div>
      </form>
    </div>
  );
};
