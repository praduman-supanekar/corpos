import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Crosshair,
  History,
  Lock,
  MessageCircle,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Terminal,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AgencyActionName,
  AgencyActionResult,
  AgentStatus,
  ObjectiveSpec,
  PersistedCorpState,
} from '../core/types.ts';
import {
  computeAgentDeskMetrics,
  getZoneForAgentId,
  type AgentOfficePresence,
} from '../core/virtualOffice.ts';
import { buildWaMeLink } from '../integrations/whatsapp.ts';
import { AgentStatusIndicator } from './HqCommandBar.tsx';

interface AgentDeskDrawerProps {
  presence: AgentOfficePresence | null;
  state: PersistedCorpState;
  busy: boolean;
  onClose: () => void;
  onLocateIn3D?: (agentId: string) => void;
  onAskVedAboutAgent?: (agentId: string, agentName: string, roleTag: string) => void;
  onSetAgentStatus: (agentId: string, status: AgentStatus) => Promise<void>;
  onRollbackPrompt: (agentId: string, version: number) => Promise<void>;
  onDecideApproval: (
    ticketId: string,
    decision: 'APPROVED' | 'REJECTED',
    note?: string,
  ) => Promise<void>;
  onSubmitObjective: (input: {
    title: string;
    description: string;
    priority?: ObjectiveSpec['priority'];
  }) => Promise<{ deduplicated: boolean; objectiveId: string } | null>;
  onRunDealAction: (
    dealId: string,
    action: AgencyActionName,
  ) => Promise<AgencyActionResult | null>;
  onProcessDealReply: (
    dealId: string,
    replyText: string,
  ) => Promise<AgencyActionResult | null>;
}

/**
 * Minimalist architectural SVG specialist bust used inside Inspector & 2D Floorplan.
 */
