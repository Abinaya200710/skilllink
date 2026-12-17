import React, { useMemo, useState } from 'react';
import {
  Dispatch,
  DispatchStatus,
  SavedAddress,
  Technician,
  TradeInfo,
} from '../types';
import { LiveArrivalMap } from './LiveArrivalMap';
import { TechAvatar } from './TechAvatar';

interface OverviewViewProps {
  dispatches: Dispatch[];
  technicians: Technician[];
  trades: TradeInfo[];
  addresses: SavedAddress[];
  selectedDispatchId: string;
  onSelectDispatch: (dispatchId: string) => void;
  onAdvanceMilestone: (dispatchId: string) => void;
  onRefreshEta: (dispatchId: string) => void;
  onApproveQuote: (dispatchId: string) => void;
  onOpenChat: (dispatchId: string) => void;
  onShareGateCode: (dispatchId: string, gateCode: string) => void;
  onNavigateBook: () => void;
  onNavigatePayments: () => void;
}

const MILESTONE_LABELS = [
  { title: 'Request Confirmed', detail: 'Pro assigned & ticket locked' },
  { title: 'Pro En Route', detail: 'Live arrival tracking active' },
  { title: 'Diagnosis & Flat Quote', detail: 'Approve upfront scope before work' },
  { title: 'Resolved & 30-Day Warranty', detail: 'Verified fix & coverage issued' },
];

const STATUS_LABELS: Record<DispatchStatus, { text: string; className: string }> = {
  active: { text: 'Active Dispatch', className: 'text-light-secondary font-semibold' },
  scheduled: { text: 'Scheduled', className: 'text-warning font-semibold' },
  resolved: { text: 'Resolved · Covered', className: 'text-success font-semibold' },
};

