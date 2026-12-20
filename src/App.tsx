import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ReactLenis from 'lenis/react';
import './App.css';
import { ScrollToTop } from './components/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { OtherProjectsPage } from './pages/OtherProjectsPage';

function App() {
  return (
    <BrowserRouter>
      <ReactLenis root>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<OtherProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ReactLenis>
    </BrowserRouter>
  );
}

export default App;
