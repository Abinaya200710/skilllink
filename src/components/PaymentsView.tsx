import React from 'react';
import { Dispatch, PaymentMethod, Technician, UserProfile } from '../types';

interface PaymentsViewProps {
  user: UserProfile;
  dispatches: Dispatch[];
  technicians: Technician[];
  paymentMethods: PaymentMethod[];
  onSetDefaultPayment: (id: string) => void;
  onTopUpWallet: (amount: number) => void;
  onApproveQuote: (dispatchId: string) => void;
  onPayDispatch: (dispatchId: string) => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = ({
  user,
  dispatches,
  technicians,
  paymentMethods,
  onSetDefaultPayment,
  onTopUpWallet,
  onApproveQuote,
  onPayDispatch,
}) => {
  const unpaidDispatches = dispatches.filter((d) => !d.paid);
  const paidDispatches = dispatches.filter((d) => d.paid);
  const totalDue = unpaidDispatches.reduce((acc, d) => acc + d.quote.total, 0);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Top Wallet & Payment Method Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <div className="lg:col-span-4 rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div>
            <span className="font-body text-body-sm text-light-on-surface-variant block">SwiftFix Wallet Credit</span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums block mt-1">
              ${user.walletBalance.toFixed(2)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant block mt-1">
              Pending quotes & invoices: <strong className="font-mono text-light-on-surface">${totalDue.toFixed(2)}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onTopUpWallet(50)}
            className="w-full py-2 px-4 rounded-sm border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container font-label text-label-lg text-light-on-surface transition-colors cursor-pointer"
          >
            + Add $50.00 Wallet Credit
          </button>
        </div>

        <div className="lg:col-span-8 rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">Flexible Payment Options</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pay upfront flat-rate quotes via card, wallet credit, or pay only after 4-step repair resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
            {paymentMethods.map((pm) => {
              const detailText =
                pm.type === 'wallet'
                  ? `$${user.walletBalance.toFixed(2)} available credit · Instant settlement`
                  : pm.detail;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => onSetDefaultPayment(pm.id)}
                  className={`text-left rounded-sm border p-3.5 flex flex-col justify-between gap-2 transition-colors cursor-pointer ${
                    pm.isDefault
                      ? 'border-light-primary bg-light-surface-container-low'
                      : 'border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-body-md font-semibold text-light-on-surface">{pm.label}</span>
                    <span className="font-mono text-[11px] text-light-primary shrink-0">
                      {pm.isDefault ? 'Default' : 'Set'}
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant">{detailText}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Open Quotes & Pending Invoices */}
      <section className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant">
          <h2 className="font-headline text-title-lg text-light-on-surface">Upfront Flat-Rate Quotes</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Review itemized parts and labor before approving or settling payment.
          </p>
        </div>

        {unpaidDispatches.length === 0 ? (
          <div className="p-gutter-lg text-body-md text-light-on-surface-variant">
            All active dispatches are settled. New flat-rate quotes will appear here automatically.
          </div>
        ) : (
          <div className="divide-y divide-light-outline-variant">
            {unpaidDispatches.map((d) => {
              const tech = technicians.find((t) => t.id === d.technicianId);
              return (
                <div key={d.id} className="p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                    <div>
                      <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant">
                        <span className="font-mono font-bold text-light-primary">{d.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tech?.name}</span>
                        <span aria-hidden="true">·</span>
                        <span>{d.scheduledFor}</span>
                      </div>
                      <h3 className="font-title text-title-md text-light-on-surface mt-0.5">{d.title}</h3>
                    </div>

                    <div className="text-right">
                      <span className="font-mono text-headline-md text-light-on-surface tabular-nums block">
                        ${d.quote.total.toFixed(2)}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {d.quote.approved ? 'Quote approved · Unpaid' : 'Pending homeowner approval'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-sm bg-light-surface-container-low border border-light-outline-variant divide-y divide-light-outline-variant">
                    {d.quote.lineItems.map((item) => (
                      <div key={item.label} className="px-3.5 py-2 flex items-center justify-between text-body-sm">
                        <span className="text-light-on-surface">{item.label}</span>
                        <span className="font-mono text-light-on-surface tabular-nums">${item.amount.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {!d.quote.approved && (
                      <button
                        type="button"
                        onClick={() => onApproveQuote(d.id)}
                        className="px-4 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-label-lg text-light-on-surface transition-colors cursor-pointer"
                      >
                        Approve Quote
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onPayDispatch(d.id)}
                      className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors cursor-pointer"
                    >
                      Pay ${d.quote.total.toFixed(2)} Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Paid Receipts */}
      <section className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant">
          <h2 className="font-headline text-title-lg text-light-on-surface">Settled Receipts</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-label-md text-light-on-surface-variant">
                <th className="py-2.5 px-gutter-lg font-semibold">Invoice</th>
                <th className="py-2.5 px-gutter-md font-semibold">Repair</th>
                <th className="py-2.5 px-gutter-md font-semibold">Pro</th>
                <th className="py-2.5 px-gutter-md font-semibold">Method</th>
                <th className="py-2.5 px-gutter-lg font-semibold text-right">Amount Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-body-md">
              {paidDispatches.map((d) => {
                const tech = technicians.find((t) => t.id === d.technicianId);
                return (
                  <tr key={d.id}>
                    <td className="py-3 px-gutter-lg font-mono text-mono-sm font-bold text-light-primary">{d.id}</td>
                    <td className="py-3 px-gutter-md text-light-on-surface">{d.title}</td>
                    <td className="py-3 px-gutter-md text-light-on-surface-variant">{tech?.name}</td>
                    <td className="py-3 px-gutter-md text-light-on-surface-variant capitalize">
                      {d.paymentMethod.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-gutter-lg text-right font-mono text-mono-sm font-bold text-success tabular-nums">
                      ${d.quote.total.toFixed(2)} · Paid
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
