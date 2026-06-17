export type NotificationTemp = 'action' | 'done' | 'info';
export type NotificationGroup = 'today' | 'week' | 'older';
export type NotificationDomain = 'Clients' | 'Leads' | 'Projects' | 'System';
export type NotificationIcon =
  | 'mention' | 'comment' | 'lead' | 'assign' | 'task'
  | 'cal' | 'permit' | 'payment' | 'doc' | 'inspect' | 'done';

export interface Notification {
  id: string;
  icon: NotificationIcon;
  temp: NotificationTemp;
  group: NotificationGroup;
  domain: NotificationDomain;
  action: boolean;
  mention: boolean;
  read: boolean;
  time: string;
  anchor: string;
  title: string;
  sub: string;
  slack?: boolean;
  trashed?: boolean;
}

export type TabType = 'unread' | 'all' | 'trash';
export type TypeFilter = 'all' | 'action' | 'mentions' | 'Leads' | 'Clients' | 'Projects';
