import { useState } from 'react';
import { useStore } from '@/stores/useStore';
import { Plus, Table2, Trash2 } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { tables, activeTableId, createTable, setActiveTable, deleteTable } = useStore();
  const [showNewTableInput, setShowNewTableInput] = useState(false);
  const [newTableName, setNewTableName] = useState('');

  const handleCreateTable = () => {
    if (newTableName.trim()) {
      createTable(newTableName.trim());
      setNewTableName('');
      setShowNewTableInput(false);
    }
  };

  const handleDeleteTable = (tableId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this table?')) {
      deleteTable(tableId);
    }
  };

  return (
    <div
      style={{
        width: '250px',
        backgroundColor: '#f8f9fa',
        borderRight: '1px solid #e0e0e0',
        display: 'flex',
        flexDirection: 'column',
        padding: '16px',
        gap: '8px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px',
        }}
      >
        <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Tables</h2>
        <button
          onClick={() => setShowNewTableInput(true)}
          style={{
            padding: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '14px',
          }}
          title="Add table"
        >
          <Plus size={16} />
        </button>
      </div>

      {showNewTableInput && (
        <div style={{ marginBottom: '8px' }}>
          <input
            type="text"
            value={newTableName}
            onChange={(e) => setNewTableName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateTable();
              if (e.key === 'Escape') {
                setShowNewTableInput(false);
                setNewTableName('');
              }
            }}
            onBlur={handleCreateTable}
            placeholder="Table name..."
            autoFocus
            style={{ width: '100%', fontSize: '14px' }}
          />
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {tables.map((table) => (
          <div
            key={table.id}
            onClick={() => setActiveTable(table.id)}
            style={{
              padding: '10px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              backgroundColor: activeTableId === table.id ? '#e3f2fd' : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              if (activeTableId !== table.id) {
                e.currentTarget.style.backgroundColor = '#f0f0f0';
              }
            }}
            onMouseLeave={(e) => {
              if (activeTableId !== table.id) {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
              <Table2 size={16} />
              <span style={{ fontSize: '14px', fontWeight: 500 }}>{table.name}</span>
            </div>
            <button
              onClick={(e) => handleDeleteTable(table.id, e)}
              style={{
                padding: '4px',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                opacity: 0.6,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '0.6';
              }}
              title="Delete table"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {tables.length === 0 && !showNewTableInput && (
        <div
          style={{
            padding: '20px',
            textAlign: 'center',
            color: '#666',
            fontSize: '14px',
          }}
        >
          No tables yet. Click + to create one.
        </div>
      )}
    </div>
  );
};
