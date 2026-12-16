import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  Clock,
  LayoutDashboard,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AgencyActionName,
  AgencyActionResult,
  PersistedCorpState,
} from '../core/types.ts';

export type TelemetryTabId = 'overview' | 'approvals' | 'pipeline';

export interface IstShiftWindow {
  id: string;
  timeLabel: string;
  shortName: string;
  startMinutes: number;
  endMinutes: number;
}

export const IST_OFFICE_SHIFTS: readonly IstShiftWindow[] = [
  { id: 'COMPANY_OPEN_HEALTH', timeLabel: '09:00', shortName: 'Open & Health', startMinutes: 9 * 60, endMinutes: 9 * 60 + 30 },
  { id: 'VED_MORNING_CALL', timeLabel: '09:30', shortName: 'Vedika Morning', startMinutes: 9 * 60 + 30, endMinutes: 10 * 60 },
  { id: 'PROSPECT_DISCOVERY', timeLabel: '10:00', shortName: 'Discovery', startMinutes: 10 * 60, endMinutes: 13 * 60 },
  { id: 'OUTREACH_AND_FOLLOWUPS', timeLabel: '13:00', shortName: 'Outreach', startMinutes: 13 * 60, endMinutes: 15 * 60 },
  { id: 'STUDIO_BUILD_QA', timeLabel: '15:00', shortName: 'Studio QA', startMinutes: 15 * 60, endMinutes: 18 * 60 },
  { id: 'PAYMENT_AND_DELIVERY', timeLabel: '18:00', shortName: 'Delivery', startMinutes: 18 * 60, endMinutes: 20 * 60 + 30 },
  { id: 'VED_EOD_REPORT', timeLabel: '20:30', shortName: 'Vedika EOD', startMinutes: 20 * 60 + 30, endMinutes: 21 * 60 + 30 },
];

