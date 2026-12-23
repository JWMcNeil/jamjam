'use client'

import React, { useEffect, useState } from 'react'

import { TerminalButton } from '@/components/ui/terminal-button'

export function CopyEmailButton({ email }: { email: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (status === 'idle') return
    const id = window.setTimeout(() => setStatus('idle'), 2000)
    return () => window.clearTimeout(id)
  }, [status])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <TerminalButton
      variant="outline"
      showPrompt={false}
      showArrow={false}
      className="cursor-pointer"
      onClick={copy}
    >
      <span aria-live="polite">
        {status === 'copied' ? 'copied' : status === 'failed' ? 'could not copy' : 'copy address'}
      </span>
    </TerminalButton>
  )
}
