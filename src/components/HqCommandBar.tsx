import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Box,
  CheckCircle2,
  CheckSquare,
  Command,
  LayoutGrid,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import type { PersistedCorpState } from '../core/types.ts';
import {
  getZoneForAgentId,
  type AgentOfficePresence,
} from '../core/virtualOffice.ts';
import type { GraphicsQualityMode } from './VirtualOffice3D.tsx';
import { getCurrentIstShiftSummary } from './TelemetryShiftSheet.tsx';

export type HqSurfaceMode = '3d' | '2d';

interface HqCommandBarProps {
  state: PersistedCorpState;
  presences: AgentOfficePresence[];
  auditValid: boolean;
  busy: boolean;
  hqViewMode: HqSurfaceMode;
  graphicsMode: GraphicsQualityMode;
  onChangeHqViewMode: (mode: HqSurfaceMode) => void;
  onToggleGraphicsMode: () => void;
  onSelectSearchAgent: (agentId: string) => void;
  onOpenTelemetrySheet: () => void;
  onOpenControlCenter: (initialTab?: 'overview' | 'approvals' | 'objectives' | 'security') => void;
  onToggleKillSwitch: () => void;
}

function shortStatusText(visualState: AgentOfficePresence['visualState']): string {
  switch (visualState) {
    case 'WORKING':
      return 'Active';
    case 'AWAITING_APPROVAL':
      return 'Approval';
    case 'PAUSED':
      return 'Paused';
    case 'QUARANTINED':
      return 'Locked';
    case 'IDLE':
    default:
      return 'Standby';
  }
}

