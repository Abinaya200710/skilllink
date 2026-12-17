import React, { useState } from 'react';
import {
  Dispatch,
  PaymentMethodType,
  SavedAddress,
  Technician,
  TradeId,
  TradeInfo,
} from '../types';
import { TechAvatar } from './TechAvatar';

interface BookProViewProps {
  trades: TradeInfo[];
  technicians: Technician[];
  addresses: SavedAddress[];
  onAddAddress: (addr: Omit<SavedAddress, 'id' | 'isDefault'>) => SavedAddress;
  onCreateDispatch: (payload: {
    title: string;
    description: string;
    trade: TradeId;
    technicianId: string;
    addressId: string;
    scheduledFor: string;
    paymentMethod: PaymentMethodType;
  }) => Dispatch;
}

const ARRIVAL_WINDOWS = [
  'Immediate Dispatch (Next 15–20 min)',
  'Today · 2:00 PM – 4:00 PM',
  'Tomorrow · 9:00 AM – 11:00 AM',
];

export const BookProView: React.FC<BookProViewProps> = ({
  trades,
  technicians,
  addresses,
  onAddAddress,
  onCreateDispatch,
}) => {
  const [selectedTrade, setSelectedTrade] = useState<'all' | TradeId>('all');
  const [selectedTechId, setSelectedTechId] = useState<string>(technicians[0].id);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(addresses[0]?.id ?? '');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [arrivalWindow, setArrivalWindow] = useState(ARRIVAL_WINDOWS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card');

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('Austin, TX 78704');
  const [newGate, setNewGate] = useState('');
  const [bookingError, setBookingError] = useState<string | null>(null);

  const filteredTechs =
    selectedTrade === 'all' ? technicians : technicians.filter((t) => t.trade === selectedTrade);

  const selectedTech =
    technicians.find((t) => t.id === selectedTechId) ?? filteredTechs[0] ?? technicians[0];
  const selectedTradeInfo = trades.find((t) => t.id === selectedTech.trade);

  const handleSelectTrade = (trade: 'all' | TradeId) => {
    setSelectedTrade(trade);
    if (trade !== 'all') {
      const firstMatch = technicians.find((t) => t.trade === trade);
      if (firstMatch) setSelectedTechId(firstMatch.id);
    }
  };

  const handleSaveNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet.trim()) return;
    const created = onAddAddress({
      label: newLabel.trim() || 'Saved Property',
      street: newStreet.trim(),
      cityStateZip: newCity.trim() || 'Austin, TX 78704',
      gateCode: newGate.trim() || 'None',
      accessNotes: 'Pinned from Book a Pro address selector.',
      latLabel: '30.2519° N',
      lngLabel: '97.7512° W',
    });
    setSelectedAddressId(created.id);
    setNewLabel('');
    setNewStreet('');
    setNewGate('');
    setShowAddAddress(false);
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTitle.trim()) {
      setBookingError('Please enter a short summary of what needs repair.');
      return;
    }
    setBookingError(null);
    onCreateDispatch({
      title: issueTitle.trim(),
      description:
        issueDescription.trim() ||
        `Requested ${selectedTradeInfo?.shortLabel ?? selectedTech.trade} dispatch for ${issueTitle.trim()}.`,
      trade: selectedTech.trade,
      technicianId: selectedTech.id,
      addressId: selectedAddressId || addresses[0].id,
      scheduledFor: arrivalWindow.startsWith('Immediate') ? 'Immediate Dispatch' : arrivalWindow,
      paymentMethod,
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Pinned Home Address Bar */}
      <section className="rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[20px] text-light-secondary" aria-hidden="true">
              location_on
            </span>
            <div>
              <span className="font-title text-title-md text-light-on-surface block">
                Pinned Service Address
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant block">
                Pro arrival times and distance are calculated live from your selected pin.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddAddress((prev) => !prev)}
            className="px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-md text-light-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {showAddAddress ? 'Cancel' : '+ Pin New Address'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
          {addresses.map((addr) => {
            const active = addr.id === selectedAddressId;
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => setSelectedAddressId(addr.id)}
                className={`text-left rounded-sm border p-3 transition-colors cursor-pointer ${
                  active
                    ? 'border-light-primary bg-light-surface-container-low'
                    : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-light-on-surface">{addr.label}</span>
                  <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                    {active ? 'Pinned' : 'Select'}
                  </span>
                </div>
                <span className="font-body text-body-md text-light-on-surface block mt-0.5">{addr.street}</span>
                <span className="font-body text-body-sm text-light-on-surface-variant block">
                  {addr.cityStateZip} · Gate: <span className="font-mono">{addr.gateCode}</span>
                </span>
              </button>
            );
          })}
        </div>

        {showAddAddress && (
          <form onSubmit={handleSaveNewAddress} className="pt-gutter-sm border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-4 gap-gutter-sm items-end">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Label</span>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g. Rental Cottage"
                className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-md bg-light-surface-container-lowest"
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-label text-label-sm text-light-on-surface">Street Address</span>
              <input
                type="text"
                required
                value={newStreet}
                onChange={(e) => setNewStreet(e.target.value)}
                placeholder="2105 Barton Springs Rd"
                className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-md bg-light-surface-container-lowest"
              />
            </label>
            <div className="flex gap-2">
              <label className="flex flex-col gap-1 flex-1">
                <span className="font-label text-label-sm text-light-on-surface">Gate Code</span>
                <input
                  type="text"
                  value={newGate}
                  onChange={(e) => setNewGate(e.target.value)}
                  placeholder="#1234"
                  className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-md bg-light-surface-container-lowest w-full"
                />
              </label>
              <button
                type="submit"
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary text-label-md self-end cursor-pointer whitespace-nowrap shrink-0"
              >
                Save Pin
              </button>
            </div>
          </form>
        )}
      </section>

      {/* 6 Verified Trades Filter Strip */}
      <section aria-label="6 verified trades">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectTrade('all')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border font-label text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedTrade === 'all'
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            <span>All 6 Trades</span>
          </button>
          {trades.map((trade) => (
            <button
              key={trade.id}
              type="button"
              onClick={() => handleSelectTrade(trade.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border font-label text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedTrade === trade.id
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                {trade.icon}
              </span>
              <span>{trade.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Pro Roster + Dispatch Request Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 7 Cols: Vetted Neighborhood Pros */}
        <section aria-label="Available technicians" className="lg:col-span-7 flex flex-col gap-gutter-md">
          {filteredTechs.map((tech) => {
            const trade = trades.find((t) => t.id === tech.trade);
            const isSelected = tech.id === selectedTech.id;
            return (
              <div
                key={tech.id}
                onClick={() => setSelectedTechId(tech.id)}
                className={`rounded border p-gutter-md transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-light-surface-container-lowest border-light-primary ring-1 ring-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant hover:bg-light-surface-container-low/50'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                  <div className="flex items-start gap-gutter-md min-w-0 flex-1">
                    <TechAvatar tech={tech} size="lg" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-title text-title-md text-light-on-surface">{tech.name}</h3>
                        <span className="font-body text-body-sm text-light-secondary font-medium">
                          {trade?.shortLabel}
                        </span>
                        <span aria-hidden="true" className="text-light-outline-variant">·</span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          {tech.licenseNumber}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                        {tech.specialty}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-2">
                        {tech.bio}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0">
                    <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                      {tech.etaMinutes} min ETA
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {tech.distanceMiles.toFixed(1)} mi away
                    </span>
                  </div>
                </div>

                <div className="mt-gutter-md pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2 text-body-sm">
                  <div className="flex flex-wrap items-center gap-3 text-light-on-surface-variant tabular-nums">
                    <span className="font-medium text-light-on-surface">
                      {tech.rating} ★ ({tech.reviewCount} reviews)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{tech.completedJobs} verified jobs</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Diagnostic <strong className="font-mono text-light-on-surface">${tech.diagnosticFee}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTechId(tech.id);
                    }}
                    className={`px-3.5 py-1.5 rounded-sm font-label text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {isSelected ? 'Selected Pro' : 'Select Pro'}
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* Right 5 Cols: Dispatch Request Form */}
        <section className="lg:col-span-5 rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md sticky top-6">
          <div>
            <span className="font-mono text-mono-sm text-light-secondary">
              {selectedTradeInfo?.shortLabel} · {selectedTech.etaMinutes} min ETA
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface mt-0.5">
              Dispatch {selectedTech.name}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Upfront diagnostic fee of ${selectedTech.diagnosticFee} applies toward your flat-rate repair quote.
            </p>
          </div>

          <form onSubmit={handleSubmitBooking} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">What needs repair?</span>
              <input
                type="text"
                required
                value={issueTitle}
                onChange={(e) => setIssueTitle(e.target.value)}
                placeholder="e.g. Bathroom shower diverter won't switch"
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Symptoms & access details</span>
              <textarea
                rows={3}
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                placeholder="Describe leak location, breaker number, unit brand, or any helpful notes..."
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Arrival Window</span>
              <select
                value={arrivalWindow}
                onChange={(e) => setArrivalWindow(e.target.value)}
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                {ARRIVAL_WINDOWS.map((win) => (
                  <option key={win} value={win}>
                    {win}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Payment Preference</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'card', label: 'Card ••4829' },
                  { id: 'wallet', label: 'Wallet' },
                  { id: 'after_resolution', label: 'Pay After' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id as PaymentMethodType)}
                    className={`py-2 px-2 rounded-sm border font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                      paymentMethod === opt.id
                        ? 'border-light-primary bg-light-surface-container-low text-light-primary'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-sm bg-light-surface-container-low border border-light-outline-variant px-3 py-2.5 flex items-center justify-between text-body-sm">
              <span className="text-light-on-surface-variant">Typical flat-rate repair range</span>
              <span className="font-mono font-bold text-light-on-surface tabular-nums">
                {selectedTech.flatRateRange}
              </span>
            </div>

            {bookingError && (
              <p className="font-body text-body-sm text-light-on-error-container bg-light-error-container px-3 py-2 rounded-sm">
                {bookingError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors cursor-pointer"
            >
              Confirm & Dispatch {selectedTech.name}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
