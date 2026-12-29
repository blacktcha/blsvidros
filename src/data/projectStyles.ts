import type { GlassTypeId, TypologyId } from '../types';

export type ProjectCategoryId =
  | 'janela'
  | 'porta'
  | 'fixo'
  | 'box'
  | 'fechamento_pia'
  | 'espelho'
  | 'bascula_maxiar'
  | 'guarda_corpo'
  | 'reposicao'
  | 'sacadas'
  | 'articulados'
  | 'muro'
  | 'vitrine'
  | 'portoes_coberturas';

export interface ProjectCategoryMeta {
  id: ProjectCategoryId;
  label: string;
}

export const PROJECT_CATEGORIES: ProjectCategoryMeta[] = [
  { id: 'janela', label: 'Janela' },
  { id: 'porta', label: 'Porta' },
  { id: 'fixo', label: 'Fixo' },
  { id: 'box', label: 'Box' },
  { id: 'fechamento_pia', label: 'Fechamento de Pia' },
  { id: 'espelho', label: 'Espelho' },
  { id: 'bascula_maxiar', label: 'Bascula/Maxi-ar/Pivotante' },
  { id: 'guarda_corpo', label: 'Guarda-Corpo' },
  { id: 'reposicao', label: 'Reposição' },
  { id: 'sacadas', label: 'Sacadas' },
  { id: 'articulados', label: 'Articulados' },
  { id: 'muro', label: 'Muro' },
  { id: 'vitrine', label: 'Vitrine' },
  { id: 'portoes_coberturas', label: 'Portões & Coberturas' },
];

export interface ProjectStyleTemplate {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  category: ProjectCategoryId;
  typology: TypologyId;
  defaultWidthMm: number;
  defaultHeightMm: number;
  pricePerM2: number;
  defaultGlassType: GlassTypeId;
  kind: 'vidro' | 'serralheria' | 'misto';
}

export interface EditableGlassPrice {
  id: GlassTypeId;
  name: string;
  thicknessMm: 8 | 10;
  pricePerM2: number;
  hex: string;
  opacity: number;
}

export interface QuoteBuilderLine {
  uid: string;
  styleId: string;
  code: string;
  name: string;
  subtitle: string;
  typology: TypologyId;
  widthMm: number;
  heightMm: number;
  qty: number;
  glassType: GlassTypeId;
  pricePerM2: number;
  manualTotalOverride: number | null;
}

export const INITIAL_GLASS_PRICES: EditableGlassPrice[] = [
  { id: 'incolor_8mm', name: 'Temperado Incolor 8mm', thicknessMm: 8, pricePerM2: 245, hex: '#bae6fd', opacity: 0.36 },
  { id: 'fume_8mm', name: 'Temperado Fumê 8mm', thicknessMm: 8, pricePerM2: 285, hex: '#334155', opacity: 0.56 },
  { id: 'verde_8mm', name: 'Temperado Verde 8mm', thicknessMm: 8, pricePerM2: 275, hex: '#34d399', opacity: 0.42 },
  { id: 'incolor_10mm', name: 'Temperado Incolor 10mm', thicknessMm: 10, pricePerM2: 320, hex: '#bae6fd', opacity: 0.42 },
  { id: 'fume_10mm', name: 'Temperado Fumê 10mm', thicknessMm: 10, pricePerM2: 365, hex: '#1e293b', opacity: 0.62 },
  { id: 'sem_vidro', name: 'Sem Vidro (Somente Aço/Alumínio)', thicknessMm: 8, pricePerM2: 0, hex: '#cbd5e1', opacity: 0 },
];

