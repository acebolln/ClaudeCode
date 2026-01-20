import React, { useState } from 'react';
import { Sun, DollarSign, BarChart3, Settings as SettingsIcon } from 'lucide-react';
import type { TabType, CalculationMode, SimpleInputs, ExpertInputs, CalculationResults, FinancingResults, Scenario } from './types';
import { DEFAULT_SIMPLE_INPUTS, DEFAULT_EXPERT_INPUTS } from './utils/constants';
import { RechnerTab } from './components/tabs/RechnerTab';

// Placeholder tabs - to be implemented
const FinanzierungTab: React.FC = () => (
  <div className="p-12 text-center">
    <DollarSign className="w-16 h-16 mx-auto text-gray-300 mb-4" />
    <h2 className="text-xl font-semibold text-gray-700 mb-2">Finanzierung</h2>
    <p className="text-gray-500">Dieser Tab wird in Kürze verfügbar sein</p>
  </div>
);

const SzenarienTab: React.FC = () => (
  <div className="p-12 text-center">
    <BarChart3 className="w-16 h-16 mx-auto text-gray-300 mb-4" />
    <h2 className="text-xl font-semibold text-gray-700 mb-2">Szenarien-Manager</h2>
    <p className="text-gray-500">Dieser Tab wird in Kürze verfügbar sein</p>
  </div>
);

const SettingsTab: React.FC = () => (
  <div className="p-12 text-center">
    <SettingsIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
    <h2 className="text-xl font-semibold text-gray-700 mb-2">Einstellungen</h2>
    <p className="text-gray-500">Dieser Tab wird in Kürze verfügbar sein</p>
  </div>
);

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('rechner');
  const [mode, setMode] = useState<CalculationMode>('simple');
  const [simpleInputs, setSimpleInputs] = useState<SimpleInputs>(DEFAULT_SIMPLE_INPUTS);
  const [expertInputs, setExpertInputs] = useState<ExpertInputs>(DEFAULT_EXPERT_INPUTS);
  const [results, setResults] = useState<CalculationResults | null>(null);
  const [financingResults, setFinancingResults] = useState<FinancingResults | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);

  const handleSaveScenario = () => {
    if (!results) return;

    const scenario: Scenario = {
      id: `scenario-${Date.now()}`,
      name: `Szenario ${scenarios.length + 1}`,
      timestamp: Date.now(),
      mode,
      inputs: mode === 'simple' ? simpleInputs : expertInputs,
      results,
      financing: financingResults || undefined,
    };

    setScenarios([...scenarios, scenario]);
    alert(`Szenario "${scenario.name}" gespeichert!`);
  };

  const tabs = [
    { id: 'rechner' as TabType, label: 'Rechner', icon: Sun },
    { id: 'finanzierung' as TabType, label: 'Finanzierung', icon: DollarSign },
    { id: 'szenarien' as TabType, label: 'Szenarien', icon: BarChart3 },
    { id: 'settings' as TabType, label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-3">
            <Sun className="w-8 h-8 text-solar-yellow" />
            <h1 className="text-2xl font-bold text-gray-900">PV-Amortisationsrechner v2.0</h1>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors
                    ${
                      isActive
                        ? 'border-solar-yellow text-solar-yellow'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'rechner' && (
          <RechnerTab
            mode={mode}
            onModeChange={setMode}
            simpleInputs={simpleInputs}
            onSimpleInputsChange={setSimpleInputs}
            expertInputs={expertInputs}
            onExpertInputsChange={setExpertInputs}
            results={results}
            onResultsChange={setResults}
            financingResults={financingResults}
            onFinancingResultsChange={setFinancingResults}
            onSaveScenario={handleSaveScenario}
          />
        )}
        {activeTab === 'finanzierung' && <FinanzierungTab />}
        {activeTab === 'szenarien' && <SzenarienTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            PV-Amortisationsrechner v2.0 | Powered by React & TypeScript
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
