import { GLASS_OPTIONS } from '../data/catalogPresets';
import type {
  BarAllocation,
  CalculatorConfig,
  CutPiece,
  MaterialRecord,
  QuoteLineItem,
  TemperaGlassSheet,
} from '../types';

export interface CalculationResult {
  items: QuoteLineItem[];
  cutPieces: CutPiece[];
  barAllocations: BarAllocation[];
  temperaSheets: TemperaGlassSheet[];
  totalBars6m: number;
  totalLinearMeters: number;
  estimatedSteelWeightKg: number;
  materialCost: number;
  consumablesCost: number;
  laborCost: number;
  freightCost: number;
  directCost: number;
  profitAmount: number;
  grossBeforeDiscount: number;
  totalPrice: number;
  netMarginPct: number;
  dimensionsSummary: string;
}

function findUnitPrice(
  materials: MaterialRecord[],
  keyword: string,
  fallbackPrice: number,
): { name: string; price: number } {
  const lower = keyword.toLowerCase();
  const match = materials.find((m) => m.name.toLowerCase().includes(lower));
  if (match) {
    return { name: match.name, price: match.unitPrice };
  }
  return { name: keyword, price: fallbackPrice };
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(value) ? value : 0);
}

export function optimizeCuttingPlan(
  pieces: CutPiece[],
  barLengthMm = 6000,
  kerfMm = 3,
): BarAllocation[] {
  const grouped = new Map<string, { role: string; lengthMm: number; angleLeft: 45 | 90; angleRight: 45 | 90 }[]>();

  for (const piece of pieces) {
    const safeLen = Math.min(Math.max(Math.round(piece.lengthMm), 50), barLengthMm);
    const list = grouped.get(piece.profileName) ?? [];
    for (let i = 0; i < piece.qty; i++) {
      list.push({
        role: piece.role,
        lengthMm: safeLen,
        angleLeft: piece.angleLeft,
        angleRight: piece.angleRight,
      });
    }
    grouped.set(piece.profileName, list);
  }

  const allocations: BarAllocation[] = [];
  let globalBarIndex = 1;

  for (const [profileName, cuts] of grouped.entries()) {
    const sorted = [...cuts].sort((a, b) => b.lengthMm - a.lengthMm);
    const bins: {
      cuts: typeof cuts;
      usedMm: number;
    }[] = [];

    for (const cut of sorted) {
      let placed = false;
      for (const bin of bins) {
        const extraKerf = bin.cuts.length > 0 ? kerfMm : 0;
        if (bin.usedMm + extraKerf + cut.lengthMm <= barLengthMm) {
          bin.cuts.push(cut);
          bin.usedMm += extraKerf + cut.lengthMm;
          placed = true;
          break;
        }
      }
      if (!placed) {
        bins.push({ cuts: [cut], usedMm: cut.lengthMm });
      }
    }

    for (const bin of bins) {
      const wasteMm = Math.max(0, barLengthMm - bin.usedMm);
      allocations.push({
        barIndex: globalBarIndex++,
        profileName,
        barLengthMm,
        cuts: bin.cuts,
        usedMm: bin.usedMm,
        wasteMm,
        utilizationPct: Math.round((bin.usedMm / barLengthMm) * 100),
      });
    }
  }

  return allocations;
}

