"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import Field from "@/components/common/field"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { UserResponse } from "@/lib/types"

export default function PasswordDialog({ user, onClose }: { user: UserResponse | null; onClose: () => void }) {
  const [password, setPassword] = useState("")
  const [saving, setSaving] = useState(false)

  const close = () => {
    setPassword("")
    onClose()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    const ok = await runAction(() => apiClient.patch(`/users/${user.id}/password`, { password }), "Contraseña actualizada")
    setSaving(false)
    if (ok) close()
  }

  return (
    <Dialog open={!!user} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Cambiar contraseña de {user?.username}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Nueva contraseña" htmlFor="new-password">
            <Input id="new-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
