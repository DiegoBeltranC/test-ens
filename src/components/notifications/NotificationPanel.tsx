import { useState, useCallback, useEffect, useRef } from 'react';
import type { Notification, TabType, TypeFilter } from '../../types/notification';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: TabType;
  onSetTab: (tab: TabType) => void;
  typeFilter: TypeFilter;
  onSetTypeFilter: (type: TypeFilter) => void;
  selected: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onClearSelection: () => void;
  visible: Notification[];
  counts: { unread: number; all: number; trash: number; action: number };
  onMarkAllRead: () => void;
  onBulkRead: () => void;
  onBulkTrash: () => void;
  onTrash: (id: string) => void;
  onRestore: (id: string) => void;
  onEmptyTrash: () => void;
  onOpenNotification: (id: string) => void;
}

const GROUP_LABELS: Record<string, string> = {
  today: 'Today',
  week: 'Earlier this week',
  older: 'Older',
};

const TYPE_LABELS: Record<TypeFilter, string> = {
  all: 'All',
  action: 'Action needed',
  mentions: '@Mentions',
  Leads: 'Leads',
  Clients: 'Clients',
  Projects: 'Projects',
};

const TEMP_CLASS: Record<string, string> = {
  action: 'bg-[#FFF3ED] text-[#FF7000]',
  done: 'bg-[#E8F5EE] text-[#2D7A4F]',
  info: 'bg-[rgba(119,133,139,0.16)] text-[#4A5C63]',
};

function renderTitleHtml(html: string) {
  const parts = html.split(/(<b>.*?<\/b>|<span class="quiet">.*?<\/span>)/g);
  return parts.map((part, i) => {
    const boldMatch = part.match(/^<b>(.*)<\/b>$/);
    if (boldMatch) return <b key={i}>{boldMatch[1]}</b>;
    const quietMatch = part.match(/^<span class="quiet">(.*)<\/span>$/);
    if (quietMatch) {
      const inner = quietMatch[1].split(/(<b>.*?<\/b>)/g);
      return (
        <span key={i} className="font-semibold text-[#6B6560]">
          {inner.map((seg, j) => {
            const bMatch = seg.match(/^<b>(.*)<\/b>$/);
            if (bMatch) return <b key={j}>{bMatch[1]}</b>;
            return seg;
          })}
        </span>
      );
    }
    return part;
  });
}

function IconSvg({ name, className = '' }: { name: string; className?: string }) {
  const props = { fill: 'none' as const, viewBox: '0 0 24 24', stroke: 'currentColor', strokeWidth: 2, className };
  switch (name) {
    case 'mention':
      return <svg {...props}><circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 006 0v-1a10 10 0 10-3.92 7.94" /></svg>;
    case 'comment':
      return <svg {...props}><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z" /></svg>;
    case 'lead':
      return <svg {...props}><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></svg>;
    case 'assign':
      return <svg {...props}><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>;
    case 'task':
      return <svg {...props}><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" /></svg>;
    case 'cal':
      return <svg {...props}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>;
    case 'permit':
      return <svg {...props}><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" /></svg>;
    case 'payment':
      return <svg {...props}><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>;
    case 'doc':
      return <svg {...props}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>;
    case 'inspect':
      return <svg {...props}><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>;
    case 'done':
      return <svg {...props}><path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
    default:
      return null;
  }
}

