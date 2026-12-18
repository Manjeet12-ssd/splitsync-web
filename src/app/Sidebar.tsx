import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  KanbanSquare,
  List,
  Plus,
  Layers,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { SplitSyncLogo } from '../components/ui/SplitSyncLogo';
import { useAppStore } from '../store/useAppStore';
import { SPRINTS, WORKSPACES, type Task } from '../types/task';

interface SidebarProps {
  tasks: Task[];
}

export function Sidebar({ tasks }: SidebarProps) {
  const collapsed = useAppStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);
  const mobileOpen = useAppStore((s) => s.mobileSidebarOpen);
  const setMobileOpen = useAppStore((s) => s.setMobileSidebarOpen);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const setWorkspace = useAppStore((s) => s.setWorkspace);
  const activeSprint = useAppStore((s) => s.activeSprint);
  const setActiveSprint = useAppStore((s) => s.setActiveSprint);
  const openCreateModal = useAppStore((s) => s.openCreateModal);

  const navItems = [
    { to: '/board', label: 'Board', icon: KanbanSquare, count: tasks.length },
    { to: '/list', label: 'List', icon: List, count: tasks.length },
    { to: '/timeline', label: 'Timeline', icon: CalendarRange, count: tasks.length },
  ];

  const renderContent = (isMobile = false) => (
    <div className="flex h-full flex-col">
      {/* Logo Row */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#E4E4E7] px-3 dark:border-[#27272A]">
        <SplitSyncLogo compact={collapsed && !isMobile} />
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded p-1 text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded p-1 text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-white"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {/* Workspace Switcher */}
      {(!collapsed || isMobile) && (
        <div className="border-b border-[#E4E4E7] p-3 dark:border-[#27272A]">
          <label className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
            <Layers className="h-3 w-3" />
            Workspace
          </label>
          <select
            value={activeWorkspaceId}
            onChange={(e) => setWorkspace(e.target.value)}
            aria-label="Select workspace"
            className="w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-medium text-[#09090B] focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
          >
            {WORKSPACES.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.key} · {ws.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Quick Create */}
      <div className="p-2.5">
        <button
          type="button"
          onClick={() => {
            openCreateModal('todo');
            if (isMobile) setMobileOpen(false);
          }}
          className={`flex w-full items-center justify-center gap-1.5 rounded-md bg-[#6366F1] py-1.5 text-xs font-semibold text-white transition hover:bg-[#5558E6] ${
            collapsed && !isMobile ? 'px-0' : 'px-3'
          }`}
          title="New task (C)"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" />
          {(!collapsed || isMobile) && (
            <>
              <span className="flex-1 text-left">New task</span>
              <kbd className="rounded bg-white/15 px-1 font-mono text-[9px]">C</kbd>
            </>
          )}
        </button>
      </div>

      {/* Views */}
      <nav className="space-y-0.5 px-2" aria-label="Workspace views">
        {(!collapsed || isMobile) && (
          <p className="px-2 pt-1 pb-1 text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
            Views
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => {
                if (isMobile) setMobileOpen(false);
              }}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-[#6366F1]/12 text-[#4F46E5] dark:bg-[#6366F1]/20 dark:text-[#E0E7FF]'
                    : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]'
                }`
              }
              title={item.label}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1">{item.label}</span>
                  <span className="font-mono text-[10px] text-[#71717A] tabular-nums dark:text-[#A1A1AA]">
                    {item.count}
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Sprint Filters */}
      {(!collapsed || isMobile) && (
        <div className="mt-5 space-y-0.5 px-2">
          <p className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
            Sprints
          </p>
          {SPRINTS.map((sprint) => {
            const active = activeSprint === sprint;
            const count =
              sprint === 'All Sprints'
                ? tasks.length
                : tasks.filter((t) => t.sprint === sprint).length;
            return (
              <button
                key={sprint}
                type="button"
                onClick={() => {
                  setActiveSprint(sprint);
                  if (isMobile) setMobileOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition ${
                  active
                    ? 'bg-[#E4E4E7]/80 font-semibold text-[#09090B] dark:bg-[#18181B] dark:text-[#F4F4F5]'
                    : 'text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]/60 dark:hover:text-[#F4F4F5]'
                }`}
              >
                <span>{sprint}</span>
                <span className="font-mono text-[10px] tabular-nums opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Footer Shortcut Hint */}
      {(!collapsed || isMobile) && (
        <div className="mt-auto border-t border-[#E4E4E7] p-3 text-[11px] text-[#71717A] dark:border-[#27272A] dark:text-[#A1A1AA]">
          <div className="flex items-center justify-between">
            <span>Command Menu</span>
            <kbd className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[10px] dark:border-[#27272A] dark:bg-[#18181B]">
              ⌘K
            </kbd>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span>Undo / Redo</span>
            <kbd className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[10px] dark:border-[#27272A] dark:bg-[#18181B]">
              ⌘Z
            </kbd>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#E4E4E7] bg-white transition-[width] duration-150 md:block dark:border-[#27272A] dark:bg-[#111116] ${
          collapsed ? 'w-[58px]' : 'w-[228px]'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[65] flex md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[248px] border-r border-[#E4E4E7] bg-white shadow-2xl dark:border-[#27272A] dark:bg-[#111116]">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
