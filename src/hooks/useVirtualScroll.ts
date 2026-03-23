/**
 * Virtual Scrolling Implementation (no libraries)
 *
 * Approach:
 * - The scroll container has overflow-y: auto with a known height.
 * - A single inner div is set to totalRows * ROW_HEIGHT px to create correct scrollbar.
 * - On each scroll event, we compute startIndex and endIndex of visible rows,
 *   add a BUFFER of 5 rows above and below to prevent blank gaps on fast scroll.
 * - Each visible row is positioned absolutely at top = index * ROW_HEIGHT.
 * - Only visible + buffered rows are in the DOM — everything else is unmounted.
 * - requestAnimationFrame throttles scroll handler for 60fps smoothness.
 */

import { useState, useRef, useCallback, useEffect } from 'react'

export const ROW_HEIGHT = 48  // px, matches CSS

const BUFFER = 5

interface VirtualScrollState {
  startIndex: number
  endIndex: number
}

export function useVirtualScroll(totalRows: number) {
  const containerRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const [range, setRange] = useState<VirtualScrollState>({ startIndex: 0, endIndex: 30 })

  const computeRange = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const scrollTop = el.scrollTop
    const viewportH = el.clientHeight

    const rawStart = Math.floor(scrollTop / ROW_HEIGHT)
    const rawEnd = Math.ceil((scrollTop + viewportH) / ROW_HEIGHT)

    const startIndex = Math.max(0, rawStart - BUFFER)
    const endIndex = Math.min(totalRows - 1, rawEnd + BUFFER)

    setRange({ startIndex, endIndex })
  }, [totalRows])

  const onScroll = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(computeRange)
  }, [computeRange])

  // Recompute when totalRows changes (filter applied)
  useEffect(() => {
    computeRange()
  }, [totalRows, computeRange])

  // Also recompute on container resize
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(computeRange)
    ro.observe(el)
    return () => ro.disconnect()
  }, [computeRange])

  const totalHeight = totalRows * ROW_HEIGHT

  return { containerRef, onScroll, range, totalHeight }
}