export const OverviewView: React.FC<OverviewViewProps> = ({
  dispatches,
  technicians,
  trades,
  addresses,
  selectedDispatchId,
  onSelectDispatch,
  onAdvanceMilestone,
  onRefreshEta,
  onApproveQuote,
  onOpenChat,
  onShareGateCode,
  onNavigateBook,
  onNavigatePayments,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DispatchStatus>('all');
  const [gateCodeSharedMap, setGateCodeSharedMap] = useState<Record<string, boolean>>({});

  const activeDispatch =
    dispatches.find((d) => d.id === selectedDispatchId) ??
    dispatches.find((d) => d.status === 'active') ??
    dispatches[0];

  const activeTech = technicians.find((t) => t.id === activeDispatch?.technicianId) ?? technicians[0];
  const activeAddress = addresses.find((a) => a.id === activeDispatch?.addressId) ?? addresses[0];
  const activeTrade = trades.find((t) => t.id === activeDispatch?.trade);

  const activeCount = dispatches.filter((d) => d.status === 'active').length;
  const scheduledCount = dispatches.filter((d) => d.status === 'scheduled').length;
  const warrantyCount = dispatches.filter((d) => d.status === 'resolved' && d.warrantyUntil).length;

  const filteredDispatches = useMemo(() => {
    return dispatches.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const techName = technicians.find((t) => t.id === d.technicianId)?.name.toLowerCase() ?? '';
      return (
        d.id.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.trade.toLowerCase().includes(q) ||
        techName.includes(q)
      );
    });
  }, [dispatches, statusFilter, searchQuery, technicians]);

  const handleShareCode = () => {
    if (!activeDispatch || !activeAddress) return;
    onShareGateCode(activeDispatch.id, activeAddress.gateCode);
    setGateCodeSharedMap((prev) => ({ ...prev, [activeDispatch.id]: true }));
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* 4-Metric Operational Strip */}
      <section aria-label="Dispatch summary" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
          <span className="font-body text-body-sm text-light-on-surface-variant block">Active Dispatches</span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">{activeCount}</span>
            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
              {scheduledCount} scheduled
            </span>
          </div>
        </div>

        <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
          <span className="font-body text-body-sm text-light-on-surface-variant block">Closest Pro ETA</span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {activeDispatch && activeDispatch.etaMinutes > 0 ? `${activeDispatch.etaMinutes} min` : '11 min'}
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {activeDispatch ? `${activeDispatch.distanceMiles.toFixed(1)} mi` : '1.4 mi'}
            </span>
          </div>
        </div>

        <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
          <span className="font-body text-body-sm text-light-on-surface-variant block">30-Day Warranties</span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">{warrantyCount}</span>
            <span className="font-mono text-mono-sm text-success tabular-nums">Active coverage</span>
          </div>
        </div>

        <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md">
          <span className="font-body text-body-sm text-light-on-surface-variant block">Verified Pros Nearby</span>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">18</span>
            <span className="font-mono text-mono-sm text-light-primary tabular-nums">6 trades ready</span>
          </div>
        </div>
      </section>

      {/* Active Dispatch & Live Tracker Split */}
      {activeDispatch && activeTech && activeAddress ? (
        <section aria-labelledby="active-dispatch-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Left 7 Cols: Dispatch Milestones & Technician Controls */}
          <div className="lg:col-span-7 rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-body-sm text-light-on-surface-variant">
                    <span className="font-mono font-bold text-light-primary tabular-nums">{activeDispatch.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeTrade?.shortLabel ?? activeDispatch.trade}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeDispatch.scheduledFor}</span>
                  </div>
                  <h2 id="active-dispatch-heading" className="font-headline text-headline-md text-light-on-surface mt-1">
                    {activeDispatch.title}
                  </h2>
                </div>
                <span className={`font-body text-body-sm ${STATUS_LABELS[activeDispatch.status].className} whitespace-nowrap`}>
                  {STATUS_LABELS[activeDispatch.status].text}
                </span>
              </div>

              <p className="font-body text-body-md text-light-on-surface-variant">
                {activeDispatch.description}
              </p>

              {/* Assigned Technician Row */}
              <div className="border-y border-light-outline-variant py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  <TechAvatar tech={activeTech} size="md" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-title text-title-md text-light-on-surface">{activeTech.name}</span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant">
                        {activeTech.licenseNumber}
                      </span>
                    </div>
                    <div className="text-body-sm text-light-on-surface-variant flex flex-wrap items-center gap-2">
                      <span className="tabular-nums">{activeTech.rating} ★ ({activeTech.reviewCount} reviews)</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeTech.specialty}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenChat(activeDispatch.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-md text-light-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span className="material-symbols-outlined text-[16px] text-light-secondary" aria-hidden="true">
                      chat
                    </span>
                    <span>Message Pro</span>
                  </button>
                </div>
              </div>

              {/* 4-Step Problem Resolution Milestones */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-label text-label-md text-light-on-surface">
                    4-Step Problem Resolution
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    Step {activeDispatch.milestoneStep + 1} of 4
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  {MILESTONE_LABELS.map((step, index) => {
                    const isCompleted = index < activeDispatch.milestoneStep;
                    const isCurrent = index === activeDispatch.milestoneStep;
                    return (
                      <div
                        key={step.title}
                        className={`rounded-sm border px-3 py-2.5 flex items-start gap-2.5 ${
                          isCurrent
                            ? 'border-light-primary bg-light-surface-container-low'
                            : isCompleted
                              ? 'border-light-outline-variant bg-light-surface-container-lowest'
                              : 'border-light-outline-variant/60 bg-light-surface-container-lowest opacity-70'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[18px] shrink-0 mt-0.5 ${
                            isCompleted
                              ? 'text-success material-symbols-filled'
                              : isCurrent
                                ? 'text-light-primary'
                                : 'text-light-outline'
                          }`}
                          aria-hidden="true"
                        >
                          {isCompleted ? 'check_circle' : isCurrent ? 'pending' : 'radio_button_unchecked'}
                        </span>
                        <div className="min-w-0">
                          <span className="font-label text-label-md text-light-on-surface block">
                            0{index + 1}. {step.title}
                          </span>
                          <span className="font-body text-body-sm text-light-on-surface-variant block">
                            {step.detail}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Quote & Milestone Action Bar */}
            <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <span className="font-body text-body-sm text-light-on-surface-variant block">
                  Upfront Flat-Rate Quote
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-title-lg font-bold text-light-on-surface tabular-nums">
                    ${activeDispatch.quote.total.toFixed(2)}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {activeDispatch.quote.approved ? 'Quote approved' : 'Awaiting approval'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!activeDispatch.quote.approved && (
                  <button
                    type="button"
                    onClick={() => onApproveQuote(activeDispatch.id)}
                    className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container text-label-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Approve Quote (${activeDispatch.quote.total})
                  </button>
                )}
                {activeDispatch.status !== 'resolved' ? (
                  <button
                    type="button"
                    onClick={() => onAdvanceMilestone(activeDispatch.id)}
                    className="px-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-label-lg text-light-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {activeDispatch.milestoneStep >= 2 ? 'Mark Resolved & Issue Warranty' : 'Advance Repair Step'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onNavigatePayments}
                    className="px-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-lg text-light-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    View Warranty & Receipt
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Live Location Map */}
          <div className="lg:col-span-5">
            <LiveArrivalMap
              dispatch={activeDispatch}
              address={activeAddress}
              technician={activeTech}
              onPingEta={() => onRefreshEta(activeDispatch.id)}
              onShareGateCode={handleShareCode}
              gateCodeShared={Boolean(gateCodeSharedMap[activeDispatch.id])}
            />
          </div>
        </section>
      ) : (
        <section className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl text-center">
          <h2 className="font-headline text-headline-md text-light-on-surface">No active dispatches yet</h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Book a vetted neighborhood pro across 6 trades with upfront flat-rate pricing.
          </p>
          <button
            type="button"
            onClick={onNavigateBook}
            className="mt-4 px-5 py-2.5 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container text-label-lg cursor-pointer"
          >
            Book a Verified Pro
          </button>
        </section>
      )}

      {/* Dispatch History & Queue Table */}
      <section aria-labelledby="dispatch-history-heading" className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 id="dispatch-history-heading" className="font-headline text-title-lg text-light-on-surface">
              Your Dispatches & Repair History
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Click any dispatch row to inspect its live milestones, arrival map, or warranty record.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <div className="relative">
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[17px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, trade, or pro..."
                aria-label="Search dispatches"
                className="w-56 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-1.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant">
              {(['all', 'active', 'scheduled', 'resolved'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1 rounded-xs font-label text-label-md capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === tab
                      ? 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredDispatches.length === 0 ? (
          <div className="p-gutter-xl text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              No dispatches match your current search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-label-md text-light-on-surface-variant">
                  <th className="py-2.5 px-gutter-lg font-semibold">Dispatch</th>
                  <th className="py-2.5 px-gutter-md font-semibold">Issue & Trade</th>
                  <th className="py-2.5 px-gutter-md font-semibold">Technician</th>
                  <th className="py-2.5 px-gutter-md font-semibold">Window / ETA</th>
                  <th className="py-2.5 px-gutter-md font-semibold text-right">Quote</th>
                  <th className="py-2.5 px-gutter-lg font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-body-md">
                {filteredDispatches.map((d) => {
                  const tech = technicians.find((t) => t.id === d.technicianId);
                  const trade = trades.find((t) => t.id === d.trade);
                  const isSelected = d.id === activeDispatch?.id;
                  return (
                    <tr
                      key={d.id}
                      onClick={() => onSelectDispatch(d.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-light-surface-container-low'
                          : 'hover:bg-light-surface-container-low/60'
                      }`}
                    >
                      <td className="py-3 px-gutter-lg font-mono text-mono-sm font-bold text-light-primary tabular-nums whitespace-nowrap">
                        {d.id}
                      </td>
                      <td className="py-3 px-gutter-md">
                        <div className="font-medium text-light-on-surface">{d.title}</div>
                        <div className="text-body-sm text-light-on-surface-variant">
                          {trade?.shortLabel ?? d.trade} · Step {d.milestoneStep + 1} of 4
                        </div>
                      </td>
                      <td className="py-3 px-gutter-md whitespace-nowrap">
                        <span className="text-light-on-surface">{tech?.name ?? 'Assigned Pro'}</span>
                      </td>
                      <td className="py-3 px-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {d.status === 'active' && d.etaMinutes > 0 ? `${d.etaMinutes} min ETA` : d.scheduledFor}
                      </td>
                      <td className="py-3 px-gutter-md text-right font-mono text-mono-sm font-bold text-light-on-surface tabular-nums whitespace-nowrap">
                        ${d.quote.total.toFixed(2)}
                      </td>
                      <td className="py-3 px-gutter-lg text-right whitespace-nowrap">
                        <span className={`text-body-sm ${STATUS_LABELS[d.status].className}`}>
                          {STATUS_LABELS[d.status].text}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
