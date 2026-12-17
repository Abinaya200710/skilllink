import React from 'react';
import { Dispatch, SavedAddress, Technician } from '../types';

interface LiveArrivalMapProps {
  dispatch: Dispatch;
  address: SavedAddress;
  technician: Technician;
  onPingEta?: () => void;
  onShareGateCode?: () => void;
  gateCodeShared?: boolean;
}

export const LiveArrivalMap: React.FC<LiveArrivalMapProps> = ({
  dispatch,
  address,
  technician,
  onPingEta,
  onShareGateCode,
  gateCodeShared,
}) => {
  const progress = Math.min(100, Math.max(0, dispatch.routeProgress));
  // Route path from (52, 168) -> (145, 132) -> (210, 108) -> (292, 62)
  const techX = 52 + (292 - 52) * (progress / 100);
  const techY = 168 - (168 - 62) * (progress / 100);

  return (
    <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col h-full overflow-hidden">
      <div className="px-gutter-md py-gutter-sm border-b border-light-outline-variant flex items-center justify-between gap-2 bg-light-surface-container-low">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-[18px] text-light-secondary shrink-0" aria-hidden="true">
            location_on
          </span>
          <span className="font-title text-body-md font-semibold text-light-on-surface truncate">
            {address.street}
          </span>
        </div>
        <span className="font-mono text-mono-sm text-light-secondary tabular-nums whitespace-nowrap shrink-0">
          {dispatch.status === 'resolved'
            ? 'Arrived'
            : dispatch.etaMinutes > 0
              ? `ETA ${dispatch.etaMinutes} min`
              : 'On Site'}
        </span>
      </div>

      {/* Architectural Neighborhood Vector Map */}
      <div className="relative bg-light-surface-container-low flex-1 min-h-[210px]">
        <svg
          viewBox="0 0 360 210"
          className="w-full h-full block"
          role="img"
          aria-label={`Live arrival route for ${technician.name} to ${address.street}`}
        >
          {/* Neighborhood city blocks */}
          <rect width="360" height="210" fill="#FFF1ED" />
          <rect x="20" y="18" width="76" height="44" rx="4" fill="#FCE3DB" />
          <rect x="114" y="18" width="92" height="44" rx="4" fill="#FCE3DB" />
          <rect x="224" y="18" width="116" height="44" rx="4" fill="#FCE3DB" />
          <rect x="20" y="80" width="76" height="54" rx="4" fill="#FCE3DB" />
          <rect x="114" y="80" width="92" height="54" rx="4" fill="#FCE3DB" />
          <rect x="224" y="80" width="116" height="54" rx="4" fill="#F7DDD6" />
          <rect x="20" y="150" width="76" height="42" rx="4" fill="#FCE3DB" />
          <rect x="114" y="150" width="92" height="42" rx="4" fill="#FCE3DB" />
          <rect x="224" y="150" width="116" height="42" rx="4" fill="#FCE3DB" />

          {/* Street Grid Lines */}
          <line x1="0" y1="71" x2="360" y2="71" stroke="#E1BFB5" strokeWidth="2" />
          <line x1="0" y1="142" x2="360" y2="142" stroke="#E1BFB5" strokeWidth="2" />
          <line x1="105" y1="0" x2="105" y2="210" stroke="#E1BFB5" strokeWidth="2" />
          <line x1="215" y1="0" x2="215" y2="210" stroke="#E1BFB5" strokeWidth="2.5" />

          {/* Street Labels */}
          <text x="24" y="66" fill="#8D7168" fontSize="8" fontFamily="Space Mono, monospace">
            W OLTORF ST
          </text>
          <text x="228" y="137" fill="#8D7168" fontSize="8" fontFamily="Space Mono, monospace">
            S CONGRESS AVE
          </text>
          <text x="118" y="137" fill="#8D7168" fontSize="8" fontFamily="Space Mono, monospace">
            BOULDIN CREEK
          </text>

          {/* Planned route line */}
          <line
            x1="52"
            y1="168"
            x2="292"
            y2="62"
            stroke="#E1BFB5"
            strokeWidth="3"
            strokeDasharray="5 4"
          />

          {/* Completed route progress */}
          <line x1="52" y1="168" x2={techX} y2={techY} stroke="#006A63" strokeWidth="3.5" strokeLinecap="round" />

          {/* Home Destination Marker */}
          <g transform="translate(292, 62)">
            <circle r="13" fill="#9B2F00" fillOpacity="0.14" />
            <circle r="7" fill="#9B2F00" stroke="#FFFFFF" strokeWidth="2" />
          </g>
          <rect x="244" y="28" width="96" height="20" rx="4" fill="#FFFFFF" stroke="#E1BFB5" strokeWidth="1" />
          <text x="292" y="41" textAnchor="middle" fill="#261814" fontSize="9" fontWeight="600" fontFamily="Instrument Sans, sans-serif">
            Your Home
          </text>

          {/* Technician Live Marker */}
          <g transform={`translate(${techX}, ${techY})`}>
            <circle r="12" fill="#006A63" fillOpacity="0.18" />
            <circle r="7" fill="#006A63" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        </svg>

        {/* Bottom-left coordinate readout */}
        <div className="absolute bottom-2 left-2 rounded-xs bg-light-surface-container-lowest/95 border border-light-outline-variant px-2 py-1 font-mono text-[11px] text-light-on-surface-variant tabular-nums">
          {address.latLabel} · {address.lngLabel} · {dispatch.distanceMiles.toFixed(1)} mi away
        </div>
      </div>

      {/* Address & Gate Code Action Footer */}
      <div className="px-gutter-md py-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2 bg-light-surface-container-lowest">
        <div className="text-body-sm text-light-on-surface-variant flex items-center gap-2">
          <span>Gate code:</span>
          <span className="font-mono font-bold text-light-on-surface tabular-nums">{address.gateCode}</span>
        </div>
        <div className="flex items-center gap-2">
          {onShareGateCode && (
            <button
              type="button"
              onClick={onShareGateCode}
              className="px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-md text-light-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {gateCodeShared ? 'Shared in Chat' : 'Send Gate Code'}
            </button>
          )}
          {onPingEta && dispatch.status === 'active' && dispatch.etaMinutes > 0 && (
            <button
              type="button"
              onClick={onPingEta}
              className="px-3 py-1.5 rounded-sm bg-light-secondary text-light-on-secondary hover:opacity-90 text-label-md transition-opacity cursor-pointer whitespace-nowrap shrink-0"
            >
              Refresh Live ETA
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
