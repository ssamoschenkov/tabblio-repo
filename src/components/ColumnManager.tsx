import { useState } from 'react';
import { useStore } from '@/stores/useStore';
import type { Column, ColumnType, SelectOption } from '@/types';
import { X, Plus, Trash2, Lock, Unlock } from 'lucide-react';
import { COLORS, getRandomColor } from '@/utils/colors';

interface ColumnManagerProps {
  tableId: string;
  onClose: () => void;
}

export const ColumnManager: React.FC<ColumnManagerProps> = ({ tableId, onClose }) => {
  const { getTable, addColumn, updateColumn, deleteColumn, toggleColumnFreeze } = useStore();
  const table = getTable(tableId);

  const [editingColumn, setEditingColumn] = useState<Partial<Column> | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  if (!table) return null;

  const handleAddColumn = () => {
    setIsAddingNew(true);
    setEditingColumn({
      name: '',
      type: 'text',
      width: 150,
      frozen: false,
      options: [],
    });
  };

  const handleSaveColumn = () => {
    if (!editingColumn?.name) return;

    if (isAddingNew) {
      addColumn(tableId, editingColumn as Omit<Column, 'id'>);
    } else if (editingColumn.id) {
      updateColumn(tableId, editingColumn.id, editingColumn);
    }

    setEditingColumn(null);
    setIsAddingNew(false);
  };

  const handleDeleteColumn = (columnId: string) => {
    if (confirm('Are you sure you want to delete this column?')) {
      deleteColumn(tableId, columnId);
    }
  };

  const handleAddOption = () => {
    if (!editingColumn) return;
    const newOption: SelectOption = {
      id: `opt-${Date.now()}`,
      label: 'New Option',
      color: getRandomColor(),
    };
    setEditingColumn({
      ...editingColumn,
      options: [...(editingColumn.options || []), newOption],
    });
  };

  const handleUpdateOption = (index: number, updates: Partial<SelectOption>) => {
    if (!editingColumn?.options) return;
    const newOptions = [...editingColumn.options];
    newOptions[index] = { ...newOptions[index], ...updates };
    setEditingColumn({ ...editingColumn, options: newOptions });
  };

  const handleDeleteOption = (index: number) => {
    if (!editingColumn?.options) return;
    setEditingColumn({
      ...editingColumn,
      options: editingColumn.options.filter((_, i) => i !== index),
    });
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          width: '90%',
          maxWidth: '800px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Manage Columns</h2>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
          {!editingColumn && (
            <>
              <button
                onClick={handleAddColumn}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginBottom: '16px',
                }}
              >
                <Plus size={16} />
                Add Column
              </button>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {table.columns.map((column) => (
                  <div
                    key={column.id}
                    style={{
                      padding: '12px',
                      border: '1px solid #e0e0e0',
                      borderRadius: '6px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500 }}>{column.name}</div>
                      <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                        Type: {column.type}
                        {column.frozen && ' • Frozen'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => toggleColumnFreeze(tableId, column.id)}
                        style={{
                          padding: '6px',
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                        }}
                        title={column.frozen ? 'Unfreeze column' : 'Freeze column'}
                      >
                        {column.frozen ? <Lock size={16} /> : <Unlock size={16} />}
                      </button>

                      <button
                        onClick={() => setEditingColumn(column)}
                        style={{ padding: '6px 12px', fontSize: '14px' }}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDeleteColumn(column.id)}
                        style={{
                          padding: '6px',
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          color: '#ef4444',
                        }}
                        title="Delete column"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {editingColumn && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                  Column Name
                </label>
                <input
                  type="text"
                  value={editingColumn.name || ''}
                  onChange={(e) =>
                    setEditingColumn({ ...editingColumn, name: e.target.value })
                  }
                  style={{ width: '100%' }}
                  placeholder="Column name..."
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                  Column Type
                </label>
                <select
                  value={editingColumn.type || 'text'}
                  onChange={(e) =>
                    setEditingColumn({
                      ...editingColumn,
                      type: e.target.value as ColumnType,
                    })
                  }
                  style={{ width: '100%' }}
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                  <option value="select">Select</option>
                  <option value="multiselect">Multi-Select</option>
                  <option value="checkbox">Checkbox</option>
                  <option value="link">Link to Table</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                  Column Width
                </label>
                <input
                  type="number"
                  value={editingColumn.width || 150}
                  onChange={(e) =>
                    setEditingColumn({ ...editingColumn, width: Number(e.target.value) })
                  }
                  style={{ width: '100%' }}
                  min={50}
                  max={500}
                />
              </div>

              {(editingColumn.type === 'select' || editingColumn.type === 'multiselect') && (
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px',
                    }}
                  >
                    <label style={{ fontWeight: 500 }}>Options</label>
                    <button
                      onClick={handleAddOption}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '14px',
                        padding: '4px 8px',
                      }}
                    >
                      <Plus size={14} />
                      Add Option
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {editingColumn.options?.map((option, index) => (
                      <div
                        key={option.id}
                        style={{
                          display: 'flex',
                          gap: '8px',
                          alignItems: 'center',
                          padding: '8px',
                          border: '1px solid #e0e0e0',
                          borderRadius: '4px',
                        }}
                      >
                        <input
                          type="text"
                          value={option.label}
                          onChange={(e) =>
                            handleUpdateOption(index, { label: e.target.value })
                          }
                          style={{ flex: 1 }}
                          placeholder="Option label..."
                        />

                        <select
                          value={option.color}
                          onChange={(e) =>
                            handleUpdateOption(index, { color: e.target.value })
                          }
                          style={{ width: '120px' }}
                        >
                          {COLORS.map((color) => (
                            <option key={color.value} value={color.value}>
                              {color.name}
                            </option>
                          ))}
                        </select>

                        <div
                          style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '4px',
                            backgroundColor: option.color,
                          }}
                        />

                        <button
                          onClick={() => handleDeleteOption(index)}
                          style={{
                            padding: '4px',
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer',
                            color: '#ef4444',
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => {
                    setEditingColumn(null);
                    setIsAddingNew(false);
                  }}
                  style={{ padding: '8px 16px' }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveColumn}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                  }}
                  disabled={!editingColumn.name}
                >
                  Save
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
