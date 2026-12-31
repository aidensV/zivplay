import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';

const HomeMenuPage = lazy(() => import('../menu'));
const PasarCeriaPage = lazy(() => import('../games/pasar-ceria'));
const PeternakanZiviPage = lazy(() => import('../games/peternakan-zivi'));
const KeretaZiviPage = lazy(() => import('../games/kereta-zivi'));
const DapurZiviPage = lazy(() => import('../games/dapur-zivi'));
const LautZiviPage = lazy(() => import('../games/laut-zivi'));
const BengkelZiviPage = lazy(() => import('../games/bengkel-zivi'));
const KebunBungaZiviPage = lazy(() => import('../games/kebun-bunga-zivi'));
const AngkasaZiviPage = lazy(() => import('../games/angkasa-zivi'));
const StudioLukisZiviPage = lazy(() => import('../games/studio-lukis-zivi'));

const GameLoadingFallback: React.FC = () => (
  <main
    style={{
      width: '100%',
      height: '100dvh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(180deg, #8ad8fa 0%, #c8eeff 60%, #ffe5a8 100%)',
      color: '#4a2c1d',
      fontWeight: 900,
      fontSize: '1.35rem'
    }}
    aria-label="Memuat permainan"
  >
    Memuat ZivPlay...
  </main>
);

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense fallback={<GameLoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomeMenuPage />} />
            <Route path="/games/pasar-ceria" element={<PasarCeriaPage />} />
            <Route path="/games/peternakan-zivi" element={<PeternakanZiviPage />} />
            <Route path="/games/kereta-zivi" element={<KeretaZiviPage />} />
            <Route path="/games/dapur-zivi" element={<DapurZiviPage />} />
            <Route path="/games/laut-zivi" element={<LautZiviPage />} />
            <Route path="/games/bengkel-zivi" element={<BengkelZiviPage />} />
            <Route path="/games/kebun-bunga-zivi" element={<KebunBungaZiviPage />} />
            <Route path="/games/angkasa-zivi" element={<AngkasaZiviPage />} />
            <Route path="/games/studio-lukis-zivi" element={<StudioLukisZiviPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  );
};
