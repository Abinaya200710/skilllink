import React, { useState } from 'react';
import {
  ChatMessage,
  Dispatch,
  HomeownerReview,
  PaymentMethod,
  PaymentMethodType,
  SavedAddress,
  SupportTicket,
  Technician,
  TradeId,
  TradeInfo,
  UserProfile,
} from '../types';
import { BookProView } from './BookProView';
import { ChatView } from './ChatView';
import { OverviewView } from './OverviewView';
import { PaymentsView } from './PaymentsView';
import { SupportReviewsView } from './SupportReviewsView';

export type DashboardTab = 'overview' | 'book' | 'chat' | 'payments' | 'support';

interface DashboardShellProps {
  user: UserProfile;
  dispatches: Dispatch[];
  technicians: Technician[];
  trades: TradeInfo[];
  addresses: SavedAddress[];
  messages: ChatMessage[];
  paymentMethods: PaymentMethod[];
  reviews: HomeownerReview[];
  tickets: SupportTicket[];
  onSignOut: () => void;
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
  onAdvanceMilestone: (dispatchId: string) => void;
  onRefreshEta: (dispatchId: string) => void;
  onApproveQuote: (dispatchId: string) => void;
  onPayDispatch: (dispatchId: string) => void;
  onSetDefaultPayment: (id: string) => void;
  onTopUpWallet: (amount: number) => void;
  onSendMessage: (dispatchId: string, text: string, attachmentLabel?: string) => void;
  onSubmitReview: (dispatchId: string, rating: number, comment: string) => void;
  onCreateTicket: (ticket: {
    dispatchId?: string;
    subject: string;
    category: SupportTicket['category'];
    description: string;
  }) => void;
}

const NAV_ITEMS: { id: DashboardTab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Dispatch Overview', icon: 'dashboard' },
  { id: 'book', label: 'Book a Pro', icon: 'handyman' },
  { id: 'chat', label: 'Direct Pro Chat', icon: 'chat' },
  { id: 'payments', label: 'Payments & Quotes', icon: 'credit_card' },
  { id: 'support', label: 'Warranty & Support', icon: 'support_agent' },
];

export const DashboardShell: React.FC<DashboardShellProps> = ({
  user,
  dispatches,
  technicians,
  trades,
  addresses,
  messages,
  paymentMethods,
  reviews,
  tickets,
  onSignOut,
  onAddAddress,
  onCreateDispatch,
  onAdvanceMilestone,
  onRefreshEta,
  onApproveQuote,
  onPayDispatch,
  onSetDefaultPayment,
  onTopUpWallet,
  onSendMessage,
  onSubmitReview,
  onCreateTicket,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [selectedDispatchId, setSelectedDispatchId] = useState<string>(
    dispatches.find((d) => d.status === 'active')?.id ?? dispatches[0]?.id ?? ''
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];
  const primaryAddress = addresses[0];

  const handleOpenChat = (dispatchId: string) => {
    setSelectedDispatchId(dispatchId);
    setActiveTab('chat');
  };

  const handleShareGateCode = (dispatchId: string, gateCode: string) => {
    onSendMessage(dispatchId, `Shared saved gate code: ${gateCode}`);
  };

  const handleBookSuccess = (payload: {
    title: string;
    description: string;
    trade: TradeId;
    technicianId: string;
    addressId: string;
    scheduledFor: string;
    paymentMethod: PaymentMethodType;
  }) => {
    const created = onCreateDispatch(payload);
    setSelectedDispatchId(created.id);
    setActiveTab('overview');
    return created;
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex">
      {/* Desktop Sidebar (256px) */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-light-outline-variant bg-light-surface-container-lowest p-gutter-md">
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand Lockup */}
          <div className="flex items-center gap-3 px-2 pt-1">
            <div className="w-9 h-9 rounded-sm bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                home_repair_service
              </span>
            </div>
            <div className="min-w-0">
              <span className="font-headline text-title-md text-light-on-surface block truncate">
                SwiftFix Local
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant block truncate">
                Homeowner Dispatch
              </span>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Dashboard navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-sm font-label text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-light-surface-container text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Homeowner Account Footer */}
        <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-2">
          <div className="px-2">
            <span className="font-title text-body-md font-semibold text-light-on-surface block truncate">
              {user.name}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant block truncate">
              {primaryAddress?.street ?? user.email}
            </span>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center gap-2 px-3 py-2 rounded-sm text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb trail left + 1 primary CTA right */}
        <header className="border-b border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-1.5 rounded-sm border border-light-outline-variant text-light-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>

            <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant truncate">
              <span className="font-headline text-title-md text-light-on-surface whitespace-nowrap">
                SwiftFix Local
              </span>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-light-on-surface whitespace-nowrap">{activeNav.label}</span>
              {primaryAddress && (
                <>
                  <span aria-hidden="true" className="hidden md:inline">·</span>
                  <span className="hidden md:inline truncate">{primaryAddress.street}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeTab !== 'book' && (
              <button
                type="button"
                onClick={() => setActiveTab('book')}
                className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                + Book a Pro
              </button>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="lg:hidden px-3 py-2 rounded-sm border border-light-outline-variant font-label text-label-md text-light-on-surface whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Mobile Drawer Nav */}
        {mobileMenuOpen && (
          <nav className="lg:hidden border-b border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-3 flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2 rounded-sm font-label text-label-md cursor-pointer whitespace-nowrap ${
                  activeTab === item.id
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}

        {/* Active Viewport */}
        <main className="flex-1 p-gutter-lg lg:p-gutter-xl max-w-[1240px] w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewView
              dispatches={dispatches}
              technicians={technicians}
              trades={trades}
              addresses={addresses}
              selectedDispatchId={selectedDispatchId}
              onSelectDispatch={setSelectedDispatchId}
              onAdvanceMilestone={onAdvanceMilestone}
              onRefreshEta={onRefreshEta}
              onApproveQuote={onApproveQuote}
              onOpenChat={handleOpenChat}
              onShareGateCode={handleShareGateCode}
              onNavigateBook={() => setActiveTab('book')}
              onNavigatePayments={() => setActiveTab('payments')}
            />
          )}

          {activeTab === 'book' && (
            <BookProView
              trades={trades}
              technicians={technicians}
              addresses={addresses}
              onAddAddress={onAddAddress}
              onCreateDispatch={handleBookSuccess}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView
              dispatches={dispatches}
              technicians={technicians}
              addresses={addresses}
              messages={messages}
              activeDispatchId={selectedDispatchId}
              onSelectDispatch={setSelectedDispatchId}
              onSendMessage={onSendMessage}
            />
          )}

          {activeTab === 'payments' && (
            <PaymentsView
              user={user}
              dispatches={dispatches}
              technicians={technicians}
              paymentMethods={paymentMethods}
              onSetDefaultPayment={onSetDefaultPayment}
              onTopUpWallet={onTopUpWallet}
              onApproveQuote={onApproveQuote}
              onPayDispatch={onPayDispatch}
            />
          )}

          {activeTab === 'support' && (
            <SupportReviewsView
              dispatches={dispatches}
              technicians={technicians}
              reviews={reviews}
              tickets={tickets}
              onSubmitReview={onSubmitReview}
              onCreateTicket={onCreateTicket}
            />
          )}
        </main>
      </div>
    </div>
  );
};
