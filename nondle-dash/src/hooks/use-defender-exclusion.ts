import { useEffect, useRef } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { currentPlatform } from "@/lib/current-platform";


const FIRST_RUN_KEY = 'defender-exclusion-requested'

/**
 * Hook to add app to Windows Defender exclusions on first run
 * Runs silently in background without UI interference
 */
export function useDefenderExclusion() {
  const hasRunRef = useRef(false)

  useEffect(() => {
    // Only run once per session
    if (hasRunRef.current) return
    hasRunRef.current = true

    const setupDefenderExclusion = async () => {
      try {
        // Check if this is Windows
        if (currentPlatform !== 'windows') {
          return // Not Windows, skip
        }

        // Check if we've already requested this in a previous session
        const hasRequested = localStorage.getItem(FIRST_RUN_KEY)
        if (hasRequested === 'true') {
          return
        }

        // Fire and forget - doesn't block UI
        await invoke('add_to_defender_exclusions')

        // Mark that we've requested this
        localStorage.setItem(FIRST_RUN_KEY, 'true')
      } catch (error) {
        // Silently ignore - this requires admin rights and user must approve
        // If they deny it, we don't keep bothering them
        console.debug('Windows Defender exclusion setup skipped or denied')
      }
    }

    setupDefenderExclusion()
  }, [])
}
