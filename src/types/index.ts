// Column types supported by the system
export type ColumnType =
  | 'text'
  | 'number'
  | 'date'
  | 'select'
  | 'multiselect'
  | 'checkbox'
  | 'link'
  | 'formula';

// Select option with color
export interface SelectOption {
  id: string;
  label: string;
  color: string;
}

// Column definition
export interface Column {
  id: string;
  name: string;
  type: ColumnType;
  width?: number;
  frozen?: boolean;
  required?: boolean;
  // For select/multiselect columns
  options?: SelectOption[];
  // For link columns
  linkedTableId?: string;
  // For formula columns
  formula?: string;
}

// Row data
export interface Row {
  id: string;
  parentId?: string | null;
  level?: number;
  expanded?: boolean;
  [key: string]: any; // Dynamic columns
}

// Table definition
export interface Table {
  id: string;
  name: string;
  icon?: string;
  columns: Column[];
  rows: Row[];
  createdAt: number;
  updatedAt: number;
}

// Table relationship
export interface TableRelationship {
  id: string;
  sourceTableId: string;
  sourceColumnId: string;
  targetTableId: string;
  type: 'one-to-many' | 'many-to-many';
}

// Application state
export interface AppState {
  tables: Table[];
  relationships: TableRelationship[];
  activeTableId: string | null;
}
