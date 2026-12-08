import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import '@fontsource/dotgothic16/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-600.css'
import '@fontsource/ibm-plex-sans/latin-700.css'
import './styles.css'
import { Layout } from './components/Layout'
import { TermProvider } from './components/Terms'
import { Home } from './pages/Home'
import { TipsIndex, Category, TipPage } from './pages/Tips'
import { Glossary } from './pages/Glossary'
import { Games, GamePage, RulesSection } from './pages/Games'
import { ShotMapPage } from './pages/ShotMap'
import { NotFound } from './pages/NotFound'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <TermProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="tips" element={<TipsIndex />} />
            <Route path="tips/:cat" element={<Category />} />
            <Route path="tips/:cat/:id" element={<TipPage />} />
            <Route path="glossary" element={<Glossary />} />
            <Route path="glossary/:id" element={<Glossary />} />
            <Route path="games" element={<Games />} />
            <Route path="games/:game" element={<GamePage />} />
            <Route path="games/:game/shots" element={<ShotMapPage />} />
            <Route path="games/:game/rules/:section" element={<RulesSection />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </TermProvider>
    </HashRouter>
  </StrictMode>
)
