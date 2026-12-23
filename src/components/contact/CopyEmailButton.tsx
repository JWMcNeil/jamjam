'use client'

import React, { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'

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
    <Button variant="outline" onClick={copy}>
      <span aria-live="polite">
        {status === 'copied' ? 'copied' : status === 'failed' ? 'could not copy' : 'copy address'}
      </span>
    </Button>
  )
}
