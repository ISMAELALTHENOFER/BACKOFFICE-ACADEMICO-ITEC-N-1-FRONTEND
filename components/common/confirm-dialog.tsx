"use client"

import { useEffect, useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { buttonVariants } from "@/components/ui/button"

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

  // Resolving twice is harmless: the action click and the close event both land here.
  const close = (ok: boolean) => {
    request?.resolve(ok)
    setOpen(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && close(false)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{request?.title}</AlertDialogTitle>
          <AlertDialogDescription>{request?.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className={request?.destructive ? buttonVariants({ variant: "destructive" }) : undefined}
            onClick={() => close(true)}
          >
            {request?.confirmLabel ?? "Confirmar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
