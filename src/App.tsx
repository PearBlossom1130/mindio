import { useEffect } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { MindMapCanvas } from './components/MindMapCanvas';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { useMindMapStore } from './store/mindMapStore';

export default function App() {
  const darkMode = useMindMapStore((s) => s.darkMode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <ReactFlowProvider>
      <div
        className={`h-screen w-screen flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden`}
      >
        <Toolbar />
        <div className="flex flex-1 overflow-hidden">
          <MindMapCanvas />
          <Sidebar />
        </div>
      </div>
    </ReactFlowProvider>
  );
}