export function getCurrentIstShiftSummary(now = new Date()): {
  istTimeStr: string;
  activeSlotIndex: number;
  badgeText: string;
  completedSlots: number;
} {
  // Compute deterministic UTC+5:30 IST clock without locale/runtime drift
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
  const ist = new Date(utcMs + 330 * 60_000);
  const hh = ist.getHours();
  const mm = ist.getMinutes();
  const totalMin = hh * 60 + mm;
  const istTimeStr = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} IST`;

  let activeSlotIndex = -1;
  let completedSlots = 0;

  IST_OFFICE_SHIFTS.forEach((slot, idx) => {
    if (totalMin >= slot.startMinutes && totalMin < slot.endMinutes) {
      activeSlotIndex = idx;
    } else if (totalMin >= slot.endMinutes) {
      completedSlots += 1;
    }
  });

  const activeSlot = activeSlotIndex >= 0 ? IST_OFFICE_SHIFTS[activeSlotIndex] : null;
  const badgeText = activeSlot
    ? `${activeSlot.timeLabel} ${activeSlot.shortName}`
    : totalMin < 9 * 60
      ? 'Pre-Shift'
      : 'After-Hours';

  return {
    istTimeStr,
    activeSlotIndex,
    badgeText,
    completedSlots,
  };
}

interface TelemetryShiftSheetProps {
  open: boolean;
  initialTab?: TelemetryTabId;
  state: PersistedCorpState;
  auditValid: boolean;
  busy: boolean;
  onClose: () => void;
  onDecideApproval: (
    ticketId: string,
    decision: 'APPROVED' | 'REJECTED',
    note?: string,
  ) => Promise<void>;
  onRunDealAction: (
    dealId: string,
    action: AgencyActionName,
  ) => Promise<AgencyActionResult | null>;
  onOpenControlCenter: (tab?: 'overview' | 'approvals' | 'objectives' | 'security' | 'growth') => void;
}

export function TelemetryShiftSheet({
  open,
  initialTab = 'overview',
  state,
  auditValid,
  busy,
  onClose,
  onDecideApproval,
  onRunDealAction,
  onOpenControlCenter,
}: TelemetryShiftSheetProps) {
  const [activeTab, setActiveTab] = useState<TelemetryTabId>(initialTab);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [clockTick, setClockTick] = useState(() => Date.now());

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setFeedback(null);
      setClockTick(Date.now());
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const timer = window.setInterval(() => setClockTick(Date.now()), 30_000);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearInterval(timer);
    };
  }, [open, onClose]);

  const shiftInfo = useMemo(() => getCurrentIstShiftSummary(new Date(clockTick)), [clockTick]);

  const pendingApprovals = useMemo(
    () => state.approvals.filter((a) => a.status === 'PENDING'),
    [state.approvals],
  );

  const activeTasksCount = useMemo(
    () =>
      state.tasks.filter(
        (t) =>
          t.status === 'IN_PROGRESS' ||
          t.status === 'QUEUED' ||
          t.status === 'ESCALATED',
      ).length,
    [state.tasks],
  );

  const deals = state.agencyDeals ?? [];
  const activeDeals = useMemo(
    () =>
      deals.filter(
        (d) =>
          d.status !== 'DELIVERED_AND_PAID' &&
          d.status !== 'REJECTED_BY_OWNER' &&
          d.status !== 'HARD_OPT_OUT',
      ),
    [deals],
  );
  const wonDeals = useMemo(
    () => deals.filter((d) => d.status === 'DELIVERED_AND_PAID'),
    [deals],
  );

  // 70% Revenue Agency / 30% Academy & Ops Reserve daily budget split
  const revenueAllocationPct = 70;
  const reserveAllocationPct = 30;
  const activeShiftProgressPct = Math.round(
    ((shiftInfo.completedSlots + (shiftInfo.activeSlotIndex >= 0 ? 0.5 : 0)) /
      IST_OFFICE_SHIFTS.length) *
      100,
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/65 sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label="Shift Telemetry, Approvals, and Pipeline"
      data-testid="telemetry-shift-sheet"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="arch-glass-strong office-drawer-enter flex max-h-[78dvh] w-full flex-col overflow-hidden rounded-t-[14px] text-[#F4F6FA] shadow-[0_24px_80px_rgba(0,0,0,0.75)] pb-safe sm:h-full sm:max-h-none sm:w-[400px] sm:rounded-none sm:border-y-0 sm:border-r-0">
        {/* Top 1px Executive Brass Hairline */}
        <div
          className="h-px w-full shrink-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(212,168,83,0.12) 0%, rgba(212,168,83,0.65) 50%, rgba(212,168,83,0.12) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Mobile drag handle */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-white/15" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
          <div>
            <h2 className="font-display text-sm font-semibold tracking-[-0.025em] text-[#F4F6FA]">
              Shift & Telemetry
            </h2>
            <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] tabular-nums text-[#8B95A7]">
              <Clock className="h-3 w-3 text-[#D4A853]" />
              <span>{shiftInfo.istTimeStr}</span>
              <span className="text-[#556072]">·</span>
              <span className="text-[#F4F6FA]">{shiftInfo.badgeText}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close telemetry sheet"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-white/[0.08] bg-white/[0.03] text-[#8B95A7] hover:border-white/[0.18] hover:text-[#F4F6FA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Minimal 3-Tab Segmented Switch */}
        <div className="border-b border-white/[0.08] px-5 py-2.5">
          <div
            role="tablist"
            aria-label="Telemetry views"
            className="grid grid-cols-3 gap-1 rounded-[8px] border border-white/[0.08] bg-[#05070A]/75 p-1"
          >
            {(
              [
                { id: 'overview', label: 'Overview & Shift', count: null },
                { id: 'approvals', label: 'Approvals', count: pendingApprovals.length },
                { id: 'pipeline', label: 'Pipeline', count: activeDeals.length },
              ] as const
            ).map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-[6px] px-2 text-[11px] font-medium whitespace-nowrap ${
                    selected
                      ? 'bg-white/[0.1] text-[#F4F6FA]'
                      : 'text-[#8B95A7] hover:text-[#F4F6FA]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== null && tab.count > 0 && (
                    <span
                      className={`font-mono text-[10px] font-semibold tabular-nums ${
                        tab.id === 'approvals' ? 'text-[#D4A853]' : 'text-[#10B981]'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div className="mx-5 mt-3 rounded-[8px] border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-2 text-xs text-[#F4F6FA]">
            {feedback}
          </div>
        )}

        {/* Scrollable Tab Content */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {activeTab === 'overview' && (
            <>
              {/* Live KPI Grid (tabular-nums) */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-3">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-[#556072]">
                    Active Workforce
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-mono text-lg font-semibold tabular-nums text-[#F4F6FA]">
                      {state.agents.length}
                    </span>
                    <span className="font-mono text-[10px] text-[#10B981]">
                      {state.company.emergencyStopped ? 'HALTED' : 'LIVE'}
                    </span>
                  </div>
                </div>

                <div className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-3">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-[#556072]">
                    Active Tasks
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-mono text-lg font-semibold tabular-nums text-[#F4F6FA]">
                      {activeTasksCount}
                    </span>
                    <span className="font-mono text-[10px] tabular-nums text-[#8B95A7]">
                      /{state.tasks.length} total
                    </span>
                  </div>
                </div>

                <div className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-3">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-[#556072]">
                    Audit Chain
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-mono text-lg font-semibold tabular-nums text-[#F4F6FA]">
                      {state.auditLog.length}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[10px] ${
                        auditValid ? 'text-[#10B981]' : 'text-[#EF4444]'
                      }`}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      {auditValid ? 'SHA-256 OK' : 'ALERT'}
                    </span>
                  </div>
                </div>

                <div className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-3">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-[#556072]">
                    Monthly Burn
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-mono text-lg font-semibold tabular-nums text-[#10B981]">
                      ₹0
                    </span>
                    <span className="font-mono text-[10px] text-[#8B95A7]">
                      Free-tier
                    </span>
                  </div>
                </div>
              </div>

              {/* 7-Slot IST Office Shift Progress Bar */}
              <section className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#8B95A7]">
                    7-Slot IST Shift Schedule
                  </h3>
                  <span className="font-mono text-[11px] tabular-nums text-[#D4A853]">
                    {activeShiftProgressPct}%
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-7 gap-1" aria-label="IST shift progress">
                  {IST_OFFICE_SHIFTS.map((slot, idx) => {
                    const isCurrent = idx === shiftInfo.activeSlotIndex;
                    const isPast = idx < shiftInfo.completedSlots;
                    return (
                      <div
                        key={slot.id}
                        title={`${slot.timeLabel} · ${slot.shortName}`}
                        className={`h-1.5 rounded-full ${
                          isCurrent
                            ? 'bg-[#D4A853]'
                            : isPast
                              ? 'bg-[#10B981]/75'
                              : 'bg-white/[0.08]'
                        }`}
                      />
                    );
                  })}
                </div>

                <ul className="mt-3 space-y-1.5">
                  {IST_OFFICE_SHIFTS.map((slot, idx) => {
                    const isCurrent = idx === shiftInfo.activeSlotIndex;
                    const isPast = idx < shiftInfo.completedSlots;
                    return (
                      <li
                        key={slot.id}
                        className={`flex items-center justify-between rounded-[6px] px-2 py-1 text-[11px] ${
                          isCurrent
                            ? 'border border-[#D4A853]/35 bg-[#D4A853]/10 text-[#F4F6FA]'
                            : 'text-[#8B95A7]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isCurrent
                                ? 'bg-[#D4A853]'
                                : isPast
                                  ? 'bg-[#10B981]'
                                  : 'bg-[#556072]'
                            }`}
                          />
                          <span className="font-medium">{slot.shortName}</span>
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-[#556072]">
                          {slot.timeLabel} IST
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>

              {/* 70% / 30% Daily Quota Meter */}
              <section className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold uppercase tracking-wider text-[#8B95A7]">
                    Daily Quota Allocation
                  </span>
                  <span className="font-mono tabular-nums text-[#F4F6FA]">
                    {revenueAllocationPct}% / {reserveAllocationPct}%
                  </span>
                </div>
                <div className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full bg-[#10B981]"
                    style={{ width: `${revenueAllocationPct}%` }}
                  />
                  <div
                    className="h-full bg-[#D4A853]"
                    style={{ width: `${reserveAllocationPct}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#8B95A7]">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                    70% Client Pipeline & Studio
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D4A853]" />
                    30% Academy & SOC
                  </span>
                </div>
              </section>
            </>
          )}

          {activeTab === 'approvals' && (
            <div className="space-y-3">
              {pendingApprovals.length === 0 ? (
                <div className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-6 text-center">
                  <CheckSquare className="mx-auto h-5 w-5 text-[#10B981]" />
                  <p className="mt-2 text-xs font-medium text-[#F4F6FA]">
                    Zero pending ASI09 approvals
                  </p>
                  <p className="mt-1 text-[11px] text-[#8B95A7]">
                    All high-impact external actions remain strictly owner-gated.
                  </p>
                </div>
              ) : (
                pendingApprovals.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="space-y-2.5 rounded-[10px] border border-[#D4A853]/30 bg-[#05070A]/75 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase text-[#D4A853]">
                        {ticket.riskCategory}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums text-[#556072]">
                        {ticket.id}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#F4F6FA]">
                      {ticket.targetResource}
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#8B95A7]">
                      {ticket.agentSummary}
                    </p>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          await onDecideApproval(
                            ticket.id,
                            'APPROVED',
                            'Approved from Telemetry Sheet',
                          );
                          setFeedback(`Approved ${ticket.id}.`);
                        }}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-[8px] bg-[#10B981] px-3 text-xs font-semibold text-[#05070A] hover:bg-[#10B981]/90 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          await onDecideApproval(
                            ticket.id,
                            'REJECTED',
                            'Rejected from Telemetry Sheet',
                          );
                          setFeedback(`Rejected ${ticket.id}.`);
                        }}
                        className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[8px] border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 text-xs font-medium text-[#EF4444] hover:bg-[#EF4444]/20 disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'pipeline' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-[#556072]">
                    Active Deals
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F4F6FA]">
                    {activeDeals.length}
                  </div>
                </div>
                <div className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-[#556072]">
                    Delivered & Paid
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#10B981]">
                    {wonDeals.length}
                  </div>
                </div>
              </div>

              {deals.length === 0 ? (
                <div className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/60 p-6 text-center">
                  <Briefcase className="mx-auto h-5 w-5 text-[#556072]" />
                  <p className="mt-2 text-xs font-medium text-[#F4F6FA]">
                    No deals in pipeline yet
                  </p>
                  <p className="mt-1 text-[11px] text-[#8B95A7]">
                    Start discovery from the Control Center or ask Vedika to scan today&apos;s territory.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {deals.slice(0, 8).map((deal) => (
                    <div
                      key={deal.dealId}
                      className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/70 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[#F4F6FA]">
                          {deal.clientName}
                        </span>
                        <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#10B981]">
                          ₹{deal.amountInr.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 font-mono text-[10px] text-[#8B95A7]">
                        <span className="truncate">{deal.niche}</span>
                        <span className="shrink-0 text-[#D4A853]">
                          {deal.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      {deal.status === 'LEAD_PENDING_OWNER' && (
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              const res = await onRunDealAction(deal.dealId, 'lead_approve');
                              if (res) setFeedback(res.message);
                            }}
                            className="inline-flex min-h-[32px] flex-1 items-center justify-center rounded-[6px] bg-[#D4A853] px-2.5 text-[11px] font-semibold text-[#05070A] hover:bg-[#D4A853]/90 disabled:opacity-50"
                          >
                            Approve Outreach
                          </button>
                        </div>
                      )}
                      {deal.status === 'WORK_READY_PENDING_OWNER' && (
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              const res = await onRunDealAction(deal.dealId, 'work_approve');
                              if (res) setFeedback(res.message);
                            }}
                            className="inline-flex min-h-[32px] flex-1 items-center justify-center rounded-[6px] bg-[#10B981] px-2.5 text-[11px] font-semibold text-[#05070A] hover:bg-[#10B981]/90 disabled:opacity-50"
                          >
                            Send Preview &amp; Invoice
                          </button>
                        </div>
                      )}
                      {deal.status === 'PAYMENT_PENDING_OWNER_CONFIRM' && (
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              const res = await onRunDealAction(deal.dealId, 'pay_confirm');
                              if (res) setFeedback(res.message);
                            }}
                            className="inline-flex min-h-[32px] flex-1 items-center justify-center rounded-[6px] bg-[#38BDF8] px-2.5 text-[11px] font-semibold text-[#05070A] hover:bg-[#38BDF8]/90 disabled:opacity-50"
                          >
                            Confirm Payment &amp; Deliver
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Minimal Footer Action -> Full Control Center */}
        <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] bg-[#05070A]/70 px-5 py-3">
          <button
            type="button"
            data-testid="open-control-center-btn"
            onClick={() => {
              onClose();
              onOpenControlCenter(
                activeTab === 'approvals'
                  ? 'approvals'
                  : activeTab === 'pipeline'
                    ? 'growth'
                    : 'overview',
              );
            }}
            className="inline-flex min-h-[38px] flex-1 items-center justify-between rounded-[8px] border border-white/[0.1] bg-white/[0.04] px-3 text-xs font-medium text-[#F4F6FA] hover:border-white/[0.2] hover:bg-white/[0.08]"
          >
            <span className="inline-flex items-center gap-2">
              <LayoutDashboard className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Open Full Control Center</span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#8B95A7]" />
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenControlCenter('security');
            }}
            title="Security & Audit"
            aria-label="Open Security & Audit Center"
            className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[8px] border border-white/[0.1] bg-white/[0.04] text-[#8B95A7] hover:border-white/[0.2] hover:text-[#F4F6FA]"
          >
            <Activity className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
