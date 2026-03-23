import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'

const TICK_INTERVAL_MS = 3000

export function useCollabSimulation() {
  const tickSimUsers = useAppStore((s) => s.tickSimUsers)

  useEffect(() => {
    // Initial placement
    tickSimUsers()

    const interval = setInterval(tickSimUsers, TICK_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [tickSimUsers])
}