export function HqCommandBar({
  state,
  presences,
  busy,
  hqViewMode,
  onChangeHqViewMode,
  onSelectSearchAgent,
  onOpenTelemetrySheet,
  onToggleKillSwitch,
}: HqCommandBarProps) {
  const [commandOpen, setCommandOpen] = useState(false);
  const [killPopoverOpen, setKillPopoverOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [clockTick, setClockTick] = useState(() => Date.now());
  const commandInputRef = useRef<HTMLInputElement | null>(null);
  const killPopoverRef = useRef<HTMLDivElement | null>(null);

  const shiftSummary = useMemo(
    () => getCurrentIstShiftSummary(new Date(clockTick)),
    [clockTick],
  );

  const pendingApprovals = useMemo(
    () => state.approvals.filter((a) => a.status === 'PENDING').length,
    [state.approvals],
  );

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return presences.slice(0, 10);
    return presences
      .filter((p) => {
        const zone = getZoneForAgentId(p.agent.id);
        return (
          p.agent.name.toLowerCase().includes(q) ||
          p.shortName.toLowerCase().includes(q) ||
          p.roleTag.toLowerCase().includes(q) ||
          p.agent.title.toLowerCase().includes(q) ||
          p.agent.department.toLowerCase().includes(q) ||
          zone.name.toLowerCase().includes(q)
        );
      })
      .slice(0, 10);
  }, [presences, query]);

  useEffect(() => {
    setHighlightIdx(0);
  }, [query]);

  // Refresh IST shift label every 60s
  useEffect(() => {
    const id = window.setInterval(() => setClockTick(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Global Cmd/Ctrl+K shortcut for Quick Agent / Command Search
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        setKillPopoverOpen(false);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setKillPopoverOpen(false);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  useEffect(() => {
    if (commandOpen) {
      window.setTimeout(() => commandInputRef.current?.focus(), 20);
    }
  }, [commandOpen]);

  // Close 2-step Kill Switch popover on outside click
  useEffect(() => {
    if (!killPopoverOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (
        killPopoverRef.current &&
        !killPopoverRef.current.contains(e.target as Node)
      ) {
        setKillPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [killPopoverOpen]);

  function commitSelection(agentId: string) {
    onSelectSearchAgent(agentId);
    setQuery('');
    setCommandOpen(false);
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((i) =>
        filteredMatches.length > 0 ? (i + 1) % filteredMatches.length : 0,
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((i) =>
        filteredMatches.length > 0
          ? (i - 1 + filteredMatches.length) % filteredMatches.length
          : 0,
      );
    } else if (e.key === 'Enter' && filteredMatches[highlightIdx]) {
      e.preventDefault();
      commitSelection(filteredMatches[highlightIdx].agent.id);
    } else if (e.key === 'Escape') {
      setCommandOpen(false);
    }
  }

  const emergencyStopped = Boolean(state.company.emergencyStopped);

  return (
    <>
      {/* Single Hairline Floating Top Bar (max height 48px, Obsidian Architectural Glass) */}
      <header
        data-testid="hq-command-bar"
        className="arch-glass pointer-events-auto fixed inset-x-3 top-3 z-30 mx-auto flex h-12 max-h-[48px] max-w-[1440px] items-center justify-between gap-2 rounded-[12px] px-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)] sm:px-3.5"
      >
        {/* LEFT: Minimal Geometric Mark + CorpOS Wordmark + Live Pulse Count + IST Shift Badge */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex shrink-0 items-center gap-2">
            <svg
              width="22"
              height="22"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M16 3L27.5 9.6V22.4L16 29L4.5 22.4V9.6L16 3Z"
                fill="#0B0E14"
                stroke="#D4A853"
                strokeWidth="1.6"
              />
              <path
                d="M16 9.5L21.8 12.8V19.2L16 22.5L10.2 19.2V12.8L16 9.5Z"
                stroke="#F4F6FA"
                strokeOpacity="0.65"
                strokeWidth="1.3"
              />
              <circle cx="16" cy="16" r="2.2" fill="#D4A853" />
            </svg>
            <span className="font-display text-sm font-semibold tracking-[-0.025em] text-[#F4F6FA] whitespace-nowrap">
              CorpOS
            </span>
          </div>

          <span
            aria-hidden="true"
            className="h-3.5 w-px shrink-0 bg-white/[0.08]"
          />

          {/* Live subtle pulse dot + Agent count + Current IST Shift */}
          <button
            type="button"
            onClick={onOpenTelemetrySheet}
            title="View 7-Slot IST Shift & Telemetry"
            className="flex min-w-0 items-center gap-1.5 rounded-[6px] px-1.5 py-1 text-left hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                emergencyStopped ? 'bg-[#EF4444]' : 'bg-[#10B981]'
              }`}
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] font-medium tabular-nums text-[#F4F6FA] whitespace-nowrap">
              {state.agents.length}
            </span>
            <span
              aria-hidden="true"
              className="hidden text-[#556072] sm:inline"
            >
              ·
            </span>
            <span className="hidden truncate font-mono text-[11px] tabular-nums text-[#8B95A7] sm:inline">
              {emergencyStopped ? 'HALTED' : shiftSummary.badgeText}
            </span>
          </button>
        </div>

        {/* RIGHT: Segmented 3D | 2D · ⌘K Search · Shift/Telemetry Drawer · Muted 2-Step Kill Switch */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Segmented 3D | 2D Toggle */}
          <div
            role="group"
            aria-label="Switch between 3D spatial view and 2D floorplan"
            className="inline-flex shrink-0 rounded-[8px] border border-white/[0.08] bg-[#05070A]/75 p-0.5"
          >
            <button
              type="button"
              data-testid="hq-switch-3d"
              aria-pressed={hqViewMode === '3d'}
              onClick={() => onChangeHqViewMode('3d')}
              className={`inline-flex h-[30px] items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                hqViewMode === '3d'
                  ? 'bg-white/[0.12] text-[#F4F6FA]'
                  : 'text-[#8B95A7] hover:text-[#F4F6FA]'
              }`}
            >
              <Box className="h-3 w-3 shrink-0" />
              <span>3D</span>
            </button>
            <button
              type="button"
              data-testid="hq-switch-2d"
              aria-pressed={hqViewMode === '2d'}
              onClick={() => onChangeHqViewMode('2d')}
              className={`inline-flex h-[30px] items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                hqViewMode === '2d'
                  ? 'bg-white/[0.12] text-[#F4F6FA]'
                  : 'text-[#8B95A7] hover:text-[#F4F6FA]'
              }`}
            >
              <LayoutGrid className="h-3 w-3 shrink-0" />
              <span>2D</span>
            </button>
          </div>

          {/* ⌘K Quick Agent / Command Search Trigger */}
          <button
            type="button"
            data-testid="hq-command-search-trigger"
            onClick={() => {
              setKillPopoverOpen(false);
              setCommandOpen(true);
            }}
            aria-label="Quick agent and command search (Cmd+K)"
            title="Search specialists (⌘K)"
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[8px] border border-white/[0.08] bg-[#05070A]/65 px-2 text-[11px] font-medium text-[#8B95A7] hover:border-white/[0.18] hover:text-[#F4F6FA] focus-visible:outline-2 focus-visible:outline-[#38BDF8] sm:px-2.5"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden font-mono text-[10px] text-[#556072] sm:inline">
              ⌘K
            </span>
          </button>

          {/* Shift / Telemetry Drawer Toggle (with subtle gold badge dot when ASI09 approvals pending) */}
          <button
            type="button"
            data-testid="open-telemetry-sheet-btn"
            onClick={() => {
              setKillPopoverOpen(false);
              onOpenTelemetrySheet();
            }}
            aria-label="Open Shift, Telemetry, Approvals & Pipeline"
            title="Shift & Telemetry"
            className="relative inline-flex h-[34px] items-center gap-1.5 rounded-[8px] border border-white/[0.08] bg-[#05070A]/65 px-2 text-[11px] font-medium text-[#8B95A7] hover:border-white/[0.18] hover:text-[#F4F6FA] focus-visible:outline-2 focus-visible:outline-[#38BDF8] sm:px-2.5"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden md:inline">Telemetry</span>
            {pendingApprovals > 0 && (
              <span
                aria-label={`${pendingApprovals} pending approvals`}
                className="h-1.5 w-1.5 rounded-full bg-[#D4A853]"
              />
            )}
          </button>

          {/* Muted Kill Switch Shield with 2-Step Confirm Popover */}
          <div ref={killPopoverRef} className="relative">
            <button
              type="button"
              data-testid="hq-kill-switch-trigger"
              disabled={busy}
              onClick={() => setKillPopoverOpen((v) => !v)}
              aria-expanded={killPopoverOpen}
              aria-label={
                emergencyStopped
                  ? 'Company halted — open resume confirmation'
                  : 'Open emergency kill switch confirmation'
              }
              title={emergencyStopped ? 'Company Halted — Tap to Resume' : 'Emergency Kill Switch'}
              className={`inline-flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border focus-visible:outline-2 focus-visible:outline-[#EF4444] ${
                emergencyStopped
                  ? 'border-[#EF4444]/60 bg-[#EF4444]/15 text-[#EF4444]'
                  : killPopoverOpen
                    ? 'border-[#EF4444]/50 bg-[#EF4444]/10 text-[#EF4444]'
                    : 'border-white/[0.08] bg-[#05070A]/65 text-[#556072] hover:border-[#EF4444]/40 hover:text-[#EF4444]'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
            </button>

            {killPopoverOpen && (
              <div
                role="dialog"
                aria-label="Confirm emergency stop"
                data-testid="kill-switch-confirm-popover"
                className="arch-glass-strong absolute right-0 top-[42px] z-50 w-[248px] rounded-[12px] p-3.5 shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F6FA]">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444]" />
                  <span>
                    {emergencyStopped ? 'Resume CorpOS Ops?' : 'Engage Kill Switch?'}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#8B95A7]">
                  {emergencyStopped
                    ? 'Restore autonomous shifts and unlock paused specialists.'
                    : 'Immediately halts all autonomous outreach, builds, and shift ticks.'}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setKillPopoverOpen(false)}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center rounded-[7px] border border-white/[0.08] bg-white/[0.04] px-2.5 text-[11px] font-medium text-[#8B95A7] hover:text-[#F4F6FA]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    data-testid="kill-switch-confirm-btn"
                    disabled={busy}
                    onClick={() => {
                      setKillPopoverOpen(false);
                      onToggleKillSwitch();
                    }}
                    className={`inline-flex min-h-[34px] flex-1 items-center justify-center rounded-[7px] px-2.5 text-[11px] font-semibold disabled:opacity-50 ${
                      emergencyStopped
                        ? 'bg-[#10B981] text-[#05070A] hover:bg-[#10B981]/90'
                        : 'bg-[#EF4444] text-white hover:bg-[#EF4444]/90'
                    }`}
                  >
                    {emergencyStopped ? 'Resume' : 'Confirm Halt'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ⌘K Quick Agent & Command Search Modal */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-3 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Quick specialist search"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCommandOpen(false);
          }}
        >
          <div className="arch-glass-strong w-full max-w-[440px] overflow-hidden rounded-[14px] shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
            <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-3.5 py-2.5">
              <Command className="h-4 w-4 shrink-0 text-[#556072]" />
              <input
                ref={commandInputRef}
                data-testid="hq-agent-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={`Jump to any of ${state.agents.length} specialists or zone…`}
                autoComplete="off"
                className="h-8 flex-1 bg-transparent text-xs text-[#F4F6FA] placeholder-[#556072] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setCommandOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-[#8B95A7] hover:bg-white/[0.06] hover:text-[#F4F6FA]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {filteredMatches.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-[#8B95A7]">
                No specialist matches &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <ul
                role="listbox"
                aria-label="Agent search results"
                className="max-h-[320px] divide-y divide-white/[0.05] overflow-y-auto p-1.5"
              >
                {filteredMatches.map((p, idx) => {
                  const zone = getZoneForAgentId(p.agent.id);
                  const isActive = idx === highlightIdx;
                  const statusDot =
                    p.visualState === 'WORKING'
                      ? '#10B981'
                      : p.visualState === 'AWAITING_APPROVAL'
                        ? '#D4A853'
                        : p.visualState === 'QUARANTINED'
                          ? '#EF4444'
                          : '#556072';
                  return (
                    <li key={p.agent.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => commitSelection(p.agent.id)}
                        onMouseEnter={() => setHighlightIdx(idx)}
                        className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left ${
                          isActive
                            ? 'bg-white/[0.08] text-[#F4F6FA]'
                            : 'text-[#F4F6FA] hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: statusDot }}
                          />
                          <div className="min-w-0">
                            <div className="truncate text-xs font-medium text-[#F4F6FA]">
                              {p.shortName}{' '}
                              <span className="font-mono text-[10px] text-[#556072]">
                                {p.roleTag}
                              </span>
                            </div>
                            <div className="truncate text-[10px] text-[#8B95A7]">
                              {zone.name}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-[#8B95A7]">
                          {shortStatusText(p.visualState)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Compact icon + label status badge used across 2D Floorplan and Agent Inspector.
 */
export function AgentStatusIndicator({
  visualState,
}: {
  visualState: AgentOfficePresence['visualState'];
}) {
  if (visualState === 'WORKING') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#10B981]">
        <Activity className="h-3 w-3 shrink-0" />
        <span>Active</span>
      </span>
    );
  }
  if (visualState === 'AWAITING_APPROVAL') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#D4A853]">
        <CheckSquare className="h-3 w-3 shrink-0" />
        <span>Approval</span>
      </span>
    );
  }
  if (visualState === 'QUARANTINED') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#EF4444]">
        <ShieldAlert className="h-3 w-3 shrink-0" />
        <span>Locked</span>
      </span>
    );
  }
  if (visualState === 'PAUSED') {
    return (
      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#556072]">
        <Users className="h-3 w-3 shrink-0" />
        <span>Paused</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#8B95A7]">
      <CheckCircle2 className="h-3 w-3 shrink-0 text-[#556072]" />
      <span>Standby</span>
    </span>
  );
}
