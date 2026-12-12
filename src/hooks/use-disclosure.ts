'use client'

import { useCallback, useState } from 'react'

/** Open/close state for dialogs, menus and other disclosures. */
export function useDisclosure(initial = false) {
  const [open, setOpen] = useState(initial)
  const onOpen = useCallback(() => setOpen(true), [])
  const onClose = useCallback(() => setOpen(false), [])
  const onToggle = useCallback(() => setOpen((value) => !value), [])
  return { open, setOpen, onOpen, onClose, onToggle }
}
