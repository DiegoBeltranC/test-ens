import { useState, useCallback, useMemo } from 'react';
import type { Notification, TabType, TypeFilter } from '../types/notification';
import { initialNotifications } from '../data/notifications';

export function useNotificationPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('unread');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);

  const togglePanel = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const closePanel = useCallback(() => {
    setIsOpen(false);
  }, []);

  const setTab = useCallback((tab: TabType) => {
    setActiveTab(tab);
    setSelected(new Set());
    setTypeFilter('all');
  }, []);

  const visible = useMemo(() => {
    return notifications.filter(n => {
      if (activeTab === 'trash') return !!n.trashed;
      if (n.trashed) return false;
      if (activeTab === 'unread' && n.read) return false;
      if (typeFilter === 'all') return true;
      if (typeFilter === 'action') return n.action;
      if (typeFilter === 'mentions') return n.mention;
      return n.domain === typeFilter;
    });
  }, [notifications, activeTab, typeFilter]);

  const counts = useMemo(() => {
    const live = notifications.filter(n => !n.trashed);
    return {
      unread: live.filter(n => !n.read).length,
      all: live.length,
      trash: notifications.filter(n => n.trashed).length,
      action: live.filter(n => n.action && !n.read).length,
    };
  }, [notifications]);

  const toggleSelect = useCallback((id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelected(prev => {
      const allSelected = visible.length > 0 && visible.every(n => prev.has(n.id));
      if (allSelected) return new Set();
      return new Set(visible.map(n => n.id));
    });
  }, [visible]);

  const clearSelection = useCallback(() => {
    setSelected(new Set());
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => n.trashed ? n : { ...n, read: true }));
  }, []);

  const bulkRead = useCallback(() => {
    setNotifications(prev => prev.map(n =>
      selected.has(n.id) ? { ...n, read: true } : n
    ));
    setSelected(new Set());
  }, [selected]);

  const bulkTrash = useCallback(() => {
    setNotifications(prev => prev.map(n =>
      selected.has(n.id) ? { ...n, trashed: true } : n
    ));
    setSelected(new Set());
  }, [selected]);

  const trash = useCallback((id: string) => {
    setNotifications(prev => prev.map(n =>
      n.id === id ? { ...n, trashed: true } : n
    ));
    setSelected(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const restore = useCallback((id: string) => {
    setNotifications(prev => prev.map(n =>
      n.id === id ? { ...n, trashed: false } : n
    ));
  }, []);

  const emptyTrash = useCallback(() => {
    setNotifications(prev => prev.filter(n => !n.trashed));
  }, []);

  const openNotification = useCallback((id: string) => {
    setNotifications(prev => prev.map(n =>
      n.id === id ? { ...n, read: true } : n
    ));
  }, []);

  return {
    isOpen,
    togglePanel,
    closePanel,
    activeTab,
    setTab,
    typeFilter,
    setTypeFilter,
    selected,
    toggleSelect,
    toggleSelectAll,
    clearSelection,
    visible,
    counts,
    markAllRead,
    bulkRead,
    bulkTrash,
    trash,
    restore,
    emptyTrash,
    openNotification,
  };
}
