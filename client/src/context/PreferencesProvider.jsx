import { useState } from 'react'
import { PreferencesContext } from './PreferencesContext'
import { useFetch } from '../hooks/useFetch'
import { PREFERENCES_PATH, updatePreferences } from '../api/preferences'

function PreferencesProvider({ children }) {
  const { response, loading, error, retry, reload } = useFetch(PREFERENCES_PATH)
  const [saved, setSaved] = useState(null)

  const preferences = saved ?? response?.data ?? null
  const unit = preferences?.unit ?? 'celsius'
  const defaultLocation = preferences?.defaultLocation ?? null

  const savePreferences = async (changes) => {
    const result = await updatePreferences(changes)
    setSaved(result.data)
  }

  const refreshPreferences = () => {
    setSaved(null)
    reload()
  }

  const value = {
    unit,
    defaultLocation,
    preferencesLoading: loading,
    preferencesError: error,
    retryPreferences: retry,
    savePreferences,
    refreshPreferences,
  }

  return <PreferencesContext value={value}>{children}</PreferencesContext>
}

export default PreferencesProvider