export const INITIAL_PROJECT_STYLES: ProjectStyleTemplate[] = [
  // === JANELAS ===
  {
    id: 'j2f-8mm',
    code: 'J2F - 8mm',
    name: 'Janela 2 folhas (1 fixa + 1 móvel)',
    subtitle: 'Vidro temperado 8mm · Kit alumínio padrão',
    category: 'janela',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1200,
    defaultHeightMm: 1000,
    pricePerM2: 510,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'j2f-2m-8mm',
    code: 'J2F_2M - 8mm',
    name: 'Janela 2 folhas móveis (trilho duplo)',
    subtitle: 'Vidro temperado 8mm · Abertura alternada dos dois lados',
    category: 'janela',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1200,
    defaultHeightMm: 1200,
    pricePerM2: 545,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'j2bf-8mm',
    code: 'J2BF - 8mm',
    name: 'Janela 2 folhas · bandeira fixa',
    subtitle: 'Vidro temperado 8mm · Bandeira superior fixa',
    category: 'janela',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1300,
    defaultHeightMm: 1200,
    pricePerM2: 583,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'j3f-8mm',
    code: 'J3F - 8mm',
    name: 'Janela 3 folhas (1 fixa + 2 móveis)',
    subtitle: 'Vidro temperado 8mm · Trilho de 2/3 vias',
    category: 'janela',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1500,
    defaultHeightMm: 1200,
    pricePerM2: 530,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'j4f-8mm',
    code: 'J4F - 8mm',
    name: 'Janela 4 folhas · 2 fixas + 2 móveis',
    subtitle: 'Vidro temperado 8mm · Trilho duplo abertura central',
    category: 'janela',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1800,
    defaultHeightMm: 1200,
    pricePerM2: 540,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'j4bf-8mm',
    code: 'J4BF - 8mm',
    name: 'Janela 4 folhas · bandeira fixa',
    subtitle: 'Vidro temperado 8mm · Vão alto com bandeira superior',
    category: 'janela',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 2000,
    defaultHeightMm: 1500,
    pricePerM2: 595,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'j-versatik-8mm',
    code: 'J_VERSATIK',
    name: 'Janela Versatik 3 folhas (abertura 2/3)',
    subtitle: 'Sistema telescópico · 2 folhas recolhem sobre 1 fixa',
    category: 'janela',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1600,
    defaultHeightMm: 1200,
    pricePerM2: 615,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'j-suprema-2f',
    code: 'JSUP_2F',
    name: 'Janela Linha Suprema 2 folhas alumínio',
    subtitle: 'Esquadria alumínio Linha Suprema + vidro temperado',
    category: 'janela',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1500,
    defaultHeightMm: 1200,
    pricePerM2: 690,
    defaultGlassType: 'incolor_8mm',
    kind: 'misto',
  },

  // === PORTAS ===
  {
    id: 'pg-1520-cp',
    code: 'PG_1520_CP',
    name: 'Porta de giro 1 folha · Vidro temperado',
    subtitle: 'Ferragem 1101/1103 + fechadura 1520',
    category: 'porta',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 900,
    defaultHeightMm: 2100,
    pricePerM2: 553,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'pg-2f-10mm',
    code: 'PG2F - 10mm',
    name: 'Porta de giro dupla (2 folhas)',
    subtitle: '2 folhas de abrir + fechadura central + trinco piso',
    category: 'porta',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 1600,
    defaultHeightMm: 2100,
    pricePerM2: 585,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'pg-bf-10mm',
    code: 'PGBF - 10mm',
    name: 'Porta de giro + bandeira fixa superior',
    subtitle: 'Porta 1 folha + vidro fixo superior p/ pé-direito alto',
    category: 'porta',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 900,
    defaultHeightMm: 2600,
    pricePerM2: 575,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'pp-1101',
    code: 'PP_1101',
    name: 'Porta pivotante c/ puxador inox',
    subtitle: 'Vidro temperado 10mm · Dobradiça pivotante + mola piso',
    category: 'porta',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 1100,
    defaultHeightMm: 2200,
    pricePerM2: 620,
    defaultGlassType: 'fume_10mm',
    kind: 'vidro',
  },
  {
    id: 'pc1f-10mm',
    code: 'PC1F - 10mm',
    name: 'Porta de correr 1 folha (por fora do vão)',
    subtitle: 'Kit trilho aparente/embutido + fechadura bico papagaio',
    category: 'porta',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 1000,
    defaultHeightMm: 2100,
    pricePerM2: 560,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'pc2f-10mm',
    code: 'PC2F - 10mm',
    name: 'Porta de correr 2 folhas (1 fixa + 1 móvel)',
    subtitle: 'Vidro temperado 10mm · Trilho alumínio + fechadura 1510',
    category: 'porta',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 1800,
    defaultHeightMm: 2100,
    pricePerM2: 530,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'pc3f-versatik',
    code: 'PC3F_VERSATIK',
    name: 'Porta Versatik 3 folhas (2 móveis + 1 fixa)',
    subtitle: 'Abertura 2/3 do vão · Sistema sincronizado duplo',
    category: 'porta',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 2400,
    defaultHeightMm: 2100,
    pricePerM2: 640,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'pc4f-10mm',
    code: 'PC4F - 10mm',
    name: 'Porta de correr 4 folhas (2 fixas + 2 móveis)',
    subtitle: 'Abertura central para grandes vãos e áreas gourmet',
    category: 'porta',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 3200,
    defaultHeightMm: 2100,
    pricePerM2: 545,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'pc-stanley-4f',
    code: 'PC_STANLEY',
    name: 'Porta Stanley / Multitrilho (4 folhas móveis)',
    subtitle: 'Todas as folhas deslizam em trilho múltiplo',
    category: 'porta',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 3600,
    defaultHeightMm: 2200,
    pricePerM2: 680,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },

  // === FIXOS ===
  {
    id: 'fx-8mm',
    code: 'FX1 - 8mm',
    name: 'Painel Fixo Simples (1 módulo)',
    subtitle: 'Vidro temperado 8mm · Perfil U alumínio perimetral',
    category: 'fixo',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1200,
    defaultHeightMm: 2100,
    pricePerM2: 390,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'fx1-10mm',
    code: 'FX1 - 10mm',
    name: 'Painel Fixo Reforçado 10mm (1 módulo)',
    subtitle: 'Vidro temperado 10mm · Alta rigidez para grandes vãos',
    category: 'fixo',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1400,
    defaultHeightMm: 2400,
    pricePerM2: 445,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'fx2-10mm',
    code: 'FX2 - 10mm',
    name: 'Painel Fixo 2 módulos (divisória)',
    subtitle: '2 peças em perfil H ou junta seca com silicone neutro',
    category: 'fixo',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 2200,
    defaultHeightMm: 2400,
    pricePerM2: 435,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'fx3-10mm',
    code: 'FX3 - 10mm',
    name: 'Divisória Fixa 3 módulos',
    subtitle: '3 módulos contínuos · Perfil U alumínio + vedação',
    category: 'fixo',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 3200,
    defaultHeightMm: 2500,
    pricePerM2: 430,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'fx-bandeira',
    code: 'FX_BANDEIRA',
    name: 'Painel Fixo + Bandeira Superior',
    subtitle: 'Divisória piso-teto com travessa horizontal de travamento',
    category: 'fixo',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1200,
    defaultHeightMm: 2800,
    pricePerM2: 465,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'fx-botoes',
    code: 'FX_BOTOES',
    name: 'Painel Fixo c/ Prolongadores Inox',
    subtitle: 'Fixação pontual com botões/prolongadores sem perfil U',
    category: 'fixo',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1200,
    defaultHeightMm: 2000,
    pricePerM2: 490,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'bf1',
    code: 'BF1',
    name: 'Box frontal · Vidro temperado',
    subtitle: '1 folha fixa + 1 porta correr · Kit alumínio',
    category: 'box',
    typology: 'box_temperado',
    defaultWidthMm: 1200,
    defaultHeightMm: 1900,
    pricePerM2: 394,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'bc1',
    code: 'BC1',
    name: 'Box de canto (L) · Vidro temperado',
    subtitle: '2 fixos + 2 portas correr · Kit canto',
    category: 'box',
    typology: 'box_temperado',
    defaultWidthMm: 1800,
    defaultHeightMm: 1900,
    pricePerM2: 445,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'fp-2f',
    code: 'FP_2F',
    name: 'Fechamento de Pia 2 folhas',
    subtitle: 'Vidro temperado 8mm + trilho inferior/superior',
    category: 'fechamento_pia',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1400,
    defaultHeightMm: 850,
    pricePerM2: 430,
    defaultGlassType: 'fume_8mm',
    kind: 'vidro',
  },
  {
    id: 'esp-lap',
    code: 'ESP_LAP',
    name: 'Espelho Lapidado sob medida',
    subtitle: 'Espelho 4mm/5mm com acabamento lapidado',
    category: 'espelho',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 1000,
    defaultHeightMm: 1400,
    pricePerM2: 360,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'basc-8mm',
    code: 'BASC_8MM',
    name: 'Basculante / Maxi-ar · Vidro temperado',
    subtitle: 'Abertura basculante com corrente ou haste',
    category: 'bascula_maxiar',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 800,
    defaultHeightMm: 600,
    pricePerM2: 610,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'gc-vidro',
    code: 'GC_VIDRO',
    name: 'Guarda-corpo aço + vidro 10mm',
    subtitle: 'Montantes metálicos + corrimão + vidro',
    category: 'guarda_corpo',
    typology: 'guarda_corpo_vidro',
    defaultWidthMm: 3600,
    defaultHeightMm: 1050,
    pricePerM2: 680,
    defaultGlassType: 'incolor_10mm',
    kind: 'misto',
  },
  {
    id: 'rep-8mm',
    code: 'REP_8MM',
    name: 'Reposição de peça temperada',
    subtitle: 'Substituição de vidro quebrado sob medida',
    category: 'reposicao',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 900,
    defaultHeightMm: 1100,
    pricePerM2: 380,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'sac-cortina',
    code: 'SAC_8MM',
    name: 'Envidraçamento de Sacada',
    subtitle: 'Sistema retrátil / folhas deslizantes 8mm',
    category: 'sacadas',
    typology: 'janela_vidro_esquadria',
    defaultWidthMm: 3500,
    defaultHeightMm: 1400,
    pricePerM2: 690,
    defaultGlassType: 'incolor_8mm',
    kind: 'vidro',
  },
  {
    id: 'art-camarao',
    code: 'ART_4F',
    name: 'Porta Articulada / Camarão',
    subtitle: 'Folhas articuladas com trilho superior',
    category: 'articulados',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 1800,
    defaultHeightMm: 2100,
    pricePerM2: 720,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'mv-10mm',
    code: 'MURO_V10',
    name: 'Muro de Vidro + Colunas Metálicas',
    subtitle: 'Vidro temperado 10mm + fixação em alvenaria',
    category: 'muro',
    typology: 'guarda_corpo_vidro',
    defaultWidthMm: 4000,
    defaultHeightMm: 1200,
    pricePerM2: 610,
    defaultGlassType: 'fume_10mm',
    kind: 'misto',
  },
  {
    id: 'vit-10mm',
    code: 'VIT_10MM',
    name: 'Vitrine Comercial Vidro 10mm',
    subtitle: 'Painéis fixos + porta de giro comercial',
    category: 'vitrine',
    typology: 'porta_pivotante_vidro',
    defaultWidthMm: 3000,
    defaultHeightMm: 2400,
    pricePerM2: 590,
    defaultGlassType: 'incolor_10mm',
    kind: 'vidro',
  },
  {
    id: 'pt-desl',
    code: 'PT_DESL',
    name: 'Portão deslizante metalon',
    subtitle: 'Quadro reforçado + trilho + roldanas',
    category: 'portoes_coberturas',
    typology: 'portao_deslizante',
    defaultWidthMm: 3200,
    defaultHeightMm: 2200,
    pricePerM2: 490,
    defaultGlassType: 'sem_vidro',
    kind: 'serralheria',
  },
  {
    id: 'pt-basc',
    code: 'PT_BASC',
    name: 'Portão basculante lambril',
    subtitle: 'Chapa lambril + caixas contrapeso',
    category: 'portoes_coberturas',
    typology: 'portao_basculante',
    defaultWidthMm: 3000,
    defaultHeightMm: 2300,
    pricePerM2: 560,
    defaultGlassType: 'sem_vidro',
    kind: 'serralheria',
  },
  {
    id: 'pt-soc',
    code: 'PT_SOC',
    name: 'Portão social de giro',
    subtitle: 'Batente + fechadura tetra + dobradiças',
    category: 'portoes_coberturas',
    typology: 'portao_social',
    defaultWidthMm: 1000,
    defaultHeightMm: 2100,
    pricePerM2: 520,
    defaultGlassType: 'sem_vidro',
    kind: 'serralheria',
  },
  {
    id: 'gr-prot',
    code: 'GR_PROT',
    name: 'Grade de proteção / gradil',
    subtitle: 'Metalon 20x20/30x20 sob medida',
    category: 'portoes_coberturas',
    typology: 'grade_protecao',
    defaultWidthMm: 2400,
    defaultHeightMm: 1200,
    pricePerM2: 360,
    defaultGlassType: 'sem_vidro',
    kind: 'serralheria',
  },
  {
    id: 'cob-galv',
    code: 'COB_GALV',
    name: 'Cobertura metálica galvalume',
    subtitle: 'Perfil U enrijecido + telha trapézio',
    category: 'portoes_coberturas',
    typology: 'cobertura_metalica',
    defaultWidthMm: 5000,
    defaultHeightMm: 3500,
    pricePerM2: 340,
    defaultGlassType: 'sem_vidro',
    kind: 'serralheria',
  },
];

