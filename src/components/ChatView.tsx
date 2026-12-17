import React, { useState } from 'react';
import { ChatMessage, Dispatch, SavedAddress, Technician } from '../types';
import { TechAvatar } from './TechAvatar';

interface ChatViewProps {
  dispatches: Dispatch[];
  technicians: Technician[];
  addresses: SavedAddress[];
  messages: ChatMessage[];
  activeDispatchId: string;
  onSelectDispatch: (id: string) => void;
  onSendMessage: (dispatchId: string, text: string, attachmentLabel?: string) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  dispatches,
  technicians,
  addresses,
  messages,
  activeDispatchId,
  onSelectDispatch,
  onSendMessage,
}) => {
  const [draft, setDraft] = useState('');
  const [selectedPhotoPreset, setSelectedPhotoPreset] = useState<string | null>(null);

  const selectedDispatch =
    dispatches.find((d) => d.id === activeDispatchId) ?? dispatches[0];
  const selectedTech = technicians.find((t) => t.id === selectedDispatch?.technicianId);
  const selectedAddress = addresses.find((a) => a.id === selectedDispatch?.addressId);

  const threadMessages = messages.filter((m) => m.dispatchId === selectedDispatch?.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispatch) return;
    if (!draft.trim() && !selectedPhotoPreset) return;
    onSendMessage(
      selectedDispatch.id,
      draft.trim() || `Attached photo: ${selectedPhotoPreset}`,
      selectedPhotoPreset ?? undefined
    );
    setDraft('');
    setSelectedPhotoPreset(null);
  };

  const handleQuickShareGate = () => {
    if (!selectedDispatch || !selectedAddress) return;
    onSendMessage(
      selectedDispatch.id,
      `Gate code for ${selectedAddress.street}: ${selectedAddress.gateCode}. ${selectedAddress.accessNotes}`
    );
  };

  return (
    <div className="rounded bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
      {/* Left 4 Cols: Dispatch Threads */}
      <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-light-outline-variant bg-light-surface-container-low/50 flex flex-col">
        <div className="px-gutter-md py-gutter-md border-b border-light-outline-variant">
          <h2 className="font-headline text-title-lg text-light-on-surface">Direct Pro Chat</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Message technicians with gate codes, issue photos, or updates.
          </p>
        </div>

        <div className="divide-y divide-light-outline-variant overflow-y-auto flex-1">
          {dispatches.map((d) => {
            const tech = technicians.find((t) => t.id === d.technicianId);
            const lastMsg = [...messages].reverse().find((m) => m.dispatchId === d.id);
            const isActive = d.id === selectedDispatch?.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectDispatch(d.id)}
                className={`w-full text-left px-gutter-md py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-light-surface-container-lowest'
                    : 'hover:bg-light-surface-container-low'
                }`}
              >
                {tech && <TechAvatar tech={tech} size="sm" />}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-body-md font-semibold text-light-on-surface truncate">
                      {tech?.name ?? 'Assigned Pro'}
                    </span>
                    <span className="font-mono text-[11px] text-light-primary shrink-0">{d.id}</span>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant truncate block">
                    {d.title}
                  </span>
                  {lastMsg && (
                    <span className="font-body text-body-sm text-light-outline truncate block mt-0.5">
                      {lastMsg.sender === 'homeowner' ? 'You: ' : ''}
                      {lastMsg.text}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right 8 Cols: Active Conversation */}
      <section className="lg:col-span-8 flex flex-col justify-between">
        {selectedDispatch && selectedTech ? (
          <>
            {/* Thread Header */}
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <TechAvatar tech={selectedTech} size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-title text-title-md text-light-on-surface">{selectedTech.name}</span>
                    <span className="font-mono text-mono-sm text-light-secondary">
                      {selectedDispatch.status === 'active' && selectedDispatch.etaMinutes > 0
                        ? `ETA ${selectedDispatch.etaMinutes} min`
                        : selectedDispatch.scheduledFor}
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant truncate block">
                    {selectedDispatch.id} · {selectedDispatch.title}
                  </span>
                </div>
              </div>

              {selectedAddress && (
                <button
                  type="button"
                  onClick={handleQuickShareGate}
                  className="px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container text-label-md text-light-on-surface transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Send Gate Code ({selectedAddress.gateCode})
                </button>
              )}
            </div>

            {/* Message Feed */}
            <div className="p-gutter-lg flex-1 overflow-y-auto flex flex-col gap-3 max-h-[380px] bg-light-surface/40">
              {threadMessages.length === 0 ? (
                <div className="my-auto text-center py-8">
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    No messages yet for {selectedDispatch.id}. Send gate instructions or a photo below.
                  </p>
                </div>
              ) : (
                threadMessages.map((msg) => {
                  const isUser = msg.sender === 'homeowner';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[82%] ${isUser ? 'self-end items-end' : 'self-start items-start'}`}
                    >
                      <div
                        className={`rounded px-3.5 py-2.5 text-body-md ${
                          isUser
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                        }`}
                      >
                        {msg.attachmentLabel && (
                          <div
                            className={`mb-1.5 px-2.5 py-1.5 rounded-xs text-body-sm flex items-center gap-1.5 ${
                              isUser
                                ? 'bg-black/15 text-white'
                                : 'bg-light-surface-container-low text-light-on-surface-variant'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              photo_camera
                            </span>
                            <span>{msg.attachmentLabel}</span>
                          </div>
                        )}
                        <p>{msg.text}</p>
                      </div>
                      <span className="font-mono text-[11px] text-light-on-surface-variant mt-1">
                        {isUser ? 'You' : selectedTech.name.split(' ')[0]} · {msg.timestamp}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Composer & Quick Photo Presets */}
            <form onSubmit={handleSubmit} className="p-gutter-md border-t border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">Quick photo attach:</span>
                {['Under-sink valve photo', 'Breaker panel label', 'Unit model sticker'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSelectedPhotoPreset((prev) => (prev === preset ? null : preset))}
                    className={`px-2.5 py-1 rounded-sm border text-body-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedPhotoPreset === preset
                        ? 'border-light-secondary bg-light-secondary-container/40 text-light-on-surface font-medium'
                        : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${selectedTech.name}...`}
                  className="flex-1 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Send
                </button>
              </div>
            </form>
          </>
        ) : null}
      </section>
    </div>
  );
};
