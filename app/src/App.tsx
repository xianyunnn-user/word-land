import { Routes, Route, Navigate } from 'react-router'
import Home from './pages/Home'
import LearnPage from './pages/LearnPage'
import GamePage from './pages/GamePage'
import PetEstate from './pages/PetEstate'
import OnboardingPage from './pages/OnboardingPage'

function isFirstVisit(): boolean {
  return !localStorage.getItem('word_island_visited');
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={isFirstVisit() ? <Navigate to="/onboarding" replace /> : <Home />}
      />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/learn/:topicId" element={<LearnPage />} />
      <Route path="/game/:gameType" element={<GamePage />} />
      <Route path="/estate" element={<PetEstate />} />
    </Routes>
  )
}
