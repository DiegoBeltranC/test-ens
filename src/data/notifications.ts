import type { Notification } from '../types/notification';

export const initialNotifications: Notification[] = [
  {
    id: 'a1', icon: 'mention', temp: 'action', group: 'today', domain: 'Clients',
    action: true, mention: true, read: false, time: '22m', anchor: 't1',
    title: '<b>Alix</b> mentioned you on <b>Sarah Chen</b>\u2019s message',
    sub: '\u201C@Josh can you cover the reschedule? Out Thurs\u201D',
  },
  {
    id: 'fb1', icon: 'comment', temp: 'info', group: 'today', domain: 'Clients',
    action: false, mention: false, read: false, time: '40m', anchor: 'feedback',
    title: '<b>Alex Johnson</b> left 3 comments on Round 2',
    sub: 'Budget feedback \u00b7 review before the Mar 19 call',
  },
  {
    id: 'a2', icon: 'lead', temp: 'action', group: 'today', domain: 'Leads',
    action: true, mention: false, read: false, time: '1h', anchor: 't2',
    title: '<b>Marcus Bell</b> is a new lead',
    sub: 'via website calculator \u00b7 primary bath + kitchen',
    slack: true,
  },
  {
    id: 'a3', icon: 'assign', temp: 'action', group: 'today', domain: 'Clients',
    action: true, mention: false, read: false, time: '3h', anchor: 't3',
    title: '<b>Lauren</b> assigned you the <b>Emily Park</b> conversation',
    sub: 'Cabinet finish samples \u2014 needs a reply',
  },
  {
    id: 'a4', icon: 'task', temp: 'action', group: 'today', domain: 'Clients',
    action: true, mention: true, read: false, time: '5h', anchor: 'task',
    title: '<b>Colin</b> commented on task <b>Order cabinet samples \u2014 Torres</b>',
    sub: '\u201C@Josh confirm the walnut finish before I order\u201D',
  },
  {
    id: 'a5', icon: 'cal', temp: 'action', group: 'today', domain: 'Leads',
    action: true, mention: false, read: false, time: '5h', anchor: 't4',
    title: '<b>David Nguyen</b> booked an intro call',
    sub: 'via Cal.com \u00b7 Thu 3:00\u20133:30p \u2014 needs prep',
  },
  {
    id: 'a6', icon: 'permit', temp: 'action', group: 'week', domain: 'Projects',
    action: true, mention: false, read: false, time: '1d', anchor: 'project',
    title: '<b>Permit approved</b> \u2014 Brooks, 1500 Bouldin Ave',
    sub: 'Schedule the construction start date',
  },
  {
    id: 'f1', icon: 'cal', temp: 'done', group: 'week', domain: 'Clients',
    action: false, mention: false, read: true, time: '1d', anchor: 't5',
    title: '<span class="quiet"><b>Rachel Torres</b> booked a design call</span>',
    sub: 'via Cal.com \u00b7 Tue 1:00\u20132:00p',
  },
  {
    id: 'f2', icon: 'payment', temp: 'done', group: 'week', domain: 'Clients',
    action: false, mention: false, read: true, time: '2d', anchor: 'financials',
    title: '<span class="quiet"><b>$12,500</b> design deposit received</span>',
    sub: 'Stripe \u00b7 Olivia Brooks',
  },
  {
    id: 'f3', icon: 'doc', temp: 'info', group: 'week', domain: 'Clients',
    action: false, mention: false, read: true, time: '2d', anchor: 'document',
    title: '<span class="quiet"><b>Design Agreement</b> signed by Sarah Chen</span>',
    sub: 'DocuSign \u00b7 completed',
  },
  {
    id: 'f4', icon: 'inspect', temp: 'done', group: 'older', domain: 'Projects',
    action: false, mention: false, read: true, time: '3d', anchor: 'project',
    title: '<span class="quiet"><b>Framing inspection passed</b> \u2014 Torres</span>',
    sub: 'City of Austin \u00b7 88 Crestview Ln',
  },
  {
    id: 'f5', icon: 'done', temp: 'done', group: 'older', domain: 'Projects',
    action: false, mention: false, read: true, time: '1w', anchor: 'project',
    title: '<span class="quiet"><b>Project nearing completion</b> \u2014 Brooks</span>',
    sub: '95% \u00b7 closeout walkthrough upcoming',
  },
  {
    id: 'tr1', icon: 'lead', temp: 'action', group: 'older', domain: 'Leads',
    action: false, mention: false, read: true, time: '26d', anchor: 't6',
    title: '<span class="quiet"><b>James Patel</b> was a new lead</span>',
    sub: 'via form fill \u00b7 Zilker',
    trashed: true,
  },
  {
    id: 'tr2', icon: 'done', temp: 'done', group: 'older', domain: 'Projects',
    action: false, mention: false, read: true, time: '2 months', anchor: 'project',
    title: '<span class="quiet"><b>Project completed</b> \u2014 Hartford Rd</span>',
    sub: 'Closeout signed off',
    trashed: true,
  },
];
