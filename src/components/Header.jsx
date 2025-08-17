import React from 'react';

const Header = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'schedule', name: 'Calendario de Turnos' },
    { id: 'shiftDefinition', name: 'Definir Turnos' },
    { id: 'workers', name: 'Gestionar Trabajadores' }
  ];

  return (
    <header className="bg-blue-600 text-white shadow">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-4">
          <h1 className="text-2xl font-bold mb-4 md:mb-0">TurnoFácil</h1>
          <nav>
            <ul className="flex flex-wrap gap-2">
              {tabs.map(tab => (
                <li key={tab.id}>
                  <button
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors
                      ${activeTab === tab.id 
                        ? 'bg-white text-blue-600' 
                        : 'bg-blue-700 hover:bg-blue-800'}`}
                  >
                    {tab.name}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;