export function computeQuoteLineTotal(
  line: QuoteBuilderLine,
  glassPrices: EditableGlassPrice[],
  baseGlassPrices: EditableGlassPrice[] = INITIAL_GLASS_PRICES,
): { areaM2: number; effectivePriceM2: number; total: number } {
  const areaM2 = Number(((line.widthMm / 1000) * (line.heightMm / 1000) * line.qty).toFixed(2));
  const currentGlass = glassPrices.find((g) => g.id === line.glassType);
  const baseGlass = baseGlassPrices.find((g) => g.id === line.glassType);
  const glassDelta =
    currentGlass && baseGlass && line.glassType !== 'sem_vidro'
      ? currentGlass.pricePerM2 - baseGlass.pricePerM2
      : 0;
  const effectivePriceM2 = Math.max(0, Math.round(line.pricePerM2 + glassDelta));
  const computed = Math.round(areaM2 * effectivePriceM2);
  const total = line.manualTotalOverride !== null ? line.manualTotalOverride : computed;
  return { areaM2, effectivePriceM2, total };
}

export function mergeProjectStyles(stored: ProjectStyleTemplate[]): ProjectStyleTemplate[] {
  const byId = new Map<string, ProjectStyleTemplate>();
  stored.forEach((item) => {
    if (item?.id && item?.category) {
      byId.set(item.id, item);
    }
  });
  const merged = [...byId.values()];
  for (const preset of INITIAL_PROJECT_STYLES) {
    if (!byId.has(preset.id)) {
      merged.push(preset);
    }
  }
  return merged;
}
