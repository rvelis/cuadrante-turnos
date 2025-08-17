import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ShiftSchedule from './components/ShiftSchedule';
import ShiftDefinition from './components/ShiftDefinition';
import WorkerManagement from './components/WorkerManagement';
import { AppProvider } from './context/AppContext';

function App() {
  const [activeTab, setActiveTab] = useState('schedule'); // 'schedule', 'shiftDefinition', 'workers'

  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="container mx-auto px-4 py-6 flex-grow overflow-auto">
          {activeTab === 'schedule' && <ShiftSchedule />}
          {activeTab === 'shiftDefinition' && <ShiftDefinition />}
          {activeTab === 'workers' && <WorkerManagement />}
        </main>
      </div>
    </AppProvider>
  );
}

export default App;