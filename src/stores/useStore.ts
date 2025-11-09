import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from 'nanoid';
import type { AppState, Table, Column, Row, TableRelationship } from '@/types';

interface StoreState extends AppState {
  // Table actions
  createTable: (name: string) => string;
  deleteTable: (tableId: string) => void;
  updateTable: (tableId: string, updates: Partial<Table>) => void;
  setActiveTable: (tableId: string | null) => void;

  // Column actions
  addColumn: (tableId: string, column: Omit<Column, 'id'>) => void;
  updateColumn: (tableId: string, columnId: string, updates: Partial<Column>) => void;
  deleteColumn: (tableId: string, columnId: string) => void;
  reorderColumns: (tableId: string, columnIds: string[]) => void;
  toggleColumnFreeze: (tableId: string, columnId: string) => void;

  // Row actions
  addRow: (tableId: string, parentId?: string | null) => void;
  updateRow: (tableId: string, rowId: string, updates: Partial<Row>) => void;
  deleteRow: (tableId: string, rowId: string) => void;
  toggleRowExpanded: (tableId: string, rowId: string) => void;

  // Relationship actions
  addRelationship: (relationship: Omit<TableRelationship, 'id'>) => void;
  deleteRelationship: (relationshipId: string) => void;

  // Utility
  getTable: (tableId: string) => Table | undefined;
  getActiveTable: () => Table | undefined;
}

const DEFAULT_COLUMNS: Column[] = [
  {
    id: 'name',
    name: 'Name',
    type: 'text',
    width: 200,
    frozen: true,
    required: true,
  },
];

export const useStore = create<StoreState>()(
  persist(
    immer((set, get) => ({
      tables: [],
      relationships: [],
      activeTableId: null,

      // Table actions
      createTable: (name: string) => {
        const id = nanoid();
        set((state) => {
          state.tables.push({
            id,
            name,
            columns: [...DEFAULT_COLUMNS],
            rows: [],
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
          state.activeTableId = id;
        });
        return id;
      },

      deleteTable: (tableId: string) => {
        set((state) => {
          state.tables = state.tables.filter((t) => t.id !== tableId);
          if (state.activeTableId === tableId) {
            state.activeTableId = state.tables[0]?.id || null;
          }
          // Delete related relationships
          state.relationships = state.relationships.filter(
            (r) => r.sourceTableId !== tableId && r.targetTableId !== tableId
          );
        });
      },

      updateTable: (tableId: string, updates: Partial<Table>) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            Object.assign(table, updates);
            table.updatedAt = Date.now();
          }
        });
      },

      setActiveTable: (tableId: string | null) => {
        set({ activeTableId: tableId });
      },

      // Column actions
      addColumn: (tableId: string, column: Omit<Column, 'id'>) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            table.columns.push({
              ...column,
              id: nanoid(),
            });
            table.updatedAt = Date.now();
          }
        });
      },

      updateColumn: (tableId: string, columnId: string, updates: Partial<Column>) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            const column = table.columns.find((c) => c.id === columnId);
            if (column) {
              Object.assign(column, updates);
              table.updatedAt = Date.now();
            }
          }
        });
      },

      deleteColumn: (tableId: string, columnId: string) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            table.columns = table.columns.filter((c) => c.id !== columnId);
            // Remove column data from all rows
            table.rows.forEach((row) => {
              delete row[columnId];
            });
            table.updatedAt = Date.now();
          }
        });
      },

      reorderColumns: (tableId: string, columnIds: string[]) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            const columnMap = new Map(table.columns.map((c) => [c.id, c]));
            table.columns = columnIds.map((id) => columnMap.get(id)!).filter(Boolean);
            table.updatedAt = Date.now();
          }
        });
      },

      toggleColumnFreeze: (tableId: string, columnId: string) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            const column = table.columns.find((c) => c.id === columnId);
            if (column) {
              column.frozen = !column.frozen;
              table.updatedAt = Date.now();
            }
          }
        });
      },

      // Row actions
      addRow: (tableId: string, parentId: string | null = null) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            const newRow: Row = {
              id: nanoid(),
              parentId,
              level: parentId ? (table.rows.find((r) => r.id === parentId)?.level ?? 0) + 1 : 0,
              expanded: false,
            };

            // Initialize column values
            table.columns.forEach((col) => {
              if (col.type === 'checkbox') {
                newRow[col.id] = false;
              } else if (col.type === 'multiselect') {
                newRow[col.id] = [];
              } else {
                newRow[col.id] = '';
              }
            });

            // Insert after parent or at the end
            if (parentId) {
              const parentIndex = table.rows.findIndex((r) => r.id === parentId);
              if (parentIndex !== -1) {
                // Find the last child of this parent
                let insertIndex = parentIndex + 1;
                while (
                  insertIndex < table.rows.length &&
                  table.rows[insertIndex].level! > (table.rows[parentIndex].level ?? 0)
                ) {
                  insertIndex++;
                }
                table.rows.splice(insertIndex, 0, newRow);
              } else {
                table.rows.push(newRow);
              }
            } else {
              table.rows.push(newRow);
            }

            table.updatedAt = Date.now();
          }
        });
      },

      updateRow: (tableId: string, rowId: string, updates: Partial<Row>) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            const row = table.rows.find((r) => r.id === rowId);
            if (row) {
              Object.assign(row, updates);
              table.updatedAt = Date.now();
            }
          }
        });
      },

      deleteRow: (tableId: string, rowId: string) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            // Delete row and all its children recursively
            const deleteRowAndChildren = (id: string) => {
              const children = table.rows.filter((r) => r.parentId === id);
              children.forEach((child) => deleteRowAndChildren(child.id));
              table.rows = table.rows.filter((r) => r.id !== id);
            };
            deleteRowAndChildren(rowId);
            table.updatedAt = Date.now();
          }
        });
      },

      toggleRowExpanded: (tableId: string, rowId: string) => {
        set((state) => {
          const table = state.tables.find((t) => t.id === tableId);
          if (table) {
            const row = table.rows.find((r) => r.id === rowId);
            if (row) {
              row.expanded = !row.expanded;
            }
          }
        });
      },

      // Relationship actions
      addRelationship: (relationship: Omit<TableRelationship, 'id'>) => {
        set((state) => {
          state.relationships.push({
            ...relationship,
            id: nanoid(),
          });
        });
      },

      deleteRelationship: (relationshipId: string) => {
        set((state) => {
          state.relationships = state.relationships.filter((r) => r.id !== relationshipId);
        });
      },

      // Utility
      getTable: (tableId: string) => {
        return get().tables.find((t) => t.id === tableId);
      },

      getActiveTable: () => {
        const { tables, activeTableId } = get();
        return tables.find((t) => t.id === activeTableId);
      },
    })),
    {
      name: 'tabblio-storage',
    }
  )
);
