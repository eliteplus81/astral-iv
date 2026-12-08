import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { readPracticeArea } from './framework/practiceAreas'
import { useUniverseStore } from './store/useUniverseStore'

const search = window.location.search
const playsRelay = new URLSearchParams(search).get('story') === 'relay'
const practiceArea = readPracticeArea(search)
if (playsRelay || practiceArea) {
  const reading = useUniverseStore.getState()
  if (reading.userCoreIndex === null) reading.previewSampleStory()
  reading.setStoryStep(practiceArea ? 5 : 1, false)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
