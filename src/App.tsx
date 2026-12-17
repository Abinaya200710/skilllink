import { useEffect, useState } from 'react';
import { DashboardShell } from './components/DashboardShell';
import { SignInView } from './components/SignInView';
import {
  INITIAL_ADDRESSES,
  INITIAL_DISPATCHES,
  INITIAL_MESSAGES,
  INITIAL_PAYMENT_METHODS,
  INITIAL_REVIEWS,
  INITIAL_TICKETS,
  INITIAL_USER,
  TECHNICIANS,
  TRADES,
} from './data/seedData';
import {
  ChatMessage,
  Dispatch,
  DispatchStepIndex,
  HomeownerReview,
  PaymentMethod,
  PaymentMethodType,
  SavedAddress,
  SupportTicket,
  TradeId,
  UserProfile,
} from './types';

const STORAGE_KEY = 'swiftfix_local_state_v1';

interface PersistedState {
  isAuthenticated: boolean;
  user: UserProfile;
  dispatches: Dispatch[];
  addresses: SavedAddress[];
  messages: ChatMessage[];
  paymentMethods: PaymentMethod[];
  reviews: HomeownerReview[];
  tickets: SupportTicket[];
}

function loadInitialState(): PersistedState {
  const fallback: PersistedState = {
    isAuthenticated: false,
    user: INITIAL_USER,
    dispatches: INITIAL_DISPATCHES,
    addresses: INITIAL_ADDRESSES,
    messages: INITIAL_MESSAGES,
    paymentMethods: INITIAL_PAYMENT_METHODS,
    reviews: INITIAL_REVIEWS,
    tickets: INITIAL_TICKETS,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      isAuthenticated: Boolean(parsed.isAuthenticated),
      user: parsed.user ?? fallback.user,
      dispatches: parsed.dispatches?.length ? parsed.dispatches : fallback.dispatches,
      addresses: parsed.addresses?.length ? parsed.addresses : fallback.addresses,
      messages: parsed.messages ?? fallback.messages,
      paymentMethods: parsed.paymentMethods?.length ? parsed.paymentMethods : fallback.paymentMethods,
      reviews: parsed.reviews?.length ? parsed.reviews : fallback.reviews,
      tickets: parsed.tickets ?? fallback.tickets,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [isAuthenticated, setIsAuthenticated] = useState(initial.isAuthenticated);
  const [rememberSession, setRememberSession] = useState(true);
  const [user, setUser] = useState<UserProfile>(initial.user);
  const [dispatches, setDispatches] = useState<Dispatch[]>(initial.dispatches);
  const [addresses, setAddresses] = useState<SavedAddress[]>(initial.addresses);
  const [messages, setMessages] = useState<ChatMessage[]>(initial.messages);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(initial.paymentMethods);
  const [reviews, setReviews] = useState<HomeownerReview[]>(initial.reviews);
  const [tickets, setTickets] = useState<SupportTicket[]>(initial.tickets);

  useEffect(() => {
    const payload = JSON.stringify({
      isAuthenticated,
      user,
      dispatches,
      addresses,
      messages,
      paymentMethods,
      reviews,
      tickets,
    });
    try {
      if (rememberSession) {
        localStorage.setItem(STORAGE_KEY, payload);
        sessionStorage.removeItem(STORAGE_KEY);
      } else {
        sessionStorage.setItem(STORAGE_KEY, payload);
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [
    isAuthenticated,
    rememberSession,
    user,
    dispatches,
    addresses,
    messages,
    paymentMethods,
    reviews,
    tickets,
  ]);

  const handleAuthenticate = (
    profile: Partial<UserProfile>,
    remember: boolean,
    initialAddress?: string
  ) => {
    setRememberSession(remember);
    setUser((prev) => ({
      ...prev,
      ...profile,
    }));
    if (initialAddress) {
      setAddresses((prev) => [
        {
          id: `addr-${Date.now()}`,
          label: 'Home Address',
          street: initialAddress,
          cityStateZip: 'Austin, TX',
          gateCode: 'None',
          accessNotes: 'Added during registration.',
          latLabel: '30.2672° N',
          lngLabel: '97.7431° W',
          isDefault: true,
        },
        ...prev.map((a) => ({ ...a, isDefault: false })),
      ]);
    }
    setIsAuthenticated(true);
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
  };

  const handleAddAddress = (addr: Omit<SavedAddress, 'id' | 'isDefault'>): SavedAddress => {
    const created: SavedAddress = {
      ...addr,
      id: `addr-${Date.now()}`,
      isDefault: false,
    };
    setAddresses((prev) => [...prev, created]);
    return created;
  };

  const handleCreateDispatch = (payload: {
    title: string;
    description: string;
    trade: TradeId;
    technicianId: string;
    addressId: string;
    scheduledFor: string;
    paymentMethod: PaymentMethodType;
  }): Dispatch => {
    const tech = TECHNICIANS.find((t) => t.id === payload.technicianId) ?? TECHNICIANS[0];
    const isImmediate = payload.scheduledFor === 'Immediate Dispatch';
    const nextNumber = 4822 + dispatches.length;
    const diagnostic = tech.diagnosticFee;
    const laborAndParts = 95;
    const created: Dispatch = {
      id: `SF-${nextNumber}`,
      title: payload.title,
      description: payload.description,
      trade: payload.trade,
      technicianId: tech.id,
      addressId: payload.addressId,
      status: isImmediate ? 'active' : 'scheduled',
      milestoneStep: isImmediate ? 1 : 0,
      etaMinutes: isImmediate ? tech.etaMinutes : 0,
      distanceMiles: tech.distanceMiles,
      routeProgress: isImmediate ? 32 : 0,
      createdAt: 'Just now',
      scheduledFor: payload.scheduledFor,
      paymentMethod: payload.paymentMethod,
      quote: {
        diagnosticFee: diagnostic,
        laborAndParts,
        total: diagnostic + laborAndParts,
        lineItems: [
          { label: 'Upfront diagnostic & inspection', amount: diagnostic },
          { label: 'Estimated flat-rate parts & labor', amount: laborAndParts },
        ],
        approved: false,
      },
      paid: false,
    };

    setDispatches((prev) => [created, ...prev]);
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        dispatchId: created.id,
        sender: 'technician',
        text: `Hi ${user.name.split(' ')[0]}, I received your ${payload.title.toLowerCase()} dispatch (${created.id}). ${
          isImmediate
            ? `Heading your way now — current ETA is ${tech.etaMinutes} minutes.`
            : `Confirmed for ${payload.scheduledFor}.`
        }`,
        timestamp: 'Just now',
      },
    ]);
    return created;
  };

  const handleAdvanceMilestone = (dispatchId: string) => {
    setDispatches((prev) =>
      prev.map((d) => {
        if (d.id !== dispatchId) return d;
        const nextStep = Math.min(3, d.milestoneStep + 1) as DispatchStepIndex;
        const isNowResolved = nextStep === 3;
        const warrantyDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        });
        return {
          ...d,
          milestoneStep: nextStep,
          status: isNowResolved ? 'resolved' : 'active',
          etaMinutes: nextStep >= 2 ? 0 : Math.max(2, d.etaMinutes - 5),
          distanceMiles: nextStep >= 2 ? 0 : Math.max(0.2, Number((d.distanceMiles - 0.6).toFixed(1))),
          routeProgress: nextStep >= 2 ? 100 : Math.min(92, d.routeProgress + 24),
          quote: isNowResolved ? { ...d.quote, approved: true } : d.quote,
          paid: isNowResolved ? true : d.paid,
          warrantyUntil: isNowResolved ? warrantyDate : d.warrantyUntil,
        };
      })
    );
  };

  const handleRefreshEta = (dispatchId: string) => {
    setDispatches((prev) =>
      prev.map((d) => {
        if (d.id !== dispatchId || d.status !== 'active') return d;
        const nextEta = Math.max(2, d.etaMinutes - 3);
        const nextDistance = Math.max(0.2, Number((d.distanceMiles - 0.3).toFixed(1)));
        const nextProgress = Math.min(95, d.routeProgress + 12);
        return {
          ...d,
          etaMinutes: nextEta,
          distanceMiles: nextDistance,
          routeProgress: nextProgress,
        };
      })
    );
  };

  const handleApproveQuote = (dispatchId: string) => {
    setDispatches((prev) =>
      prev.map((d) =>
        d.id === dispatchId
          ? {
              ...d,
              milestoneStep: Math.max(d.milestoneStep, 2) as DispatchStepIndex,
              quote: { ...d.quote, approved: true },
            }
          : d
      )
    );
  };

  const handlePayDispatch = (dispatchId: string) => {
    const target = dispatches.find((d) => d.id === dispatchId);
    if (!target || target.paid) return;
    const defaultPm = paymentMethods.find((p) => p.isDefault);
    if (defaultPm?.type === 'wallet' && user.walletBalance >= target.quote.total) {
      setUser((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - target.quote.total).toFixed(2)),
      }));
    }
    setDispatches((prev) =>
      prev.map((d) =>
        d.id === dispatchId
          ? {
              ...d,
              paid: true,
              paymentMethod: defaultPm?.type ?? d.paymentMethod,
              quote: { ...d.quote, approved: true },
            }
          : d
      )
    );
  };

  const handleSetDefaultPayment = (id: string) => {
    setPaymentMethods((prev) => prev.map((pm) => ({ ...pm, isDefault: pm.id === id })));
  };

  const handleTopUpWallet = (amount: number) => {
    setUser((prev) => ({
      ...prev,
      walletBalance: Number((prev.walletBalance + amount).toFixed(2)),
    }));
  };

  const handleSendMessage = (dispatchId: string, text: string, attachmentLabel?: string) => {
    const timestamp = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      dispatchId,
      sender: 'homeowner',
      text,
      timestamp,
      attachmentLabel,
    };
    setMessages((prev) => [...prev, newMsg]);

    // Contextual technician acknowledgment
    const dispatch = dispatches.find((d) => d.id === dispatchId);
    const tech = TECHNICIANS.find((t) => t.id === dispatch?.technicianId);
    if (tech) {
      window.setTimeout(() => {
        const replyText = text.toLowerCase().includes('gate')
          ? `Got the gate code — thank you! Pulling onto your street shortly.`
          : attachmentLabel
            ? `Received the ${attachmentLabel.toLowerCase()}. That helps a ton — I have the right replacement part on the truck.`
            : `Received, ${user.name.split(' ')[0]}! I will update you right as I arrive at the door.`;
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-reply-${Date.now()}`,
            dispatchId,
            sender: 'technician',
            text: replyText,
            timestamp: 'Just now',
          },
        ]);
      }, 650);
    }
  };

  const handleSubmitReview = (dispatchId: string, rating: number, comment: string) => {
    const target = dispatches.find((d) => d.id === dispatchId);
    if (!target) return;
    setDispatches((prev) =>
      prev.map((d) => (d.id === dispatchId ? { ...d, userRating: rating, userReview: comment } : d))
    );
    const newReview: HomeownerReview = {
      id: `rev-${Date.now()}`,
      technicianId: target.technicianId,
      homeownerName: user.name,
      neighborhood: 'South Congress',
      trade: target.trade,
      rating,
      date: 'Today',
      comment,
      verifiedJobId: target.id,
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  const handleCreateTicket = (ticket: {
    dispatchId?: string;
    subject: string;
    category: SupportTicket['category'];
    description: string;
  }) => {
    const created: SupportTicket = {
      id: `TKT-${1043 + tickets.length}`,
      dispatchId: ticket.dispatchId,
      subject: ticket.subject,
      category: ticket.category,
      description: ticket.description,
      status: 'Open',
      createdAt: 'Just now',
      lastUpdate: 'Assigned to Austin 24/7 Homeowner Support Desk.',
    };
    setTickets((prev) => [created, ...prev]);
  };

  if (!isAuthenticated) {
    return <SignInView onAuthenticate={handleAuthenticate} />;
  }

  return (
    <DashboardShell
      user={user}
      dispatches={dispatches}
      technicians={TECHNICIANS}
      trades={TRADES}
      addresses={addresses}
      messages={messages}
      paymentMethods={paymentMethods}
      reviews={reviews}
      tickets={tickets}
      onSignOut={handleSignOut}
      onAddAddress={handleAddAddress}
      onCreateDispatch={handleCreateDispatch}
      onAdvanceMilestone={handleAdvanceMilestone}
      onRefreshEta={handleRefreshEta}
      onApproveQuote={handleApproveQuote}
      onPayDispatch={handlePayDispatch}
      onSetDefaultPayment={handleSetDefaultPayment}
      onTopUpWallet={handleTopUpWallet}
      onSendMessage={handleSendMessage}
      onSubmitReview={handleSubmitReview}
      onCreateTicket={handleCreateTicket}
    />
  );
}
