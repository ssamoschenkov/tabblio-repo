import { useMemo, useCallback, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import type {
  ColDef,
  CellValueChangedEvent,
  GetDataPath,
  ICellRendererParams,
} from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import type { Table, Column } from '@/types';
import { useStore } from '@/stores/useStore';
import { SelectRenderer } from './SelectEditor';
import { ChevronRight, ChevronDown } from 'lucide-react';

interface DataGridProps {
  table: Table;
}

export const DataGrid: React.FC<DataGridProps> = ({ table }) => {
  const gridRef = useRef<AgGridReact>(null);
  const { updateRow, toggleRowExpanded } = useStore();

  // Custom cell renderer for tree hierarchy
  const TreeCellRenderer = useCallback((params: ICellRendererParams) => {
    const { data, node } = params;
    const hasChildren = node.allChildrenCount ? node.allChildrenCount > 0 : false;
    const level = data?.level || 0;
    const expanded = data?.expanded || false;

    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span style={{ width: `${level * 20}px` }} />
        {hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleRowExpanded(table.id, data.id);
              if (node.setExpanded) {
                node.setExpanded(!node.expanded);
              }
            }}
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              padding: '2px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        )}
        {!hasChildren && <span style={{ width: '20px' }} />}
        <span>{params.value}</span>
      </div>
    );
  }, [table.id, toggleRowExpanded]);

  // Convert columns to AG-Grid column definitions
  const columnDefs = useMemo<ColDef[]>(() => {
    return table.columns.map((col: Column, index: number) => {
      const baseColDef: ColDef = {
        field: col.id,
        headerName: col.name,
        editable: true,
        width: col.width || 150,
        pinned: col.frozen ? 'left' : undefined,
        resizable: true,
        sortable: true,
        filter: true,
      };

      // First column gets tree renderer
      if (index === 0) {
        baseColDef.cellRenderer = TreeCellRenderer;
        baseColDef.cellRendererParams = {
          suppressCount: true,
        };
      }

      switch (col.type) {
        case 'number':
          return {
            ...baseColDef,
            type: 'numericColumn',
            valueParser: (params) => Number(params.newValue),
          };

        case 'date':
          return {
            ...baseColDef,
            cellEditor: 'agDateStringCellEditor',
          };

        case 'checkbox':
          return {
            ...baseColDef,
            cellRenderer: 'agCheckboxCellRenderer',
            cellEditor: 'agCheckboxCellEditor',
          };

        case 'select':
          return {
            ...baseColDef,
            cellRenderer: (params: ICellRendererParams) => {
              if (!params.value) return null;
              return (
                <SelectRenderer
                  value={params.value}
                  options={col.options || []}
                  multiselect={false}
                />
              );
            },
            cellEditor: 'agSelectCellEditor',
            cellEditorParams: {
              values: col.options?.map((opt) => opt.id) || [],
            },
          };

        case 'multiselect':
          return {
            ...baseColDef,
            cellRenderer: (params: ICellRendererParams) => {
              if (!params.value || !Array.isArray(params.value)) return null;
              return (
                <SelectRenderer
                  value={params.value}
                  options={col.options || []}
                  multiselect={true}
                />
              );
            },
            editable: false, // Custom editor needed for multiselect
          };

        case 'link':
          return {
            ...baseColDef,
            cellRenderer: (params: ICellRendererParams) => {
              if (!params.value) return null;
              return (
                <span style={{ color: '#3b82f6', textDecoration: 'underline' }}>
                  {params.value}
                </span>
              );
            },
          };

        default:
          return baseColDef;
      }
    });
  }, [table.columns, TreeCellRenderer]);

  // Transform data for tree structure
  const rowData = useMemo(() => {
    return table.rows;
  }, [table.rows]);

  // Get data path for tree structure
  const getDataPath = useCallback<GetDataPath>((data: any) => {
    const path: string[] = [];
    let current = data;

    while (current) {
      path.unshift(current.id);
      current = table.rows.find((r) => r.id === current.parentId);
    }

    return path;
  }, [table.rows]);

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { data, colDef, newValue } = event;
      if (colDef.field) {
        updateRow(table.id, data.id, { [colDef.field]: newValue });
      }
    },
    [table.id, updateRow]
  );

  const defaultColDef = useMemo<ColDef>(() => ({
    flex: 1,
    minWidth: 100,
    resizable: true,
    sortable: true,
    filter: true,
  }), []);

  return (
    <div className="ag-theme-alpine" style={{ height: '100%', width: '100%' }}>
      <AgGridReact
        ref={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        treeData={true}
        getDataPath={getDataPath}
        groupDefaultExpanded={-1}
        animateRows={true}
        onCellValueChanged={onCellValueChanged}
        suppressDragLeaveHidesColumns={true}
        rowSelection="multiple"
        enableRangeSelection={true}
      />
    </div>
  );
};
