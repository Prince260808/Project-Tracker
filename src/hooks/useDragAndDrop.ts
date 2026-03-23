/**
 * Custom Drag-and-Drop Implementation
 *
 * Approach:
 * - Uses native HTML5 Drag Events (dragstart, dragover, drop, dragend) for mouse.
 * - Uses Pointer Events (pointerdown, pointermove, pointerup) for touch/stylus.
 * - A floating ghost element follows the cursor with rotate + scale transform.
 * - A placeholder <div> of matching height holds the original card's space while dragging.
 * - Valid drop columns highlight on dragover; invalid drops snap the card back.
 * - No external libraries used whatsoever.
 *
 * Snap-back: if dropped outside a valid column, dragend fires with no status change,
 * and the placeholder is removed — React re-renders the card in its original position.
 */

import { useRef, useCallback } from 'react'
import { useAppStore } from '../store/useAppStore'
import type { Status } from '../types'

interface DragState {
  taskId: string
  sourceStatus: Status
  placeholderEl: HTMLElement | null
  ghostEl: HTMLElement | null
  offsetX: number
  offsetY: number
}

export function useDragAndDrop() {
  const dragStateRef = useRef<DragState | null>(null)
  const moveTask = useAppStore((s) => s.moveTask)

  // ---------- MOUSE / HTML5 DRAG ----------

  const onDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>, taskId: string, sourceStatus: Status) => {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', taskId)

      const card = e.currentTarget
      const rect = card.getBoundingClientRect()

      // Ghost element
      const ghost = card.cloneNode(true) as HTMLElement
      ghost.style.cssText = `
        position: fixed;
        top: -1000px;
        left: -1000px;
        width: ${rect.width}px;
        pointer-events: none;
        z-index: 9999;
        opacity: 0.85;
        transform: rotate(2deg) scale(1.02);
        box-shadow: 0 20px 60px rgba(0,0,0,0.5);
      `
      ghost.id = '__drag-ghost__'
      document.body.appendChild(ghost)
      e.dataTransfer.setDragImage(ghost, e.clientX - rect.left, e.clientY - rect.top)
      setTimeout(() => ghost.remove(), 0)

      // Placeholder
      const placeholder = document.createElement('div')
      placeholder.id = '__drag-placeholder__'
      placeholder.style.cssText = `
        height: ${rect.height}px;
        border: 2px dashed rgba(79,126,248,0.5);
        border-radius: 8px;
        background: rgba(79,126,248,0.05);
        flex-shrink: 0;
        transition: height 0.1s;
      `
      card.parentNode?.insertBefore(placeholder, card)
      card.style.opacity = '0.3'

      dragStateRef.current = {
        taskId,
        sourceStatus,
        placeholderEl: placeholder,
        ghostEl: null,
        offsetX: 0,
        offsetY: 0,
      }
    },
    []
  )

  const onDragEnd = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    const card = e.currentTarget
    card.style.opacity = ''
    dragStateRef.current?.placeholderEl?.remove()
    dragStateRef.current = null

    // Clear column highlights
    document
      .querySelectorAll('[data-droppable-col]')
      .forEach((el) => el.classList.remove('drag-over-active'))
  }, [])

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    e.currentTarget.classList.add('drag-over-active')
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    // Only remove highlight if we left the column entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      e.currentTarget.classList.remove('drag-over-active')
    }
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>, targetStatus: Status) => {
      e.preventDefault()
      e.currentTarget.classList.remove('drag-over-active')
      const taskId = e.dataTransfer.getData('text/plain')
      if (!taskId) return
      moveTask(taskId, targetStatus)
    },
    [moveTask]
  )

  // ---------- TOUCH / POINTER EVENTS ----------

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, taskId: string, sourceStatus: Status) => {
      if (e.pointerType === 'mouse') return // handled by drag events
      e.currentTarget.setPointerCapture(e.pointerId)

      const card = e.currentTarget
      const rect = card.getBoundingClientRect()
      const offsetX = e.clientX - rect.left
      const offsetY = e.clientY - rect.top

      // Ghost
      const ghost = card.cloneNode(true) as HTMLElement
      ghost.style.cssText = `
        position: fixed;
        top: ${rect.top}px;
        left: ${rect.left}px;
        width: ${rect.width}px;
        pointer-events: none;
        z-index: 9999;
        opacity: 0.85;
        transform: rotate(2deg) scale(1.02);
        box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        transition: top 0s, left 0s;
      `
      ghost.id = '__touch-ghost__'
      document.body.appendChild(ghost)

      // Placeholder
      const placeholder = document.createElement('div')
      placeholder.id = '__touch-placeholder__'
      placeholder.style.cssText = `
        height: ${rect.height}px;
        border: 2px dashed rgba(79,126,248,0.5);
        border-radius: 8px;
        background: rgba(79,126,248,0.05);
        flex-shrink: 0;
      `
      card.parentNode?.insertBefore(placeholder, card)
      card.style.opacity = '0.2'

      dragStateRef.current = {
        taskId,
        sourceStatus,
        placeholderEl: placeholder,
        ghostEl: ghost,
        offsetX,
        offsetY,
      }
    },
    []
  )

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return
    const ds = dragStateRef.current
    if (!ds?.ghostEl) return

    ds.ghostEl.style.top = `${e.clientY - ds.offsetY}px`
    ds.ghostEl.style.left = `${e.clientX - ds.offsetX}px`

    // Highlight column under finger
    document
      .querySelectorAll('[data-droppable-col]')
      .forEach((el) => el.classList.remove('drag-over-active'))

    const els = document.elementsFromPoint(e.clientX, e.clientY)
    const colEl = els.find((el) => el.getAttribute('data-droppable-col'))
    if (colEl) colEl.classList.add('drag-over-active')
  }, [])

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse') return
      const ds = dragStateRef.current
      if (!ds) return

      const els = document.elementsFromPoint(e.clientX, e.clientY)
      const colEl = els.find((el) => el.getAttribute('data-droppable-col'))
      const newStatus = colEl?.getAttribute('data-droppable-col') as Status | null

      // Cleanup
      ds.ghostEl?.remove()
      ds.placeholderEl?.remove()
      e.currentTarget.style.opacity = ''
      document
        .querySelectorAll('[data-droppable-col]')
        .forEach((el) => el.classList.remove('drag-over-active'))

      dragStateRef.current = null

      if (newStatus) {
        moveTask(ds.taskId, newStatus)
      }
    },
    [moveTask]
  )

  return {
    onDragStart,
    onDragEnd,
    onDragOver,
    onDragLeave,
    onDrop,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  }
}