export function NotificationPanel({
  isOpen, onClose, activeTab, onSetTab, typeFilter, onSetTypeFilter,
  selected, onToggleSelect, onToggleSelectAll, onClearSelection,
  visible, counts, onMarkAllRead, onBulkRead, onBulkTrash,
  onTrash, onRestore, onEmptyTrash, onOpenNotification,
}: NotificationPanelProps) {
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const selCount = selected.size;
  const isBulk = selCount > 0 && activeTab !== 'trash';
  const typeFilterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!typeMenuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (typeFilterRef.current && !typeFilterRef.current.contains(e.target as Node)) {
        setTypeMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [typeMenuOpen]);

  const handleTriggerClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setTypeMenuOpen(prev => !prev);
  }, []);

  const handleTypeSelect = useCallback((type: TypeFilter) => {
    onSetTypeFilter(type);
    setTypeMenuOpen(false);
  }, [onSetTypeFilter]);

  return (
    <aside
      className={`fixed top-0 right-0 bottom-0 w-[416px] bg-white z-[300] border-l border-[#DDD9D2] shadow-[-8px_0_30px_rgba(0,0,0,0.10)] flex flex-col transition-transform duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      <div className="pt-5 px-[22px] pb-3.5 border-b border-[#DDD9D2]">
        <div className="flex items-center justify-between">
          <div className="text-[21px] font-extrabold tracking-[-0.02em]">Notifications</div>
          <div className="flex items-center gap-2.5">
            <button
              className={`bg-transparent border-none font-[Manrope] text-[13px] font-bold text-[#4A5C63] cursor-pointer p-0 hover:underline ${
                counts.unread === 0 ? 'text-[#9B9590] cursor-not-allowed no-underline hover:no-underline' : ''
              }`}
              onClick={onMarkAllRead}
              disabled={counts.unread === 0}
            >
              Mark all as read
            </button>
            <button
              className="w-[34px] h-[34px] rounded-lg border border-[#DDD9D2] bg-white text-[#59585A] flex items-center justify-center cursor-pointer hover:border-[#77858B] hover:text-[#1E1E1E]"
              onClick={onClose}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
        <div className="flex gap-[22px] mt-4">
          {(['unread', 'all', 'trash'] as TabType[]).map(tab => {
            const isActive = activeTab === tab;
            const count = tab === 'unread' ? counts.unread : tab === 'all' ? counts.all : counts.trash;
            const hasAction = tab === 'unread' && counts.action > 0;
            return (
              <button
                key={tab}
                className={`relative bg-transparent border-none font-[Manrope] text-sm font-semibold cursor-pointer pb-3 flex items-center gap-[7px] transition-colors ${
                  isActive ? 'text-[#1E1E1E]' : 'text-[#6B6560] hover:text-[#1E1E1E]'
                } ${isActive ? 'after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-px after:h-[3px] after:bg-[#77858B] after:rounded-sm' : ''}`}
                onClick={() => onSetTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                <span
                  className={`text-[11px] font-extrabold py-px px-[7px] rounded-[10px] ${
                    isActive
                      ? hasAction
                        ? 'bg-[#FF7000] text-white'
                        : 'bg-[#77858B] text-white'
                      : 'bg-[#EAE2D9] text-[#59585A]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`py-[11px] px-[22px] border-b border-[#DDD9D2] flex items-center justify-between min-h-[47px] ${isBulk ? 'bg-[rgba(119,133,139,0.10)]' : ''}`}>
        {isBulk ? (
          <>
            <div className="flex items-center gap-3.5">
              <span className="text-[13px] font-bold text-[#4A5C63]">{selCount} selected</span>
              <button className="bg-transparent border-none font-[Manrope] text-[13px] font-bold text-[#4A5C63] cursor-pointer inline-flex items-center gap-1.5" onClick={onBulkRead}>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><polyline points="20 6 9 17 4 12" /></svg>
                Mark read
              </button>
              <button className="bg-transparent border-none font-[Manrope] text-[13px] font-bold text-[#D40000] cursor-pointer inline-flex items-center gap-1.5" onClick={onBulkTrash}>
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
                Trash
              </button>
            </div>
            <button className="bg-transparent border-none font-[Manrope] text-[13px] font-bold text-[#9B9590] cursor-pointer" onClick={onClearSelection}>
              Clear
            </button>
          </>
        ) : activeTab === 'trash' ? (
          <>
            <span className="text-sm font-semibold text-[#9B9590]">Trashed notifications</span>
            <button className="bg-transparent border-none font-[Manrope] text-[13px] font-bold text-[#D40000] cursor-pointer inline-flex items-center gap-1.5" onClick={onEmptyTrash}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
              Empty trash
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={onToggleSelectAll}>
              <div
                className={`w-[19px] h-[19px] rounded-[5px] border-[1.5px] bg-white flex items-center justify-center shrink-0 transition-all duration-[120ms] ${
                  visible.length > 0 && visible.every(n => selected.has(n.id))
                    ? 'bg-[#77858B] border-[#77858B]'
                    : 'border-[#DDD9D2]'
                }`}
              >
                <svg
                  className={`w-3 h-3 text-white transition-opacity ${
                    visible.length > 0 && visible.every(n => selected.has(n.id)) ? 'opacity-100' : 'opacity-0'
                  }`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-[#59585A]">Select all</span>
            </div>
            <div className="relative" ref={typeFilterRef}>
              <button
                className="flex items-center gap-1.5 bg-transparent border-none font-[Manrope] text-sm cursor-pointer text-[#59585A]"
                onClick={handleTriggerClick}
              >
                Type: <b className="text-[#4A5C63] font-bold">{TYPE_LABELS[typeFilter]}</b>
                <svg className="w-3.5 h-3.5 text-[#9B9590]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><polyline points="6 9 12 15 18 9" /></svg>
              </button>
              {typeMenuOpen && (
                <div className="absolute top-7 right-0 bg-white border border-[#DDD9D2] rounded-[10px] shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-1.5 w-[180px] z-50">
                  {(Object.keys(TYPE_LABELS) as TypeFilter[]).map(key => (
                    <div
                      key={key}
                      className={`py-2 px-2.5 rounded-[7px] text-[13px] font-semibold cursor-pointer flex items-center justify-between ${
                        typeFilter === key
                          ? 'bg-[rgba(119,133,139,0.10)] text-[#4A5C63]'
                          : 'text-[#59585A] hover:bg-[rgba(119,133,139,0.10)] hover:text-[#1E1E1E]'
                      }`}
                      onClick={() => handleTypeSelect(key)}
                    >
                      {TYPE_LABELS[key]}
                      <svg
                        className={`w-[13px] h-[13px] text-[#4A5C63] ${typeFilter === key ? 'opacity-100' : 'opacity-0'}`}
                        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {visible.length === 0 ? (
          <EmptyState tab={activeTab} typeFilter={typeFilter} />
        ) : (
          (['today', 'week', 'older'] as const).map(group => {
            const rows = visible.filter(n => n.group === group);
            if (!rows.length) return null;
            return (
              <div key={group}>
                <div className="text-[10px] font-extrabold tracking-[0.07em] uppercase text-[#9B9590] py-3.5 px-[22px] pb-1.5">
                  {GROUP_LABELS[group]}
                </div>
                {rows.map(n => (
                  <NotificationRow
                    key={n.id}
                    notification={n}
                    isTrash={activeTab === 'trash'}
                    isSelected={selected.has(n.id)}
                    onToggleSelect={onToggleSelect}
                    onOpen={onOpenNotification}
                    onTrash={onTrash}
                    onRestore={onRestore}
                  />
                ))}
              </div>
            );
          })
        )}
      </div>

      <div className="py-3 px-[22px] border-t border-[#DDD9D2] flex items-center justify-between">
        <span className="text-[11px] text-[#9B9590]">Cleared automatically after 30 days</span>
        <button
          className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#4A5C63] bg-transparent border-none cursor-pointer"
          onClick={() => alert('Notification settings (demo)')}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
          Settings
        </button>
      </div>
    </aside>
  );
}

function NotificationRow({
  notification: n, isTrash, isSelected, onToggleSelect, onOpen, onTrash, onRestore,
}: {
  notification: Notification;
  isTrash: boolean;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onOpen: (id: string) => void;
  onTrash: (id: string) => void;
  onRestore: (id: string) => void;
}) {
  const isUnread = !n.read && !isTrash;
  const showBar = isUnread;
  const barColor = n.action ? 'bg-[#FF7000]' : 'bg-[#77858B]';

  return (
    <div
      className={`group flex items-start gap-3 py-3.5 px-[22px] cursor-pointer relative transition-colors duration-[120ms] hover:bg-[#F9F5EE] not-last:border-b not-last:border-[#E7E6E8] ${
        isUnread ? 'bg-[#F9F5EE]' : ''
      } ${isSelected ? 'bg-[rgba(119,133,139,0.10)]' : ''}`}
      onClick={() => onOpen(n.id)}
    >
      {showBar && (
        <div className={`absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-sm ${barColor}`} />
      )}
      {!isTrash && (
        <div className="mt-px">
          <div
            className={`w-[19px] h-[19px] rounded-[5px] border-[1.5px] bg-white flex items-center justify-center shrink-0 transition-all duration-[120ms] ${
              isSelected ? 'bg-[#77858B] border-[#77858B]' : 'border-[#DDD9D2]'
            }`}
            onClick={(e) => { e.stopPropagation(); onToggleSelect(n.id); }}
          >
            <svg
              className={`w-3 h-3 text-white transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0'}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>
      )}
      <div className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${TEMP_CLASS[n.temp]}`}>
        <IconSvg name={n.icon} className="w-[19px] h-[19px]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-bold text-[#1E1E1E] leading-[1.3]">
          {renderTitleHtml(n.title)}
        </div>
        <div className="text-[12.5px] text-[#6B6560] mt-0.5">{n.sub}</div>
        {(n.action && !n.read && !isTrash) || n.slack ? (
          <div className="flex items-center gap-[7px] mt-[7px] flex-wrap">
            {n.action && !n.read && !isTrash && (
              <span className="inline-flex items-center gap-1 text-[9.5px] font-extrabold tracking-[0.04em] uppercase text-[#FF7000] bg-[#FFF3ED] py-0.5 px-2 rounded-[9px]">
                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                Action needed
              </span>
            )}
            {n.slack && (
              <span className="inline-flex items-center gap-1 text-[9.5px] font-extrabold text-[#4A154B] bg-[#F1E6F3] py-0.5 px-[7px] rounded-[5px]">
                <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 15a2 2 0 11-2-2h2v2zm1 0a2 2 0 014 0v5a2 2 0 11-4 0v-5zM9 6a2 2 0 11-2-2v2H5a2 2 0 010-4 2 2 0 012 2zm0 1a2 2 0 010 4H4a2 2 0 010-4h5zm9 2a2 2 0 112-2v2h-2zm-1 0a2 2 0 01-4 0V4a2 2 0 114 0v5zm-2 9a2 2 0 112 2h-2v-2zm0-1a2 2 0 010-4h5a2 2 0 010 4h-5z" />
                </svg>
                Slack
              </span>
            )}
          </div>
        ) : null}
      </div>
      <div className="flex flex-col items-end gap-2.5 shrink-0">
        <span className="text-xs text-[#9B9590] whitespace-nowrap">{n.time}</span>
        {isTrash ? (
          <button
            className="bg-transparent border-none cursor-pointer text-[#4A5C63] p-1 rounded-md flex"
            title="Restore"
            onClick={(e) => { e.stopPropagation(); onRestore(n.id); }}
          >
            <svg className="w-[15px] h-[15px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
            </svg>
          </button>
        ) : (
          <button
            className="bg-transparent border-none cursor-pointer p-1 rounded-md flex opacity-0 transition-all duration-[120ms] text-[#9B9590] group-hover:opacity-100 hover:text-[#D40000] hover:bg-[#FDECEC]"
            title="Move to trash"
            onClick={(e) => { e.stopPropagation(); onTrash(n.id); }}
          >
            <svg className="w-[15px] h-[15px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

function EmptyState({ tab, typeFilter }: { tab: TabType; typeFilter: TypeFilter }) {
  let title = "You're all caught up";
  let sub = 'New leads, @mentions, and booked calls will show up here.';
  let icon = 'bell';

  if (tab === 'trash') {
    title = 'Trash is empty';
    sub = 'Deleted notifications appear here for 30 days.';
    icon = 'trash';
  } else if (typeFilter !== 'all') {
    title = 'Nothing in this filter';
    sub = 'Try a different type or switch to All.';
  }

  return (
    <div className="text-center py-16 px-[30px] text-[#9B9590]">
      <div className="w-14 h-14 rounded-2xl bg-[rgba(119,133,139,0.10)] text-[#4A5C63] flex items-center justify-center mx-auto mb-4">
        {icon === 'bell' ? (
          <svg className="w-[26px] h-[26px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 01-3.46 0" />
          </svg>
        ) : (
          <svg className="w-[26px] h-[26px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
        )}
      </div>
      <div className="text-base font-bold text-[#59585A]">{title}</div>
      <div className="text-[13px] mt-[5px]">{sub}</div>
    </div>
  );
}
