import { Route, Routes } from 'react-router'
import AppLayout from './components/AppLayout'
import HomePage from './pages/HomePage'
import WeatherPage from './pages/WeatherPage'
import FavouritesPage from './pages/FavouritesPage'
import GroupsPage from './pages/GroupsPage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="weather/:latitude/:longitude" element={<WeatherPage />} />
        <Route path="favourites" element={<FavouritesPage />} />
        <Route path="groups" element={<GroupsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
