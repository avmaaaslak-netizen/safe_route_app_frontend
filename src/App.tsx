import React, { useState } from 'react';
import { MainLayout } from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';

function App() {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <MainLayout isSidebarOpen={isSidebarOpen} setSidebarOpen={setSidebarOpen}>
      <Dashboard />
    </MainLayout>
  );
}

export default App;
