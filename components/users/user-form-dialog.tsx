"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import Field from "@/components/common/field"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import { roleLabels } from "@/lib/labels"
import type { Role, UserResponse } from "@/lib/types"

const ROLES = Object.keys(roleLabels) as Role[]

const emptyForm = { username: "", password: "", name: "", lastName: "", dni: "", email: "", phone: "", roles: [] as Role[] }

export default function UserFormDialog({
  open,
  user,
  onOpenChange,
  onSaved,
}: {
  open: boolean
  user: UserResponse | null // null = create
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open)
      setForm(
        user
          ? { ...emptyForm, name: user.name, lastName: user.lastName, dni: user.dni, email: user.email, phone: user.phone ?? "", roles: user.roles }
          : emptyForm
      )
  }, [open, user])

  const set = (key: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value })

  const toggleRole = (role: Role) =>
    setForm({ ...form, roles: form.roles.includes(role) ? form.roles.filter((r) => r !== role) : [...form.roles, role] })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const { username, password, ...data } = form
    setSaving(true)
    const ok = await runAction(
      () => (user ? apiClient.put(`/users/${user.id}`, data) : apiClient.post("/users", form)),
      user ? "Usuario actualizado" : "Usuario creado"
    )
    setSaving(false)
    if (ok) {
      onOpenChange(false)
      onSaved()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{user ? "Editar usuario" : "Nuevo usuario"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!user && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Usuario" htmlFor="username">
                <Input id="username" value={form.username} onChange={set("username")} required />
              </Field>
              <Field label="Contraseña" htmlFor="password">
                <Input id="password" type="password" value={form.password} onChange={set("password")} required />
              </Field>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Nombre" htmlFor="name">
              <Input id="name" value={form.name} onChange={set("name")} required />
            </Field>
            <Field label="Apellido" htmlFor="lastName">
              <Input id="lastName" value={form.lastName} onChange={set("lastName")} required />
            </Field>
            <Field label="DNI" htmlFor="dni">
              <Input id="dni" value={form.dni} onChange={set("dni")} required />
            </Field>
            <Field label="Teléfono" htmlFor="phone">
              <Input id="phone" value={form.phone} onChange={set("phone")} />
            </Field>
          </div>
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" value={form.email} onChange={set("email")} required />
          </Field>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Roles</legend>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map((role) => (
                <label key={role} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.roles.includes(role)} onChange={() => toggleRole(role)} />
                  {roleLabels[role]}
                </label>
              ))}
            </div>
          </fieldset>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving || form.roles.length === 0}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
