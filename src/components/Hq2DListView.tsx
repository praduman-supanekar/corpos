import React, { useMemo, useState } from 'react';
import {
  Activity,
  Box,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  Code2,
  Crown,
  FlaskConical,
  PauseCircle,
  Shield,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { PersistedCorpState } from '../core/types.ts';
import {
  getZoneForAgentId,
  OFFICE_ZONES,
  type AgentOfficePresence,
  type OfficeZoneId,
} from '../core/virtualOffice.ts';
import { AgentPortraitSvg } from './AgentDeskDrawer.tsx';
import { AgentStatusIndicator } from './HqCommandBar.tsx';

interface Hq2DListViewProps {
  state: PersistedCorpState;
  presences: AgentOfficePresence[];
  selectedAgentId: string | null;
  onSelectAgent: (agentId: string) => void;
  onFocusZoneIn3D: (zoneId: OfficeZoneId) => void;
  onFocusAgentIn3D: (agentId: string) => void;
}

const ZONE_ICONS: Record<
  OfficeZoneId,
  React.ComponentType<{ className?: string; style?: React.CSSProperties }>
> = {
  executive: Crown,
  cybersecurity: Shield,
  engineering: Code2,
  sales_growth: TrendingUp,
  ops_admin: Briefcase,
  rnd_data: FlaskConical,
};

export function Hq2DListView({
  state,
  presences,
  selectedAgentId,
  onSelectAgent,
  onFocusZoneIn3D,
  onFocusAgentIn3D,
}: Hq2DListViewProps) {
  const [selectedZone, setSelectedZone] = useState<OfficeZoneId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | AgentOfficePresence['visualState']
  >('all');

  const statusCounts = useMemo(() => {
    const working = presences.filter((p) => p.visualState === 'WORKING').length;
    const approval = presences.filter(
      (p) => p.visualState === 'AWAITING_APPROVAL',
    ).length;
    const standby = presences.filter((p) => p.visualState === 'IDLE').length;
    const paused = presences.filter((p) => p.visualState === 'PAUSED').length;
    const quarantined = presences.filter(
      (p) => p.visualState === 'QUARANTINED',
    ).length;
    return { working, approval, standby, paused, quarantined };
  }, [presences]);

  const filteredAgents = useMemo(() => {
    return presences.filter((p) => {
      if (selectedZone !== 'all' && p.zoneId !== selectedZone) return false;
      if (statusFilter !== 'all' && p.visualState !== statusFilter) return false;
      return true;
    });
  }, [presences, selectedZone, statusFilter]);

  return (
    <div
      data-testid="hq-2d-list-view"
      className="pixel-grid-bg h-dvh w-screen overflow-y-auto px-3 pb-24 pt-[76px] text-[#F4F6FA] sm:px-6"
    >
      <div className="mx-auto max-w-[1440px] space-y-6">
        {/* Typographic Telemetry Filter Bar */}
        <section
          aria-label="Real-time specialist status summary"
          className="grid grid-cols-2 gap-2 sm:grid-cols-5"
        >
          {(
            [
              {
                id: 'WORKING',
                label: 'Active',
                count: statusCounts.working,
                icon: Activity,
                dotColor: '#10B981',
              },
              {
                id: 'AWAITING_APPROVAL',
                label: 'Approval',
                count: statusCounts.approval,
                icon: CheckSquare,
                dotColor: '#D4A853',
              },
              {
                id: 'IDLE',
                label: 'Standby',
                count: statusCounts.standby,
                icon: CheckCircle2,
                dotColor: '#556072',
              },
              {
                id: 'PAUSED',
                label: 'Paused',
                count: statusCounts.paused,
                icon: PauseCircle,
                dotColor: '#556072',
              },
              {
                id: 'QUARANTINED',
                label: 'Locked',
                count: statusCounts.quarantined,
                icon: ShieldAlert,
                dotColor: '#EF4444',
              },
            ] as const
          ).map((item) => {
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setStatusFilter((prev) => (prev === item.id ? 'all' : item.id))
                }
                className={`flex min-h-[58px] items-center justify-between rounded-[6px] border-2 shadow-[3px_3px_0_#020409] px-3.5 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  active
                    ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10'
                    : 'border-white/[0.08] bg-[#0D1322] hover:border-white/[0.18]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#8B95A7]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: item.dotColor }}
                    />
                    <span>{item.label}</span>
                  </div>
                  <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F4F6FA]">
                    {item.count}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* 2D Spatial Department Floorplan Grid */}
        <section aria-label="Departments" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-[#8B95A7]">
              Floorplan Zones · {OFFICE_ZONES.length} Wings ({state.agents.length} Specialists)
            </h2>
            {selectedZone !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedZone('all')}
                className="text-xs font-medium text-[#38BDF8] hover:text-[#F4F6FA]"
              >
                All Zones
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {OFFICE_ZONES.map((zone) => {
              const Icon = ZONE_ICONS[zone.id];
              const zonePresences = presences.filter((p) => p.zoneId === zone.id);
              const activeCount = zonePresences.filter(
                (p) =>
                  p.visualState === 'WORKING' ||
                  p.visualState === 'AWAITING_APPROVAL',
              ).length;
              const isSelected = selectedZone === zone.id;
              const isExec = zone.id === 'executive';

              return (
                <div
                  key={zone.id}
                  className={`flex flex-col justify-between rounded-[6px] border-2 shadow-[4px_4px_0_#020409] p-3.5 ${
                    isSelected
                      ? 'border-[#38BDF8]/55 bg-[#0E131D]'
                      : 'border-white/[0.08] bg-[#0D1322] hover:border-white/[0.16]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedZone((prev) =>
                          prev === zone.id ? 'all' : zone.id,
                        )
                      }
                      className="flex min-w-0 flex-1 items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
                    >
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border-2 border-white/[0.08] bg-[#05070A]"
                        style={{
                          borderColor: isExec ? 'rgba(212,168,83,0.35)' : undefined,
                        }}
                      >
                        <Icon
                          className="h-4 w-4"
                          style={{ color: isExec ? '#D4A853' : '#8B95A7' }}
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-sm font-semibold tracking-[-0.02em] text-[#F4F6FA]">
                          {zone.name}
                        </h3>
                        <p className="mt-0.5 truncate text-[11px] text-[#8B95A7]">
                          {zone.subtitle}
                        </p>
                        <div className="mt-2 flex items-center gap-2 font-mono text-[10px] tabular-nums text-[#8B95A7]">
                          <span>{zonePresences.length} desks</span>
                          <span className="text-[#556072]">·</span>
                          <span className={activeCount > 0 ? 'text-[#10B981]' : 'text-[#556072]'}>
                            {activeCount > 0 ? `${activeCount} active` : 'Standby'}
                          </span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onFocusZoneIn3D(zone.id)}
                      aria-label={`Focus ${zone.name} in 3D HQ`}
                      className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-[7px] border border-white/[0.08] bg-[#05070A] px-2.5 text-[11px] font-medium text-[#8B95A7] hover:border-white/[0.18] hover:text-[#F4F6FA] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
                    >
                      <Box className="h-3 w-3 text-[#38BDF8]" />
                      <span>3D</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Clean Typographic Specialist Directory */}
        <section aria-label="Agent directory" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-[#8B95A7]">
              Specialists ({filteredAgents.length})
            </h2>
            {(selectedZone !== 'all' || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedZone('all');
                  setStatusFilter('all');
                }}
                className="text-xs font-medium text-[#38BDF8] hover:text-[#F4F6FA]"
              >
                Reset Filters
              </button>
            )}
          </div>

          {filteredAgents.length === 0 ? (
            <div className="rounded-[6px] border-2 shadow-[4px_4px_0_#020409] border-white/[0.08] bg-[#0D1322] p-8 text-center text-xs text-[#8B95A7]">
              No specialists currently match the active department or status filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAgents.map((presence) => {
                const zone = getZoneForAgentId(presence.agent.id);
                const isSelected = selectedAgentId === presence.agent.id;
                const currentTaskLine =
                  presence.activeTask?.title ||
                  (presence.pendingDeal
                    ? `${presence.pendingDeal.clientName} (${presence.pendingDeal.status.replace(/_/g, ' ')})`
                    : null);

                return (
                  <div
                    key={presence.agent.id}
                    className={`flex items-center justify-between gap-2 rounded-[6px] border-2 shadow-[3px_3px_0_#020409] p-2.5 ${
                      isSelected
                        ? 'border-[#38BDF8]/60 bg-[#38BDF8]/[0.08]'
                        : 'border-white/[0.08] bg-[#0D1322] hover:border-white/[0.16]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectAgent(presence.agent.id)}
                      className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
                    >
                      <AgentPortraitSvg presence={presence} size={40} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-display text-sm font-semibold tracking-[-0.02em] text-[#F4F6FA]">
                            {presence.shortName}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-[#556072]">
                            {presence.roleTag}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                          <AgentStatusIndicator visualState={presence.visualState} />
                          <span aria-hidden="true" className="text-[#556072]">·</span>
                          <span className="truncate text-[#8B95A7]">{zone.name}</span>
                        </div>
                        {currentTaskLine && (
                          <div className="mt-0.5 truncate text-[11px] text-[#8B95A7]">
                            {currentTaskLine}
                          </div>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onFocusAgentIn3D(presence.agent.id)}
                      aria-label={`Locate ${presence.shortName} in 3D HQ`}
                      title="Focus in 3D"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] border-2 border-white/[0.08] bg-[#05070A] text-[#8B95A7] hover:border-[#38BDF8]/50 hover:text-[#38BDF8] focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
                    >
                      <Box className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
