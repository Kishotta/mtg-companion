import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'

/** A dialog that faces the player who opened it. */
export function Sheet({ title, flipped = false, full = false, covered = false, style, onBack, onClose, children }: {
  title: string
  flipped?: boolean
  full?: boolean
  /** Hidden behind a newer sheet, but kept as it was. */
  covered?: boolean
  style?: CSSProperties
  /** Shows a Back button, and the phone's own back gesture uses it too. */
  onBack?: () => void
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
      className={`sheet${flipped ? ' flipped' : ''}${full ? ' full' : ''}${covered ? ' covered' : ''}`}
      style={style}
      aria-label={title}
      onCancel={(event) => { event.preventDefault(); (onBack ?? onClose)() }}
      onClick={(event) => { if (event.target === ref.current) onClose() }}
    >
      <div className="sheet-body">
        <header>
          {onBack && <button type="button" className="quiet back" onClick={onBack}>‹ Back</button>}
          <h2>{title}</h2>
          <button type="button" className="quiet" onClick={onClose}>Close</button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