export function calculateProjectQuote(
  config: CalculatorConfig,
  materials: MaterialRecord[],
): CalculationResult {
  const wMm = Math.max(300, Math.round(config.widthM * 1000));
  const hMm = Math.max(300, Math.round(config.heightM * 1000));
  const dMm = Math.max(200, Math.round(config.depthOrProjectionM * 1000));
  const areaM2 = Number((config.widthM * config.heightM).toFixed(2));
  const roofAreaM2 = Number((config.widthM * config.depthOrProjectionM).toFixed(2));

  const frameMat = findUnitPrice(materials, 'Metalon 50x30', 138);
  const postMat = findUnitPrice(materials, 'Metalon 40x40', 145);
  const secondaryMat = findUnitPrice(materials, 'Metalon 30x20', 74);
  const infillMat = findUnitPrice(materials, 'Metalon 20x20', 56);
  const purlinMat = findUnitPrice(materials, 'Perfil U Enrijecido', 195);
  const lambrilMat = findUnitPrice(materials, 'Chapa Lambril', 235);
  const flatSheetMat = findUnitPrice(materials, 'Chapa Galvanizada Lisa', 215);
  const roofSheetMat = findUnitPrice(materials, 'Telha Galvalume', 64);
  const motorMat = findUnitPrice(materials, 'Kit Motor', 690);
  const hardwareMat = findUnitPrice(materials, 'Kit Ferragem', 210);

  const glassOpt = GLASS_OPTIONS.find((g) => g.id === config.glassType) ?? GLASS_OPTIONS[0];
  const cutPieces: CutPiece[] = [];
  const temperaSheets: TemperaGlassSheet[] = [];
  const items: QuoteLineItem[] = [];

  const isMitre =
    config.typology === 'portao_deslizante' ||
    config.typology === 'portao_basculante' ||
    config.typology === 'portao_social' ||
    config.typology === 'grade_protecao' ||
    config.typology === 'janela_vidro_esquadria';

  const frameAngle: 45 | 90 = isMitre ? 45 : 90;

  // 1. Structural frame & cut pieces by typology
  if (
    config.typology === 'portao_deslizante' ||
    config.typology === 'portao_basculante' ||
    config.typology === 'portao_social' ||
    config.typology === 'grade_protecao' ||
    config.typology === 'personalizado'
  ) {
    cutPieces.push(
      {
        id: 'quadro-h',
        profileName: frameMat.name,
        role: 'Quadro Superior e Inferior',
        lengthMm: wMm,
        qty: 2,
        angleLeft: frameAngle,
        angleRight: frameAngle,
      },
      {
        id: 'quadro-v',
        profileName: frameMat.name,
        role: 'Laterais do Quadro',
        lengthMm: hMm,
        qty: 2,
        angleLeft: frameAngle,
        angleRight: frameAngle,
      },
    );

    if (config.typology === 'portao_basculante') {
      cutPieces.push({
        id: 'colunas-contrapeso',
        profileName: postMat.name,
        role: 'Colunas Caixa de Contrapeso',
        lengthMm: hMm + 250,
        qty: 2,
        angleLeft: 90,
        angleRight: 90,
      });
    } else if (config.typology === 'portao_deslizante') {
      cutPieces.push({
        id: 'trilho-inferior',
        profileName: 'Cantoneira / Trilho Guia 6m',
        role: 'Trilho de Correr (2x largura)',
        lengthMm: Math.min(6000, wMm * 2),
        qty: wMm * 2 > 6000 ? 2 : 1,
        angleLeft: 90,
        angleRight: 90,
      });
    }

    if (config.horizontalRails > 0) {
      cutPieces.push({
        id: 'travessas-h',
        profileName: secondaryMat.name,
        role: 'Travessas Horizontais',
        lengthMm: Math.max(200, wMm - 60),
        qty: config.horizontalRails,
        angleLeft: 90,
        angleRight: 90,
      });
    }

    if (config.infillMode === 'tubo_grade') {
      const spacingMm = Math.max(60, config.barSpacingCm * 10);
      const count = Math.max(2, Math.floor((wMm - 80) / spacingMm));
      cutPieces.push({
        id: 'barras-verticais',
        profileName: infillMat.name,
        role: `Barras Verticais (espaço ${config.barSpacingCm}cm)`,
        lengthMm: Math.max(200, hMm - 80),
        qty: count,
        angleLeft: 90,
        angleRight: 90,
      });
    }
  } else if (config.typology === 'corrimao_aco' || config.typology === 'guarda_corpo_vidro') {
    const postsCount = Math.max(2, Math.ceil((wMm / Math.max(400, config.barSpacingCm * 10)) + 1));
    cutPieces.push(
      {
        id: 'corrimao-sup',
        profileName: frameMat.name,
        role: 'Corrimão Superior Contínuo',
        lengthMm: wMm,
        qty: 1,
        angleLeft: 90,
        angleRight: 90,
      },
      {
        id: 'montantes',
        profileName: postMat.name,
        role: 'Montantes Verticais c/ Base',
        lengthMm: hMm,
        qty: postsCount,
        angleLeft: 90,
        angleRight: 90,
      },
    );

    if (config.typology === 'corrimao_aco' && config.horizontalRails > 0) {
      cutPieces.push({
        id: 'tubos-interm',
        profileName: infillMat.name,
        role: 'Barras Horizontais Intermediárias',
        lengthMm: wMm,
        qty: config.horizontalRails,
        angleLeft: 90,
        angleRight: 90,
      });
    }

    if (config.typology === 'guarda_corpo_vidro') {
      const bays = Math.max(1, postsCount - 1);
      const bayWidthMm = Math.round((wMm - postsCount * 40) / bays);
      const glassW = Math.max(200, bayWidthMm - 16);
      const glassH = Math.max(250, hMm - 140);
      const gArea = Number(((glassW / 1000) * (glassH / 1000) * bays).toFixed(2));
      const thick = glassOpt.thicknessMm || 10;
      temperaSheets.push({
        id: 'vidro-gc',
        label: 'Painel Guarda-Corpo',
        openingWidthMm: bayWidthMm,
        openingHeightMm: hMm - 120,
        cutWidthMm: glassW,
        cutHeightMm: glassH,
        thicknessMm: thick,
        glassType: config.glassType === 'sem_vidro' ? 'incolor_10mm' : config.glassType,
        qty: bays,
        areaM2: gArea,
        weightKg: Number((gArea * thick * 2.5).toFixed(1)),
        hardwareNotes: '4 Furos Ø14mm p/ pinça/prolongador em cada painel',
        edgeFinish: 'Lapidação Reta Brilhante (4 lados)',
      });
    }
  } else if (config.typology === 'cobertura_metalica') {
    const trusses = Math.max(2, Math.ceil(wMm / Math.max(800, config.barSpacingCm * 10)) + 1);
    const purlins = Math.max(3, config.horizontalRails + 2);
    cutPieces.push(
      {
        id: 'pilares-cob',
        profileName: postMat.name,
        role: 'Pilares de Sustentação',
        lengthMm: hMm,
        qty: Math.max(2, Math.min(6, trusses)),
        angleLeft: 90,
        angleRight: 90,
      },
      {
        id: 'caibros-cob',
        profileName: purlinMat.name,
        role: 'Tesouras / Caibros Principais',
        lengthMm: dMm,
        qty: trusses,
        angleLeft: 90,
        angleRight: 90,
      },
      {
        id: 'tercas-cob',
        profileName: secondaryMat.name,
        role: 'Terças de Apoio das Telhas',
        lengthMm: wMm,
        qty: purlins,
        angleLeft: 90,
        angleRight: 90,
      },
    );
  } else if (
    config.typology === 'janela_vidro_esquadria' ||
    config.typology === 'box_temperado' ||
    config.typology === 'porta_pivotante_vidro'
  ) {
    cutPieces.push(
      {
        id: 'marco-h',
        profileName: secondaryMat.name,
        role: 'Trilho / Marco Superior e Inferior',
        lengthMm: wMm,
        qty: 2,
        angleLeft: frameAngle,
        angleRight: frameAngle,
      },
      {
        id: 'marco-v',
        profileName: secondaryMat.name,
        role: 'Laterais / Batente U',
        lengthMm: hMm,
        qty: 2,
        angleLeft: frameAngle,
        angleRight: frameAngle,
      },
    );

    if (config.typology === 'janela_vidro_esquadria') {
      const leafW = Math.round(wMm / 2 + 15);
      const leafH = Math.max(300, hMm - 32);
      const gArea = Number(((leafW / 1000) * (leafH / 1000) * 2).toFixed(2));
      const thick = glassOpt.thicknessMm || 8;
      temperaSheets.push({
        id: 'folha-janela',
        label: 'Folha Correr Janela (c/ transpasse)',
        openingWidthMm: Math.round(wMm / 2),
        openingHeightMm: hMm,
        cutWidthMm: leafW,
        cutHeightMm: leafH,
        thicknessMm: thick,
        glassType: config.glassType === 'sem_vidro' ? 'incolor_8mm' : config.glassType,
        qty: 2,
        areaM2: gArea,
        weightKg: Number((gArea * thick * 2.5).toFixed(1)),
        hardwareNotes: '2 Furos Ø10mm p/ bate-fecha + 2 Furos roldana 1125',
        edgeFinish: 'Lapidação Reta Industrial',
      });
    } else if (config.typology === 'box_temperado') {
      const fixedW = Math.round(wMm * 0.5);
      const doorW = Math.round(wMm * 0.5 + 30);
      const fixedH = Math.max(400, hMm - 15);
      const doorH = Math.max(400, hMm - 35);
      const areaFix = Number(((fixedW / 1000) * (fixedH / 1000)).toFixed(2));
      const areaMov = Number(((doorW / 1000) * (doorH / 1000)).toFixed(2));
      temperaSheets.push(
        {
          id: 'box-fixo',
          label: 'Vidro Fixo Box',
          openingWidthMm: fixedW,
          openingHeightMm: hMm,
          cutWidthMm: fixedW - 6,
          cutHeightMm: fixedH,
          thicknessMm: 8,
          glassType: config.glassType === 'sem_vidro' ? 'incolor_8mm' : config.glassType,
          qty: 1,
          areaM2: areaFix,
          weightKg: Number((areaFix * 8 * 2.5).toFixed(1)),
          hardwareNotes: 'Sem furos (encaixe perfil U alumínio)',
          edgeFinish: 'Lapidação Reta',
        },
        {
          id: 'box-porta',
          label: 'Folha Móvel Box',
          openingWidthMm: doorW,
          openingHeightMm: hMm,
          cutWidthMm: doorW,
          cutHeightMm: doorH,
          thicknessMm: 8,
          glassType: config.glassType === 'sem_vidro' ? 'incolor_8mm' : config.glassType,
          qty: 1,
          areaM2: areaMov,
          weightKg: Number((areaMov * 8 * 2.5).toFixed(1)),
          hardwareNotes: '2 Furos roldana + 1 Furo puxador Ø12mm',
          edgeFinish: 'Lapidação Reta Brilhante',
        },
      );
    } else if (config.typology === 'porta_pivotante_vidro') {
      const cutW = Math.max(400, wMm - 14);
      const cutH = Math.max(600, hMm - 18);
      const gArea = Number(((cutW / 1000) * (cutH / 1000)).toFixed(2));
      const thick = glassOpt.thicknessMm || 10;
      temperaSheets.push({
        id: 'porta-piv',
        label: 'Folha Pivotante',
        openingWidthMm: wMm,
        openingHeightMm: hMm,
        cutWidthMm: cutW,
        cutHeightMm: cutH,
        thicknessMm: thick,
        glassType: config.glassType === 'sem_vidro' ? 'fume_10mm' : config.glassType,
        qty: 1,
        areaM2: gArea,
        weightKg: Number((gArea * thick * 2.5).toFixed(1)),
        hardwareNotes: 'Recortes padrão 1101/1103 (pivôs) + 1520 (fechadura) + 2 Furos puxador',
        edgeFinish: 'Lapidação Reta Brilhante (4 lados)',
      });
    }
  }

  // 2. Optimize bars (6000mm)
  const barAllocations = optimizeCuttingPlan(cutPieces, 6000, 3);
  const barsByProfile = new Map<string, number>();
  let totalLinearMm = 0;

  for (const bar of barAllocations) {
    barsByProfile.set(bar.profileName, (barsByProfile.get(bar.profileName) ?? 0) + 1);
    totalLinearMm += bar.usedMm;
  }

  for (const [profileName, barCount] of barsByProfile.entries()) {
    const matInfo = findUnitPrice(materials, profileName.split(' - ')[0], 110);
    items.push({
      name: profileName,
      unit: 'Barra 6m',
      qty: barCount,
      unitPrice: matInfo.price,
      total: Number((barCount * matInfo.price).toFixed(2)),
      category: 'perfis',
    });
  }

  // 3. Sheet / Roof / Glass line items
  if (config.infillMode === 'lambril' || config.infillMode === 'chapa_lisa') {
    const sheetInfo = config.infillMode === 'lambril' ? lambrilMat : flatSheetMat;
    const sheetArea = 2.0 * 1.2;
    const sheetsNeeded = Math.max(1, Math.ceil((areaM2 * (1 + config.wastePct / 100)) / sheetArea));
    items.push({
      name: sheetInfo.name,
      unit: 'Chapa',
      qty: sheetsNeeded,
      unitPrice: sheetInfo.price,
      total: Number((sheetsNeeded * sheetInfo.price).toFixed(2)),
      category: 'chapas',
    });
  }

  if (config.typology === 'cobertura_metalica' || config.infillMode === 'telha_galvalume') {
    const roofAreaWithSlope = Number((roofAreaM2 * 1.08).toFixed(2));
    items.push({
      name: roofSheetMat.name,
      unit: 'm²',
      qty: roofAreaWithSlope,
      unitPrice: roofSheetMat.price,
      total: Number((roofAreaWithSlope * roofSheetMat.price).toFixed(2)),
      category: 'cobertura',
    });
  }

  if (temperaSheets.length > 0 || (config.infillMode === 'vidro_temperado' && glassOpt.priceM2 > 0)) {
    const totalGlassM2 =
      temperaSheets.length > 0
        ? Number(temperaSheets.reduce((acc, s) => acc + s.areaM2, 0).toFixed(2))
        : areaM2;
    const activeGlass = glassOpt.priceM2 > 0 ? glassOpt : GLASS_OPTIONS[1];
    items.push({
      name: `Vidro ${activeGlass.name}`,
      unit: 'm²',
      qty: totalGlassM2,
      unitPrice: activeGlass.priceM2,
      total: Number((totalGlassM2 * activeGlass.priceM2).toFixed(2)),
      category: 'vidro',
    });
  }

  // 4. Hardware & Automation
  if (config.includeLockAndHardware) {
    items.push({
      name: hardwareMat.name,
      unit: 'Kit',
      qty: 1,
      unitPrice: hardwareMat.price,
      total: hardwareMat.price,
      category: 'ferragem',
    });
  }

  if (
    config.includeAutomation &&
    (config.typology === 'portao_deslizante' || config.typology === 'portao_basculante')
  ) {
    items.push({
      name: motorMat.name,
      unit: 'Kit',
      qty: 1,
      unitPrice: motorMat.price,
      total: motorMat.price,
      category: 'ferragem',
    });
  }

  const materialCost = Number(items.reduce((acc, item) => acc + item.total, 0).toFixed(2));
  const consumablesCost = Number(((materialCost * config.consumablesPct) / 100).toFixed(2));

  let laborCost = 0;
  if (config.laborMode === 'dias') {
    laborCost = Number((config.laborDays * config.laborRatePerDay).toFixed(2));
  } else if (config.laborMode === 'percentual') {
    laborCost = Number(((materialCost * config.laborPercent) / 100).toFixed(2));
  } else {
    laborCost = Number(config.laborFixed.toFixed(2));
  }

  const freightCost = Number(config.freightCost.toFixed(2));
  const directCost = Number((materialCost + consumablesCost + laborCost + freightCost).toFixed(2));
  const profitAmount = Number(((directCost * config.profitPct) / 100).toFixed(2));
  const grossBeforeDiscount = Number((directCost + profitAmount).toFixed(2));
  const totalPrice = Number(Math.max(0, grossBeforeDiscount - config.discountAmount).toFixed(2));
  const netMarginPct =
    totalPrice > 0 ? Number((((totalPrice - directCost) / totalPrice) * 100).toFixed(1)) : 0;

  const totalLinearMeters = Number((totalLinearMm / 1000).toFixed(2));
  const estimatedSteelWeightKg = Number((totalLinearMeters * 2.15).toFixed(1));

  const dimensionsSummary =
    config.typology === 'cobertura_metalica'
      ? `${config.widthM.toFixed(2)}m × ${config.depthOrProjectionM.toFixed(2)}m (alt. ${config.heightM.toFixed(2)}m)`
      : `${config.widthM.toFixed(2)}m × ${config.heightM.toFixed(2)}m (${areaM2.toFixed(2)} m²)`;

  return {
    items,
    cutPieces,
    barAllocations,
    temperaSheets,
    totalBars6m: barAllocations.length,
    totalLinearMeters,
    estimatedSteelWeightKg,
    materialCost,
    consumablesCost,
    laborCost,
    freightCost,
    directCost,
    profitAmount,
    grossBeforeDiscount,
    totalPrice,
    netMarginPct,
    dimensionsSummary,
  };
}
