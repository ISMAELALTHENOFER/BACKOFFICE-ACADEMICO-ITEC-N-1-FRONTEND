"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

type ConfirmOptions = { title: string; description: string; confirmLabel?: string; destructive?: boolean }
type Request = ConfirmOptions & { resolve: (ok: boolean) => void }

let show: ((request: Request) => void) | null = null

// Promise-based replacement for window.confirm. Requires <ConfirmDialogHost /> mounted once (root layout).
export function confirmDialog(options: ConfirmOptions) {
  return new Promise<boolean>((resolve) => (show ? show({ ...options, resolve }) : resolve(false)))
}

export function ConfirmDialogHost() {
  const [request, setRequest] = useState<Request | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    show = (r) => {
      setRequest(r)
      setOpen(true)
    }
    return () => {
      show = null
    }
  }, [])

  const close = (ok: boolean) => {
    request?.resolve(ok)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close(false)}>
      <DialogContent role="alertdialog" className="max-w-md">
        <DialogHeader>
          <DialogTitle>{request?.title}</DialogTitle>
          <DialogDescription>{request?.description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => close(false)}>
            Cancelar
          </Button>
          <Button variant={request?.destructive ? "destructive" : "default"} onClick={() => close(true)}>
            {request?.confirmLabel ?? "Confirmar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
