import React, { useState } from 'react';
import {
  Dispatch,
  HomeownerReview,
  SupportTicket,
  Technician,
  TradeId,
} from '../types';

interface SupportReviewsViewProps {
  dispatches: Dispatch[];
  technicians: Technician[];
  reviews: HomeownerReview[];
  tickets: SupportTicket[];
  onSubmitReview: (dispatchId: string, rating: number, comment: string) => void;
  onCreateTicket: (ticket: {
    dispatchId?: string;
    subject: string;
    category: SupportTicket['category'];
    description: string;
  }) => void;
}

export const SupportReviewsView: React.FC<SupportReviewsViewProps> = ({
  dispatches,
  technicians,
  reviews,
  tickets,
  onSubmitReview,
  onCreateTicket,
}) => {
  const [tradeFilter, setTradeFilter] = useState<'all' | TradeId>('all');
  const [ticketDispatchId, setTicketDispatchId] = useState(dispatches[0]?.id ?? '');
  const [ticketCategory, setTicketCategory] =
    useState<SupportTicket['category']>('Warranty Claim');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [ticketSavedMsg, setTicketSavedMsg] = useState<string | null>(null);

  const [reviewDispatchId, setReviewDispatchId] = useState(
    dispatches.find((d) => d.status === 'resolved' && !d.userReview)?.id ?? ''
  );
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const warrantyJobs = dispatches.filter((d) => d.status === 'resolved' && d.warrantyUntil);
  const unreviewedResolved = dispatches.filter((d) => d.status === 'resolved' && !d.userReview);

  const filteredReviews =
    tradeFilter === 'all' ? reviews : reviews.filter((r) => r.trade === tradeFilter);

  const handleOpenWarrantyClaim = (d: Dispatch) => {
    setTicketDispatchId(d.id);
    setTicketCategory('Warranty Claim');
    setTicketSubject(`Warranty check for ${d.id}: ${d.title}`);
    setTicketDesc('Requesting a follow-up inspection under my 30-day SwiftFix Local workmanship warranty.');
    setTicketSavedMsg(null);
  };

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketDesc.trim()) return;
    onCreateTicket({
      dispatchId: ticketDispatchId || undefined,
      subject: ticketSubject.trim(),
      category: ticketCategory,
      description: ticketDesc.trim(),
    });
    setTicketSubject('');
    setTicketDesc('');
    setTicketSavedMsg('Support ticket opened — 24/7 Austin dispatch desk notified.');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewDispatchId || !reviewComment.trim()) return;
    onSubmitReview(reviewDispatchId, reviewRating, reviewComment.trim());
    setReviewComment('');
    setReviewDispatchId('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* 30-Day Warranty Records */}
      <section className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">30-Day Warranty Records</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Every resolved repair carries a 30-day parts and workmanship guarantee.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-success">
            {warrantyJobs.length} Active Warranties
          </span>
        </div>

        <div className="divide-y divide-light-outline-variant">
          {warrantyJobs.map((d) => {
            const tech = technicians.find((t) => t.id === d.technicianId);
            return (
              <div
                key={d.id}
                className="px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <div>
                  <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant">
                    <span className="font-mono font-bold text-light-primary">{d.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tech?.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-success font-medium">Covered through {d.warrantyUntil}</span>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface mt-0.5">{d.title}</h3>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenWarrantyClaim(d)}
                  className="px-3.5 py-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container font-label text-label-md text-light-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Claim Warranty Dispatch
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Two-Column: 24/7 Support Tickets & Verified Homeowner Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 6 Cols: 24/7 Support Ticket Desk */}
        <section className="lg:col-span-6 rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">24/7 Support Tickets</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Open a ticket anytime for billing adjustments, arrival delays, or warranty follow-ups.
            </p>
          </div>

          <form onSubmit={handleTicketSubmit} className="flex flex-col gap-gutter-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Category</span>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value as SupportTicket['category'])}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-md bg-light-surface-container-lowest"
                >
                  <option value="Warranty Claim">Warranty Claim</option>
                  <option value="Arrival & Dispatch">Arrival & Dispatch</option>
                  <option value="Billing & Quote">Billing & Quote</option>
                  <option value="Account & Address">Account & Address</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface">Related Dispatch</span>
                <select
                  value={ticketDispatchId}
                  onChange={(e) => setTicketDispatchId(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-md bg-light-surface-container-lowest"
                >
                  <option value="">General Account Question</option>
                  {dispatches.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.id} — {d.title.slice(0, 28)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Subject</span>
              <input
                type="text"
                required
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="Briefly describe how we can help"
                className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-md bg-light-surface-container-lowest"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface">Details</span>
              <textarea
                rows={3}
                required
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                placeholder="Share dispatch details or what occurred..."
                className="rounded-sm border border-light-outline-variant px-3 py-2 text-body-md bg-light-surface-container-lowest"
              />
            </label>

            {ticketSavedMsg && (
              <p className="font-body text-body-sm text-on-success-container bg-success-container px-3 py-2 rounded-sm">
                {ticketSavedMsg}
              </p>
            )}

            <button
              type="submit"
              className="py-2 px-4 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors cursor-pointer self-start"
            >
              Open Support Ticket
            </button>
          </form>

          {/* Existing Tickets */}
          <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-2.5">
            <span className="font-label text-label-md text-light-on-surface">Your Ticket History</span>
            {tickets.map((t) => (
              <div
                key={t.id}
                className="rounded-sm border border-light-outline-variant bg-light-surface-container-low p-3"
              >
                <div className="flex items-center justify-between gap-2 text-body-sm">
                  <span className="font-mono font-bold text-light-primary">
                    {t.id} {t.dispatchId ? `· ${t.dispatchId}` : ''}
                  </span>
                  <span
                    className={`font-semibold ${
                      t.status === 'Resolved' ? 'text-success' : 'text-light-secondary'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <div className="font-title text-body-md font-semibold text-light-on-surface mt-0.5">
                  {t.subject}
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">{t.lastUpdate}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Right 6 Cols: Verified Homeowner Reviews */}
        <section className="lg:col-span-6 rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">Verified Homeowner Reviews</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                4.9 ★ average across 1,420 completed local dispatches.
              </p>
            </div>
            <select
              aria-label="Filter reviews by trade"
              value={tradeFilter}
              onChange={(e) => setTradeFilter(e.target.value as 'all' | TradeId)}
              className="rounded-sm border border-light-outline-variant px-3 py-1.5 text-body-sm bg-light-surface-container-lowest"
            >
              <option value="all">All Trades</option>
              <option value="plumbing">Plumbing</option>
              <option value="electrical">Electrical</option>
              <option value="hvac">AC & HVAC</option>
              <option value="carpentry">Carpentry</option>
              <option value="appliances">Appliances</option>
            </select>
          </div>

          {unreviewedResolved.length > 0 && (
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-sm bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-2.5"
            >
              <span className="font-label text-label-md text-light-on-surface">
                Rate a Completed Repair
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={reviewDispatchId}
                  onChange={(e) => setReviewDispatchId(e.target.value)}
                  className="rounded-sm border border-light-outline-variant px-2.5 py-1.5 text-body-sm bg-light-surface-container-lowest"
                >
                  <option value="">Select completed job...</option>
                  {unreviewedResolved.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.id} — {d.title.slice(0, 26)}
                    </option>
                  ))}
                </select>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="rounded-sm border border-light-outline-variant px-2.5 py-1.5 text-body-sm bg-light-surface-container-lowest"
                >
                  <option value={5}>5 ★ — Exceptional</option>
                  <option value={4}>4 ★ — Solid work</option>
                  <option value={3}>3 ★ — Satisfactory</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the repair went..."
                  className="flex-1 rounded-sm border border-light-outline-variant px-3 py-1.5 text-body-sm bg-light-surface-container-lowest"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-sm bg-light-secondary text-light-on-secondary text-label-md cursor-pointer whitespace-nowrap shrink-0"
                >
                  Post Review
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-light-outline-variant">
            {filteredReviews.map((rev) => {
              const tech = technicians.find((t) => t.id === rev.technicianId);
              return (
                <article key={rev.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-body-sm">
                    <div className="text-light-on-surface font-semibold">
                      {rev.homeownerName} · <span className="font-normal text-light-on-surface-variant">{rev.neighborhood}</span>
                    </div>
                    <span className="font-mono text-light-primary tabular-nums">{rev.rating}.0 ★</span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface mt-1">{rev.comment}</p>
                  <div className="text-body-sm text-light-on-surface-variant mt-1 flex items-center gap-2">
                    <span>Pro: {tech?.name}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{rev.verifiedJobId}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rev.date}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
