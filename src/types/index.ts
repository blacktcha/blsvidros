export type AppSection =
  | 'inicio'
  | 'calculadora'
  | 'tipologias'
  | 'projeto_3d'
  | 'plano_corte'
  | 'tempera'
  | 'orcamentos'
  | 'contratos'
  | 'nota_fiscal'
  | 'financeiro'
  | 'clientes'
  | 'materiais'
  | 'fornecedores'
  | 'estoque'
  | 'agenda'
  | 'anuncio'
  | 'configuracoes';

export type QuoteStatus = 'rascunho' | 'enviado' | 'aprovado' | 'recusado' | 'concluido';

export type TypologyId =
  | 'portao_deslizante'
  | 'portao_basculante'
  | 'portao_social'
  | 'grade_protecao'
  | 'guarda_corpo_vidro'
  | 'corrimao_aco'
  | 'cobertura_metalica'
  | 'janela_vidro_esquadria'
  | 'box_temperado'
  | 'porta_pivotante_vidro'
  | 'personalizado';

export type MaterialCategory =
  | 'metalon'
  | 'chapa'
  | 'perfil'
  | 'vidro'
  | 'ferragem'
  | 'consumivel'
  | 'cobertura';

export type MaterialUnit =
  | 'barra_6m'
  | 'chapa'
  | 'metro'
  | 'm2'
  | 'unidade'
  | 'kg'
  | 'litro';

export type SupplierCategory =
  | 'aco'
  | 'aluminio'
  | 'vidro_tempera'
  | 'ferragens'
  | 'tintas_consumiveis'
  | 'geral';

export type FinishColorId =
  | 'preto_fosco'
  | 'grafite'
  | 'branco'
  | 'bronze'
  | 'aco_galvanizado'
  | 'corten';

export type GlassTypeId =
  | 'sem_vidro'
  | 'incolor_8mm'
  | 'fume_8mm'
  | 'verde_8mm'
  | 'incolor_10mm'
  | 'fume_10mm';

export interface WorkshopProfile {
  ownerId: string;
  workshopName: string;
  ownerName: string;
  phone: string;
  document: string;
  city: string;
  state: string;
  defaultMarginPct: number;
  defaultWastePct: number;
  defaultLaborRatePerDay: number;
  warrantyText: string;
  paymentTerms: string;
  adHeadline: string;
  adDescription: string;
  adServices: string[];
  updatedAt?: unknown;
}

export interface ClientRecord {
  id: string;
  ownerId: string;
  name: string;
  phone: string;
  document: string;
  email: string;
  address: string;
  city: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SupplierRecord {
  id: string;
  ownerId: string;
  name: string;
  category: SupplierCategory;
  contactName: string;
  phone: string;
  city: string;
  deliveryDays: number;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MaterialRecord {
  id: string;
  ownerId: string;
  name: string;
  category: MaterialCategory;
  unit: MaterialUnit;
  standardLengthM: number;
  unitPrice: number;
  stockQty: number;
  minStockQty: number;
  supplierName: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuoteLineItem {
  name: string;
  unit: string;
  qty: number;
  unitPrice: number;
  total: number;
  category?: string;
}

export interface QuoteRecord {
  id: string;
  ownerId: string;
  quoteNumber: string;
  title: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  status: QuoteStatus;
  typology: TypologyId;
  widthM: number;
  heightM: number;
  dimensionsSummary: string;
  materialCost: number;
  consumablesCost: number;
  laborCost: number;
  freightCost: number;
  profitPct: number;
  discountAmount: number;
  totalPrice: number;
  deliveryDays: number;
  paymentTerms: string;
  notes: string;
  include3dInQuote: boolean;
  finishColor: FinishColorId;
  glassType: GlassTypeId;
  itemsCount: number;
  items: QuoteLineItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TransactionRecord {
  id: string;
  ownerId: string;
  type: 'receita' | 'despesa';
  category: 'obra' | 'material' | 'mao_de_obra' | 'frete' | 'imposto' | 'outros';
  description: string;
  quoteId: string;
  quoteTitle: string;
  amount: number;
  date: string;
  status: 'pago' | 'pendente';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContractRecord {
  id: string;
  ownerId: string;
  quoteId: string;
  contractNumber: string;
  clientName: string;
  clientDocument: string;
  clientAddress: string;
  serviceTitle: string;
  totalValue: number;
  paymentTerms: string;
  deliveryDays: number;
  warrantyMonths: number;
  clausesText: string;
  status: 'rascunho' | 'emitido' | 'assinado';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InvoiceRecord {
  id: string;
  ownerId: string;
  quoteId: string;
  rpsNumber: string;
  clientName: string;
  clientDocument: string;
  serviceDescription: string;
  cnae: string;
  grossValue: number;
  issRatePct: number;
  issValue: number;
  netValue: number;
  issueDate: string;
  status: 'rascunho' | 'pronta_emissao' | 'emitida';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CutPiece {
  id: string;
  profileName: string;
  role: string;
  lengthMm: number;
  qty: number;
  angleLeft: 45 | 90;
  angleRight: 45 | 90;
}

export interface BarAllocation {
  barIndex: number;
  profileName: string;
  barLengthMm: number;
  cuts: { role: string; lengthMm: number; angleLeft: 45 | 90; angleRight: 45 | 90 }[];
  usedMm: number;
  wasteMm: number;
  utilizationPct: number;
}

export interface TemperaGlassSheet {
  id: string;
  label: string;
  openingWidthMm: number;
  openingHeightMm: number;
  cutWidthMm: number;
  cutHeightMm: number;
  thicknessMm: 8 | 10;
  glassType: GlassTypeId;
  qty: number;
  areaM2: number;
  weightKg: number;
  hardwareNotes: string;
  edgeFinish: string;
}

export interface CalculatorConfig {
  typology: TypologyId;
  title: string;
  widthM: number;
  heightM: number;
  depthOrProjectionM: number;
  barSpacingCm: number;
  horizontalRails: number;
  infillMode: 'tubo_grade' | 'chapa_lisa' | 'lambril' | 'vidro_temperado' | 'telha_galvalume';
  includeAutomation: boolean;
  includeLockAndHardware: boolean;
  finishColor: FinishColorId;
  glassType: GlassTypeId;
  wastePct: number;
  consumablesPct: number;
  laborMode: 'dias' | 'percentual' | 'fixo';
  laborDays: number;
  laborRatePerDay: number;
  laborPercent: number;
  laborFixed: number;
  freightCost: number;
  profitPct: number;
  discountAmount: number;
  deliveryDays: number;
  include3dInQuote: boolean;
}
