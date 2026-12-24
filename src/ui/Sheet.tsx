import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

/** A dialog that faces the player who opened it. */
export function Sheet({ title, flipped = false, full = false, style, onClose, children }: {
  title: string
  flipped?: boolean
  full?: boolean
  style?: CSSProperties
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={`sheet${flipped ? ' flipped' : ''}${full ? ' full' : ''}`}
      style={style}
      aria-label={title}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === ref.current) onClose() }}
    >
      <div className="sheet-body">
        <header>
          <h2>{title}</h2>
          <button type="button" className="quiet" onClick={onClose}>Close</button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