export function AgentPortraitSvg({
  presence,
  size = 48,
}: {
  presence: AgentOfficePresence;
  size?: number;
}) {
  const zone = getZoneForAgentId(presence.agent.id);
  const { visualState } = presence;
  const isLocked = visualState === 'PAUSED' || visualState === 'QUARANTINED';
  const isWorking = visualState === 'WORKING';
  const isApproval = visualState === 'AWAITING_APPROVAL';

  const firstName = (presence.shortName || presence.agent.name || '').split(/[\s(]/)[0];
  const isFem = /^(Priya|Ananya|Neha|Devika|Shruti|Tara|Meenakshi|Diya|Pooja|Riya|Isha|Zoya|Tanvi|Aditi|Anjali|Sana|Meera|Kavya|Naina)$/i.test(firstName);
  const hasBeard = !isFem && /^(Vikram|Rajesh|Aarav|Karan|Sameer|Nikhil|Harsh)$/i.test(firstName);
  const hasGlasses = /^(Nikhil|Karan|Aarav|Siddharth|Diya|Meenakshi|Vedika|Shruti)$/i.test(firstName);
  const hasHeadset = /^(Vikram|Arjun|Rajesh|Meera|Priya|Raghav|Naina)$/i.test(firstName);

  // Deterministic hash matching tower.html skin & hair palettes
  let h = 0;
  for (let i = 0; i < presence.agent.id.length; i++) h = (h * 31 + presence.agent.id.charCodeAt(i)) >>> 0;
  const SKINS = ['#F1C27D', '#E0AC69', '#C68642', '#FFDBAC', '#D49B6A'];
  const HAIRS = ['#18181B', '#27272A', '#451A03', '#5C2D0C', '#1E293B'];
  const skin = SKINS[h % SKINS.length];
  const hair = HAIRS[(h >> 2) % HAIRS.length];
  const hairStyle = h % 3; // 0: wavy/crop, 1: ponytail/sidepart, 2: bun/fade

  const ringColor = isApproval ? '#F59E0B' : isWorking ? '#0B6E4F' : isLocked ? '#64748B' : '#151B2D';
  const bgFill = zone.id === 'executive' ? '#FEF3C7' : zone.id === 'cybersecurity' ? '#E6FBF1' : zone.id === 'engineering' ? '#E0F2FE' : zone.id === 'sales_growth' ? '#FFEDD5' : '#F2EFFA';
  const clipId = `px-av-${presence.agent.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="32" cy="32" r="28" />
        </clipPath>
      </defs>

      <circle cx="32" cy="32" r="29" fill={bgFill} stroke={ringColor} strokeWidth="2.5" />

      <g clipPath={`url(#${clipId})`} opacity={isLocked ? 0.5 : 1}>
        {/* Back-layer flowing hair for female agents */}
        {isFem && hairStyle !== 2 && (
          <rect x="14" y="20" width="36" height="40" fill={hair} />
        )}
        {/* Top bun for female hairStyle === 2 */}
        {isFem && hairStyle === 2 && (
          <>
            <rect x="24" y="6" width="16" height="10" fill={hair} />
            <rect x="23" y="14" width="18" height="3" fill="#FBBF24" />
          </>
        )}
        {/* High side ponytail accent */}
        {isFem && hairStyle === 1 && (
          <>
            <rect x="46" y="18" width="8" height="24" fill={hair} />
            <rect x="45" y="16" width="5" height="4" fill="#FBBF24" />
          </>
        )}

        {/* Neck & subtle collar hint (Face-only framing) */}
        <rect x="27" y="50" width="10" height="12" fill={skin} />
        <rect x="19" y="56" width="26" height="8" fill={zone.accentHex || '#092BA2'} />
        <rect x="28" y="56" width="8" height="6" fill="#FFFFFF" />

        {/* Ears + Female Gold Stud Earrings */}
        <rect x="15" y="31" width="4" height="8" fill={skin} />
        <rect x="45" y="31" width="4" height="8" fill={skin} />
        {isFem && (
          <>
            <rect x="15" y="38" width="3" height="3" fill="#FBBF24" />
            <rect x="46" y="38" width="3" height="3" fill="#FBBF24" />
          </>
        )}

        {/* Crisp Pixel Face */}
        <rect x="18" y="18" width="28" height="33" fill={skin} />
        <rect x="42" y="20" width="4" height="29" fill="rgba(0,0,0,0.10)" />

        {/* Hair Crown & Side Locks */}
        <rect x="16" y="12" width="32" height="11" fill={hair} />
        <rect x="20" y="13" width="12" height="3" fill="rgba(255,255,255,0.16)" />
        {isFem ? (
          <>
            <rect x="15" y="20" width="5" height="26" fill={hair} />
            <rect x="44" y="20" width="5" height="26" fill={hair} />
            <rect x="18" y="21" width="10" height="4" fill={hair} />
          </>
        ) : (
          <>
            <rect x="16" y="21" width="3" height="8" fill={hair} />
            <rect x="45" y="21" width="3" height="8" fill={hair} />
            {hairStyle === 1 && <rect x="18" y="21" width="9" height="4" fill={hair} />}
            {hairStyle === 2 && <rect x="20" y="10" width="24" height="4" fill={hair} />}
          </>
        )}

        {/* Eyebrows */}
        <rect x="22" y="27" width="6" height={isFem ? 2 : 3} fill={hair} />
        <rect x="36" y="27" width="6" height={isFem ? 2 : 3} fill={hair} />

        {/* Pixel Eyes with White Sclera & Specular Glint */}
        <rect x="22" y="31" width="6" height="5" fill="#FFFFFF" />
        <rect x="24" y="31" width="4" height="5" fill="#0F172A" />
        <rect x="24" y="31" width="2" height="2" fill="#E0F2FE" />
        <rect x="36" y="31" width="6" height="5" fill="#FFFFFF" />
        <rect x="38" y="31" width="4" height="5" fill="#0F172A" />
        <rect x="38" y="31" width="2" height="2" fill="#E0F2FE" />

        {/* Female Lashes & Rosy Cheeks */}
        {isFem && (
          <>
            <rect x="20" y="30" width="2" height="2" fill="#0F172A" />
            <rect x="42" y="30" width="2" height="2" fill="#0F172A" />
            <rect x="20" y="38" width="5" height="3" fill="rgba(244,63,94,0.28)" />
            <rect x="39" y="38" width="5" height="3" fill="rgba(244,63,94,0.28)" />
          </>
        )}

        {/* Senior Male Beard */}
        {hasBeard && (
          <>
            <rect x="19" y="42" width="26" height="9" fill={hair} />
            <rect x="25" y="40" width="14" height="3" fill={hair} />
          </>
        )}

        {/* Nose & Mouth */}
        <rect x="31" y="37" width="2" height="3" fill="rgba(0,0,0,0.18)" />
        <rect x="28" y="43" width="8" height={isFem ? 3 : 2} fill={isFem ? '#E11D48' : '#7C2D12'} />

        {/* Optional Pixel Glasses */}
        {hasGlasses && (
          <>
            <rect x="20" y="29" width="10" height="8" fill="rgba(56,189,248,0.2)" stroke="#0F172A" strokeWidth="2" />
            <rect x="34" y="29" width="10" height="8" fill="rgba(56,189,248,0.2)" stroke="#0F172A" strokeWidth="2" />
            <rect x="30" y="32" width="4" height="2" fill="#0F172A" />
          </>
        )}

        {/* Optional Call Headset */}
        {hasHeadset && (
          <>
            <rect x="13" y="29" width="4" height="10" fill="#0284C7" />
            <rect x="16" y="39" width="12" height="2" fill="#0F172A" />
          </>
        )}
      </g>
    </svg>
  );
}

export function AgentDeskDrawer({
  presence,
  state,
  busy,
  onClose,
  onLocateIn3D,
  onAskVedAboutAgent,
  onSetAgentStatus,
  onRollbackPrompt,
  onDecideApproval,
  onSubmitObjective,
  onRunDealAction,
  onProcessDealReply,
}: AgentDeskDrawerProps) {
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [drawerTab, setDrawerTab] = useState<'logs' | 'prompts'>('logs');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!presence) return;
    setFeedback(null);
    setQuickTaskTitle('');
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [presence, onClose]);

  const metrics = useMemo(
    () => (presence ? computeAgentDeskMetrics(presence.agent.id, state) : null),
    [presence, state],
  );

  if (!presence || !metrics) return null;

  const { agent } = presence;
  const zone = getZoneForAgentId(agent.id);

  const currentTaskTitle =
    presence.activeTask?.title ??
    (presence.pendingDeal
      ? `${presence.pendingDeal.clientName} · ${presence.pendingDeal.status.replace(/_/g, ' ')}`
      : null);

  async function handleAssignQuickTask(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = quickTaskTitle.trim();
    if (!cleaned) return;
    const res = await onSubmitObjective({
      title: `${presence!.shortName}: ${cleaned}`,
      description: `Direct 1-click task assigned from Virtual Office desk to ${agent.name} (${agent.department}): ${cleaned}`,
      priority: 'HIGH',
    });
    if (res) {
      setQuickTaskTitle('');
      setFeedback(`Assigned objective ${res.objectiveId} via ${presence!.shortName}.`);
    }
  }

  async function handleDealAction(dealId: string, action: AgencyActionName) {
    const res = await onRunDealAction(dealId, action);
    if (res) setFeedback(res.message);
  }

  async function handleSimulateReply(dealId: string, replyText: string) {
    const res = await onProcessDealReply(dealId, replyText);
    if (res) setFeedback(res.message);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/65 sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label={`${agent.name} Agent Detail Panel`}
      data-testid="agent-detail-drawer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="arch-glass-strong office-drawer-enter flex max-h-[65dvh] w-full flex-col overflow-hidden rounded-t-[14px] text-[#F4F6FA] shadow-[0_24px_80px_rgba(0,0,0,0.8)] pb-safe sm:h-full sm:max-h-none sm:w-[360px] sm:rounded-none sm:border-y-0 sm:border-r-0">
        {/* Subtle 1px Architectural Hairline */}
        <div
          className="h-px w-full shrink-0"
          style={{
            background:
              zone.id === 'executive'
                ? 'linear-gradient(90deg, rgba(212,168,83,0.12) 0%, rgba(212,168,83,0.75) 50%, rgba(212,168,83,0.12) 100%)'
                : 'rgba(255,255,255,0.14)',
          }}
          aria-hidden="true"
        />

        {/* Mobile Drag Handle */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-white/15" />
        </div>

        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-2.5 border-b border-white/[0.08] px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <AgentPortraitSvg presence={presence} size={48} />
            <div className="min-w-0">
              <h2 className="truncate font-display text-sm font-semibold tracking-[-0.025em] text-[#F4F6FA]">
                {agent.name}
              </h2>
              <p className="mt-0.5 truncate text-[11px] text-[#8B95A7]">{agent.title}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <AgentStatusIndicator visualState={presence.visualState} />
                <span aria-hidden="true" className="text-[#556072]">·</span>
                <span className="truncate font-mono text-[10px] text-[#8B95A7]">
                  SOP v{agent.activePromptVersion}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close agent detail panel"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-white/[0.08] bg-white/[0.03] text-[#8B95A7] hover:border-white/[0.18] hover:text-[#F4F6FA] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 1-Click Spatial Action Bar: Focus Camera + Ask Vedika */}
        {(onLocateIn3D || onAskVedAboutAgent) && (
          <div className="grid grid-cols-2 gap-2 border-b border-white/[0.08] bg-[#05070A]/45 px-4 py-2.5">
            {onLocateIn3D && (
              <button
                type="button"
                onClick={() => onLocateIn3D(agent.id)}
                aria-label={`Focus 3D camera on ${agent.name}`}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[8px] border border-white/[0.1] bg-white/[0.04] px-2.5 text-[11px] font-medium text-[#F4F6FA] hover:border-[#38BDF8]/50 hover:bg-[#38BDF8]/10 focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
              >
                <Crosshair className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>Focus Camera</span>
              </button>
            )}
            {onAskVedAboutAgent && (
              <button
                type="button"
                data-testid="inspector-ask-ved-btn"
                onClick={() =>
                  onAskVedAboutAgent(agent.id, presence.shortName, presence.roleTag)
                }
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[8px] border border-[#D4A853]/35 bg-[#D4A853]/12 px-2.5 text-[11px] font-medium text-[#D4A853] hover:border-[#D4A853]/60 hover:bg-[#D4A853]/20 focus-visible:outline-2 focus-visible:outline-[#D4A853]"
              >
                <Mic className="h-3.5 w-3.5" />
                <span>Ask Vedika</span>
              </button>
            )}
          </div>
        )}

        {/* Scrollable Inspector Body */}
        <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5">
          {/* Department & Current/Last Task Card */}
          <div className="rounded-[10px] border border-white/[0.08] bg-[#05070A]/65 p-3">
            <div className="flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-wider text-[#556072]">
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-3 w-3 text-[#38BDF8]" />
                Current / Last Task
              </span>
              <span className="truncate font-mono text-[#8B95A7]">{agent.department}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#F4F6FA]">
              {currentTaskTitle ??
                (presence.visualState === 'PAUSED'
                  ? 'Agent paused by Owner — ready to resume on command.'
                  : presence.visualState === 'QUARANTINED'
                    ? 'Agent quarantined under ASI03 lock — review audit logs before re-enabling.'
                    : 'Standing by cleanly at workstation.')}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/[0.06] pt-2 text-[11px] text-[#8B95A7]">
              <span>
                Reports to <strong className="font-medium text-[#F4F6FA]">{metrics.managerName}</strong>
              </span>
              <span aria-hidden="true" className="text-[#556072]">·</span>
              <span className="font-mono tabular-nums text-[#8B95A7]">
                {metrics.toolCount} tools
              </span>
            </div>
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div className="rounded-[8px] border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3 py-2 text-xs text-[#F4F6FA]">
              {feedback}
            </div>
          )}

          {/* Tabular Telemetry Counters */}
          <div className="grid grid-cols-4 gap-2 rounded-[10px] border border-white/[0.08] bg-[#05070A]/65 p-2.5">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#556072]">Tasks</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F4F6FA]">
                {metrics.totalTasks}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#556072]">Done</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#10B981]">
                {metrics.verifiedTasks}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#556072]">Live</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#38BDF8]">
                {metrics.inProgressTasks}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider text-[#556072]">Tokens</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#8B95A7]">
                {metrics.tokensBurned.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* Pending 1-Click Approval Gate */}
          {(metrics.pendingApprovals.length > 0 || presence.pendingDeal) && (
            <section className="space-y-2.5 rounded-[10px] border border-[#D4A853]/35 bg-[#D4A853]/[0.06] p-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#D4A853]">
                  Pending Owner Gate
                </h3>
                <span className="font-mono text-[10px] text-[#8B95A7]">ASI09</span>
              </div>

              {metrics.pendingApprovals.map((ticket) => (
                <div
                  key={ticket.id}
                  className="space-y-2 rounded-[8px] border border-white/[0.08] bg-[#05070A]/80 p-2.5"
                >
                  <div className="text-xs font-semibold text-[#F4F6FA]">
                    {ticket.riskCategory} · {ticket.targetResource}
                  </div>
                  <p className="text-[11px] text-[#8B95A7]">{ticket.agentSummary}</p>
                  <pre className="overflow-x-auto rounded-[6px] border border-white/[0.06] bg-[#05070A] p-2 font-mono text-[10px] text-[#D4A853]">
                    {ticket.rawActionPreview}
                  </pre>
                  <div className="flex gap-2 pt-0.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        await onDecideApproval(
                          ticket.id,
                          'APPROVED',
                          'Approved via Virtual Office Inspector',
                        );
                        setFeedback(`Approved ticket ${ticket.id}.`);
                      }}
                      className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-[7px] bg-[#10B981] px-3 text-xs font-semibold text-[#05070A] hover:bg-[#10B981]/90 disabled:opacity-50"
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
                          'Rejected via Virtual Office Inspector',
                        );
                        setFeedback(`Rejected ticket ${ticket.id}.`);
                      }}
                      className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[7px] border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 text-xs font-medium text-[#EF4444] hover:bg-[#EF4444]/20 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}

              {presence.pendingDeal && (
                <div className="space-y-2 rounded-[8px] border border-white/[0.08] bg-[#05070A]/80 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[#F4F6FA]">
                      {presence.pendingDeal.clientName}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#10B981]">
                      ₹{presence.pendingDeal.amountInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-[#8B95A7]">
                    {presence.pendingDeal.dealId} ·{' '}
                    {presence.pendingDeal.status.replace(/_/g, ' ')}
                  </div>
                  {presence.pendingDealAction && presence.pendingDealActionLabel ? (
                    <div className="flex gap-2 pt-0.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleDealAction(
                            presence.pendingDeal!.dealId,
                            presence.pendingDealAction!,
                          )
                        }
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-[7px] bg-[#D4A853] px-3 text-xs font-semibold text-[#05070A] hover:bg-[#D4A853]/90 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {presence.pendingDealActionLabel}
                      </button>
                      {presence.pendingDealAction !== 'pay_confirm' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            handleDealAction(
                              presence.pendingDeal!.dealId,
                              'lead_reject',
                            )
                          }
                          className="inline-flex min-h-[36px] items-center justify-center rounded-[7px] border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 text-xs font-medium text-[#EF4444] hover:bg-[#EF4444]/20 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  ) : presence.pendingDeal.status === 'OUTREACH_SENT' ? (
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleSimulateReply(
                            presence.pendingDeal!.dealId,
                            'Yes, sounds good — let us proceed with the mobile booking portal build.',
                          )
                        }
                        className="inline-flex min-h-[34px] flex-1 items-center justify-center rounded-[7px] border border-[#10B981]/35 bg-[#10B981]/12 px-2.5 text-[11px] font-semibold text-[#10B981] hover:bg-[#10B981]/20 disabled:opacity-50"
                      >
                        Log Client “Yes”
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleSimulateReply(
                            presence.pendingDeal!.dealId,
                            'Not sure right now, budget is tight — can you send a sample?',
                          )
                        }
                        className="inline-flex min-h-[34px] items-center justify-center rounded-[7px] border border-white/[0.1] bg-white/[0.04] px-2.5 text-[11px] font-medium text-[#8B95A7] hover:text-[#F4F6FA] disabled:opacity-50"
                      >
                        Objection
                      </button>
                    </div>
                  ) : null}

                  {(() => {
                    const waText = `Hi ${presence.pendingDeal.contactName || 'there'}, quick note regarding ${presence.pendingDeal.clientName} — we prepared a lightweight ${presence.pendingDeal.niche} preview for you.`;
                    const phoneMatch = `${presence.pendingDeal.requirementsText || ''} ${presence.pendingDeal.outreachBody || ''}`.match(
                      /(?:\+?\d[\d\s-]{7,16}\d)/,
                    );
                    const waUrl =
                      buildWaMeLink(phoneMatch?.[0], waText) ||
                      `https://wa.me/?text=${encodeURIComponent(waText)}`;
                    return (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-[7px] border border-[#10B981]/35 bg-[#10B981]/10 px-3 text-[11px] font-medium text-[#10B981] hover:bg-[#10B981]/18"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Send on WhatsApp</span>
                      </a>
                    );
                  })()}
                </div>
              )}
            </section>
          )}

          {/* Quick Task Assignment */}
          <section className="space-y-1.5">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[#556072]">
              Assign Directive
            </h3>
            <form onSubmit={handleAssignQuickTask} className="flex gap-1.5">
              <input
                type="text"
                value={quickTaskTitle}
                onChange={(e) => setQuickTaskTitle(e.target.value)}
                placeholder={`Task for ${presence.shortName}…`}
                className="min-h-[38px] min-w-0 flex-1 rounded-[8px] border border-white/[0.1] bg-[#05070A]/75 px-3 text-xs text-[#F4F6FA] placeholder-[#556072] focus:border-[#38BDF8] focus:outline-none"
              />
              <button
                type="submit"
                disabled={busy || !quickTaskTitle.trim()}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-[8px] bg-[#38BDF8] px-3 text-xs font-semibold text-[#05070A] hover:bg-[#38BDF8]/90 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send</span>
              </button>
            </form>
          </section>

          {/* Status Controls */}
          <section className="space-y-1.5">
            <h3 className="text-[10px] font-semibold uppercase tracking-wider text-[#556072]">
              Governance Control
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {agent.status === 'ACTIVE' ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await onSetAgentStatus(agent.id, 'PAUSED');
                    setFeedback(`${presence.shortName} paused.`);
                  }}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[8px] border border-white/[0.1] bg-white/[0.04] px-3 text-xs font-medium text-[#F4F6FA] hover:border-[#D4A853]/45 hover:text-[#D4A853] disabled:opacity-50"
                >
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await onSetAgentStatus(agent.id, 'ACTIVE');
                    setFeedback(`${presence.shortName} activated.`);
                  }}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[8px] border border-[#10B981]/35 bg-[#10B981]/12 px-3 text-xs font-medium text-[#10B981] hover:bg-[#10B981]/20 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  Activate
                </button>
              )}

              <button
                type="button"
                disabled={busy || agent.status === 'QUARANTINED'}
                onClick={async () => {
                  await onSetAgentStatus(agent.id, 'QUARANTINED');
                  setFeedback(`${presence.shortName} quarantined (ASI03 lock).`);
                }}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[8px] border border-[#EF4444]/30 bg-[#EF4444]/10 px-3 text-xs font-medium text-[#EF4444] hover:bg-[#EF4444]/20 disabled:opacity-40"
              >
                {agent.status === 'QUARANTINED' ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" />
                )}
                {agent.status === 'QUARANTINED' ? 'Locked' : 'Quarantine'}
              </button>
            </div>
          </section>

          {/* Inspector Sub-Tabs: Memory & Audit vs SOP Prompts */}
          <section className="space-y-2.5">
            <div className="flex border-b border-white/[0.08]">
              <button
                type="button"
                onClick={() => setDrawerTab('logs')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 border-b-2 px-3 text-[11px] font-medium ${
                  drawerTab === 'logs'
                    ? 'border-[#38BDF8] text-[#F4F6FA]'
                    : 'border-transparent text-[#8B95A7] hover:text-[#F4F6FA]'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                Logs ({metrics.recentMemory.length + metrics.recentAudits.length})
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('prompts')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 border-b-2 px-3 text-[11px] font-medium ${
                  drawerTab === 'prompts'
                    ? 'border-[#38BDF8] text-[#F4F6FA]'
                    : 'border-transparent text-[#8B95A7] hover:text-[#F4F6FA]'
                }`}
              >
                <History className="h-3.5 w-3.5" />
                SOP ({metrics.promptVersions.length})
              </button>
            </div>

            {drawerTab === 'logs' ? (
              <div className="space-y-2.5">
                {metrics.recentAudits.length === 0 && metrics.recentMemory.length === 0 ? (
                  <p className="rounded-[8px] border border-white/[0.06] bg-[#05070A]/55 px-3 py-2.5 text-[11px] text-[#556072]">
                    No audit or memory entries recorded for {presence.shortName} yet.
                  </p>
                ) : (
                  <>
                    {metrics.recentMemory.slice(0, 3).map((m) => (
                      <div
                        key={m.id}
                        className="rounded-[8px] border border-white/[0.07] bg-[#05070A]/60 px-3 py-2 text-[11px]"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#556072]">
                          <span className="truncate">{m.namespace}</span>
                          <span className="shrink-0 tabular-nums">{m.createdAt.slice(11, 19)}</span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[#8B95A7]">{m.content}</p>
                      </div>
                    ))}
                    {metrics.recentAudits.slice(0, 4).map((entry) => (
                      <div
                        key={entry.seq}
                        className="rounded-[8px] border border-white/[0.07] bg-[#05070A]/60 px-3 py-2 text-[11px]"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                          <span className="font-medium text-[#38BDF8]">
                            #{entry.seq} · {entry.eventType}
                          </span>
                          <span
                            className={
                              entry.outcome === 'DENY'
                                ? 'text-[#EF4444]'
                                : entry.outcome === 'PAUSED'
                                  ? 'text-[#D4A853]'
                                  : 'text-[#10B981]'
                            }
                          >
                            {entry.outcome}
                          </span>
                        </div>
                        <p className="mt-1 text-[#8B95A7]">{entry.details}</p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {metrics.promptVersions.length === 0 ? (
                  <p className="rounded-[8px] border border-white/[0.06] bg-[#05070A]/55 px-3 py-2.5 text-[11px] text-[#8B95A7]">
                    Active SOP v{agent.activePromptVersion} is baseline-signed.
                  </p>
                ) : (
                  metrics.promptVersions.map((pv) => {
                    const isCurrent = pv.version === agent.activePromptVersion;
                    return (
                      <div
                        key={pv.id}
                        className="rounded-[8px] border border-white/[0.07] bg-[#05070A]/60 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#F4F6FA]">
                            v{pv.version}{' '}
                            {isCurrent && (
                              <span className="font-sans font-medium text-[#10B981]">
                                · Active
                              </span>
                            )}
                          </span>
                          {!isCurrent && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={async () => {
                                await onRollbackPrompt(agent.id, pv.version);
                                setFeedback(
                                  `Rolled back ${presence.shortName} to SOP v${pv.version}.`,
                                );
                              }}
                              className="inline-flex min-h-[28px] items-center gap-1 rounded-[6px] border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-2 text-[10px] font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20 disabled:opacity-50"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Rollback
                            </button>
                          )}
                        </div>
                        <p className="mt-1 text-[10px] text-[#8B95A7]">
                          {pv.label} · {pv.authoredBy}
                        </p>
                        <p className="mt-1 line-clamp-3 font-mono text-[10px] text-[#556072]">
                          {pv.systemPrompt}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
