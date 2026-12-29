import React from 'react';
import { FINISH_COLORS, GLASS_OPTIONS } from '../data/catalogPresets';
import type { CalculatorConfig } from '../types';

interface Props {
  config: CalculatorConfig;
  compact?: boolean;
}

export const TechnicalBlueprintSVG: React.FC<Props> = ({ config, compact = false }) => {
  const finishHex = FINISH_COLORS.find((f) => f.id === config.finishColor)?.hex ?? '#1e2024';
  const glassOpt = GLASS_OPTIONS.find((g) => g.id === config.glassType) ?? GLASS_OPTIONS[0];

  const vbW = 460;
  const vbH = 270;
  const padX = 68;
  const padY = 44;
  const maxDrawW = vbW - padX * 2;
  const maxDrawH = vbH - padY * 2;

  const wRatio = Math.max(0.4, config.widthM);
  const hRatio = Math.max(0.4, config.heightM);
  const scale = Math.min(maxDrawW / wRatio, maxDrawH / hRatio);

  const drawW = Math.max(70, wRatio * scale);
  const drawH = Math.max(55, hRatio * scale);
  const startX = (vbW - drawW) / 2;
  const startY = (vbH - drawH) / 2;

  const spacingPx = Math.max(8, ((config.barSpacingCm || 12) / 100) * scale);
  const verticalBarCount =
    config.infillMode === 'tubo_grade'
      ? Math.min(40, Math.max(2, Math.floor((drawW - 12) / spacingPx)))
      : 0;

  const railCount = Math.min(5, Math.max(0, config.horizontalRails));
  const isGlass =
    config.infillMode === 'vidro_temperado' ||
    config.typology === 'guarda_corpo_vidro' ||
    config.typology === 'janela_vidro_esquadria' ||
    config.typology === 'box_temperado' ||
    config.typology === 'porta_pivotante_vidro';

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className={`w-full ${compact ? 'h-40' : 'h-56'} bg-slate-50 border border-slate-200 rounded-lg select-none`}
      role="img"
      aria-label={`Desenho técnico cotado ${config.widthM.toFixed(2)}m por ${config.heightM.toFixed(2)}m`}
    >
      <defs>
        <pattern id="blueprintGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width={vbW} height={vbH} fill="url(#blueprintGrid)" />

      {/* Ground line */}
      <line
        x1={startX - 24}
        y1={startY + drawH}
        x2={startX + drawW + 24}
        y2={startY + drawH}
        stroke="#94a3b8"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Infill / Glass / Lambril */}
      {isGlass && (
        <rect
          x={startX + 4}
          y={startY + 4}
          width={Math.max(10, drawW - 8)}
          height={Math.max(10, drawH - 8)}
          fill={glassOpt.priceM2 > 0 ? glassOpt.hex : '#bae6fd'}
          fillOpacity={0.35}
          stroke="#0284c7"
          strokeWidth="0.8"
        />
      )}

      {(config.infillMode === 'chapa_lisa' || config.infillMode === 'lambril') && (
        <g>
          <rect
            x={startX + 4}
            y={startY + 4}
            width={Math.max(10, drawW - 8)}
            height={Math.max(10, drawH - 8)}
            fill={finishHex}
            fillOpacity={0.16}
          />
          {config.infillMode === 'lambril' &&
            Array.from({ length: Math.min(28, Math.floor(drawW / 10)) }).map((_, idx) => (
              <line
                key={idx}
                x1={startX + 8 + idx * ((drawW - 16) / Math.max(1, Math.min(28, Math.floor(drawW / 10))))}
                y1={startY + 5}
                x2={startX + 8 + idx * ((drawW - 16) / Math.max(1, Math.min(28, Math.floor(drawW / 10))))}
                y2={startY + drawH - 5}
                stroke={finishHex}
                strokeOpacity={0.35}
                strokeWidth="1"
              />
            ))}
        </g>
      )}

      {/* Vertical bars */}
      {config.infillMode === 'tubo_grade' &&
        Array.from({ length: verticalBarCount }).map((_, idx) => {
          const x = startX + ((idx + 1) * drawW) / (verticalBarCount + 1);
          return (
            <line
              key={idx}
              x1={x}
              y1={startY + 4}
              x2={x}
              y2={startY + drawH - 4}
              stroke={finishHex}
              strokeWidth="2.2"
            />
          );
        })}

      {/* Horizontal rails */}
      {Array.from({ length: railCount }).map((_, idx) => {
        const y = startY + ((idx + 1) * drawH) / (railCount + 1);
        return (
          <line
            key={idx}
            x1={startX + 4}
            y1={y}
            x2={startX + drawW - 4}
            y2={y}
            stroke={finishHex}
            strokeWidth="2.5"
          />
        );
      })}

      {/* Window / Box split line */}
      {(config.typology === 'janela_vidro_esquadria' || config.typology === 'box_temperado') && (
        <line
          x1={startX + drawW / 2}
          y1={startY + 3}
          x2={startX + drawW / 2}
          y2={startY + drawH - 3}
          stroke={finishHex}
          strokeWidth="2.5"
        />
      )}

      {/* Outer Frame */}
      <rect
        x={startX}
        y={startY}
        width={drawW}
        height={drawH}
        fill="none"
        stroke={finishHex}
        strokeWidth="4.5"
      />

      {/* Basculante counterweight posts */}
      {config.typology === 'portao_basculante' && (
        <>
          <rect x={startX - 8} y={startY - 12} width="7" height={drawH + 12} fill={finishHex} />
          <rect x={startX + drawW + 1} y={startY - 12} width="7" height={drawH + 12} fill={finishHex} />
        </>
      )}

      {/* Motor box indicator */}
      {config.includeAutomation &&
        (config.typology === 'portao_deslizante' || config.typology === 'portao_basculante') && (
          <rect
            x={startX + drawW - 18}
            y={startY + drawH - 18}
            width="16"
            height="16"
            rx="2"
            fill="#d97706"
          />
        )}

      {/* Width Dimension Line */}
      <g stroke="#0f172a" strokeWidth="1" fill="#0f172a">
        <line x1={startX} y1={startY - 18} x2={startX + drawW} y2={startY - 18} />
        <line x1={startX} y1={startY - 23} x2={startX} y2={startY - 13} />
        <line x1={startX + drawW} y1={startY - 23} x2={startX + drawW} y2={startY - 13} />
        <text
          x={startX + drawW / 2}
          y={startY - 24}
          textAnchor="middle"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
          stroke="none"
        >
          L: {Math.round(config.widthM * 1000)} mm ({config.widthM.toFixed(2)}m)
        </text>
      </g>

      {/* Height Dimension Line */}
      <g stroke="#0f172a" strokeWidth="1" fill="#0f172a">
        <line x1={startX - 20} y1={startY} x2={startX - 20} y2={startY + drawH} />
        <line x1={startX - 25} y1={startY} x2={startX - 15} y2={startY} />
        <line x1={startX - 25} y1={startY + drawH} x2={startX - 15} y2={startY + drawH} />
        <text
          x={startX - 28}
          y={startY + drawH / 2}
          textAnchor="middle"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
          stroke="none"
          transform={`rotate(-90 ${startX - 28} ${startY + drawH / 2})`}
        >
          H: {Math.round(config.heightM * 1000)} mm
        </text>
      </g>
    </svg>
  );
};
