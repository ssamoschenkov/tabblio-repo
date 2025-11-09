import { useEffect } from 'react';
import { useStore } from './stores/useStore';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';
import { DataGrid } from './components/DataGrid';

function App() {
  const { getActiveTable, createTable, tables } = useStore();
  const activeTable = getActiveTable();

  // Create a default table if none exists
  useEffect(() => {
    if (tables.length === 0) {
      createTable('My First Table');
    }
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        width: '100%',
        overflow: 'hidden',
      }}
    >
      <Sidebar />

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {activeTable ? (
          <>
            <Toolbar />
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <DataGrid table={activeTable} />
            </div>
          </>
        ) : (
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#666',
              fontSize: '18px',
            }}
          >
            Select a table or create a new one to get started
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
