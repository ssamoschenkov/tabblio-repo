import { useState } from 'react';
import { useStore } from '@/stores/useStore';
import { Plus, Columns } from 'lucide-react';
import { ColumnManager } from './ColumnManager';

export const Toolbar: React.FC = () => {
  const { getActiveTable, addRow } = useStore();
  const [showColumnManager, setShowColumnManager] = useState(false);
  const activeTable = getActiveTable();

  if (!activeTable) {
    return null;
  }

  const handleAddRow = () => {
    addRow(activeTable.id);
  };

  return (
    <>
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'white',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 600 }}>{activeTable.name}</h1>
          <span style={{ color: '#666', fontSize: '14px' }}>
            {activeTable.rows.length} rows
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={handleAddRow}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              fontSize: '14px',
            }}
          >
            <Plus size={16} />
            Add Row
          </button>

          <button
            onClick={() => setShowColumnManager(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              fontSize: '14px',
            }}
          >
            <Columns size={16} />
            Manage Columns
          </button>
        </div>
      </div>

      {showColumnManager && (
        <ColumnManager
          tableId={activeTable.id}
          onClose={() => setShowColumnManager(false)}
        />
      )}
    </>
  );
};
