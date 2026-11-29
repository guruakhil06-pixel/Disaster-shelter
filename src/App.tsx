import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ShelterProvider } from './store/ShelterContext';
import { ToastProvider } from './store/ToastContext';
import { HomeDashboardPage } from './pages/HomeDashboardPage';
import { FamiliesPage } from './pages/FamiliesPage';
import { SheltersPage } from './pages/SheltersPage';
import { AllocatePage } from './pages/AllocatePage';
import { ResultsPage } from './pages/ResultsPage';
import { MonitoringPage } from './pages/MonitoringPage';
import { VisualizationPage } from './pages/VisualizationPage';
import { AlgorithmPage } from './pages/AlgorithmPage';
import { AboutPage } from './pages/AboutPage';

export function App() {
  return (
    <ToastProvider>
      <ShelterProvider>
        <BrowserRouter>
          <AppLayout>
            <Routes>
              <Route path="/" element={<HomeDashboardPage />} />
              <Route path="/families" element={<FamiliesPage />} />
              <Route path="/shelters" element={<SheltersPage />} />
              <Route path="/allocate" element={<AllocatePage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/monitoring" element={<MonitoringPage />} />
              <Route path="/visualization" element={<VisualizationPage />} />
              <Route path="/algorithm" element={<AlgorithmPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppLayout>
        </BrowserRouter>
      </ShelterProvider>
    </ToastProvider>
  );
}

export default App;
