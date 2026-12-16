import { type ReactNode, useLayoutEffect, useRef } from 'react'
import globalStyles from '../../../globals.module.scss'

export const TabellScrollContainer = ({
  children,
  label
}: {
  children: ReactNode
  label: string
}) => {
  const containerRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return

    let frame: number | undefined
    const updateHeaderPosition = () => {
      frame = undefined
      const top = Math.max(0, -container.getBoundingClientRect().top)
      container.style.setProperty('--table-header-top', `${top}px`)
    }
    const scheduleUpdate = () => {
      if (frame === undefined) {
        frame = requestAnimationFrame(updateHeaderPosition)
      }
    }

    updateHeaderPosition()
    const resizeObserver = new ResizeObserver(scheduleUpdate)
    resizeObserver.observe(container)
    window.addEventListener('scroll', scheduleUpdate, {
      passive: true,
      capture: true
    })
    window.addEventListener('resize', scheduleUpdate)

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      window.removeEventListener('scroll', scheduleUpdate, true)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [])

  return (
    <section
      ref={containerRef}
      className={globalStyles.tableScroll}
      aria-label={label}
    >
      {children}
    </section>
  )
}
