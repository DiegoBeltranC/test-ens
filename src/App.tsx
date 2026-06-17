import './App.css';
import { PageHeader } from './components/layout/PageHeader';
import { Scrim } from './components/notifications/Scrim';
import { NotificationPanel } from './components/notifications/NotificationPanel';
import { useNotificationPanel } from './hooks/useNotificationPanel';

function App() {
  const {
    isOpen, togglePanel, closePanel,
    activeTab, setTab, typeFilter, setTypeFilter,
    selected, toggleSelect, toggleSelectAll, clearSelection,
    visible, counts,
    markAllRead, bulkRead, bulkTrash, trash, restore, emptyTrash, openNotification,
  } = useNotificationPanel();

  return (
    <>
      <PageHeader
        isBellActive={isOpen}
        onBellClick={togglePanel}
        actionCount={counts.action}
      />
      <Scrim show={isOpen} onClick={closePanel} />
      <NotificationPanel
        isOpen={isOpen}
        onClose={closePanel}
        activeTab={activeTab}
        onSetTab={setTab}
        typeFilter={typeFilter}
        onSetTypeFilter={setTypeFilter}
        selected={selected}
        onToggleSelect={toggleSelect}
        onToggleSelectAll={toggleSelectAll}
        onClearSelection={clearSelection}
        visible={visible}
        counts={counts}
        onMarkAllRead={markAllRead}
        onBulkRead={bulkRead}
        onBulkTrash={bulkTrash}
        onTrash={trash}
        onRestore={restore}
        onEmptyTrash={emptyTrash}
        onOpenNotification={openNotification}
      />
    </>
  );
}

export default App;
