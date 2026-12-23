'use client'

import { Button } from '@/components/ui/button'
import { clearToolSessionState } from '@/lib/lab/state/sessionToolState'

type ResetToolButtonProps = {
  toolSlug: string
}

export function ResetToolButton({ toolSlug }: ResetToolButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => {
        clearToolSessionState(toolSlug)
        window.location.reload()
      }}
    >
      reset
    </Button>
  )
}
