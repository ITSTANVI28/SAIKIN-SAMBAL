import { Suspense, lazy, useState } from 'react';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext.js';
import { AssistantPanel } from './components/AssistantPanel.js';
import { Header, type ActiveTab } from './components/Header.js';

const SchemeExplorer = lazy(() =>
  import('./components/SchemeExplorer.js').then((mod) => ({ default: mod.SchemeExplorer })),
);
const EligibilityWizard = lazy(() =>
  import('./components/EligibilityWizard.js').then((mod) => ({ default: mod.EligibilityWizard })),
);
const DocumentChecklist = lazy(() =>
  import('./components/DocumentChecklist.js').then((mod) => ({ default: mod.DocumentChecklist })),
);

function SainikSambalShell() {
  const { t, announcement, announce } = useAccessibility();
  const [activeTab, setActiveTab] = useState<ActiveTab>('assistant');
  const [selectedSchemeId, setSelectedSchemeId] = useState<string | null>(null);

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    announce(`Switched to ${t.navTabs[tab]}`);
  };

  const handleOpenSchemeFromChild = (schemeId: string) => {
    setSelectedSchemeId(schemeId);
    setActiveTab('schemes');
    announce('Opened Welfare Schemes detail view');
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Screen-reader live status region */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      <Header activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Suspense
          fallback={
            <div
              role="status"
              className="hc-surface rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-600"
            >
              Loading section...
            </div>
          }
        >
          {activeTab === 'assistant' && (
            <AssistantPanel onOpenSchemeId={handleOpenSchemeFromChild} />
          )}
          {activeTab === 'schemes' && (
            <SchemeExplorer
              selectedSchemeId={selectedSchemeId}
              onSelectSchemeId={setSelectedSchemeId}
            />
          )}
          {activeTab === 'eligibility' && (
            <EligibilityWizard onOpenSchemeId={handleOpenSchemeFromChild} />
          )}
          {activeTab === 'documents' && <DocumentChecklist />}
        </Suspense>
      </main>

      <footer className="hc-surface border-t border-slate-200 bg-white px-4 py-6 text-xs text-slate-600">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p className="max-w-3xl">{t.footerDisclaimer}</p>
          <p className="font-semibold text-slate-800">PS 3 • Sainik Sambal</p>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <AccessibilityProvider>
      <SainikSambalShell />
    </AccessibilityProvider>
  );
}

export default App;
