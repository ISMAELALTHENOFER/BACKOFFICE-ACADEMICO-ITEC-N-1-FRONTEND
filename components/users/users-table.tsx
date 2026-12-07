"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { NativeSelect } from "@/components/ui/native-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import PageHeader from "@/components/common/page-header"
import UserFormDialog from "@/components/users/user-form-dialog"
import PasswordDialog from "@/components/users/password-dialog"
import { Edit, KeyRound, Plus, Power, Search } from "lucide-react"
import { useFetch } from "@/hooks/use-fetch"
import { confirmDialog } from "@/components/common/confirm-dialog"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import { roleLabels } from "@/lib/labels"
import type { Role, UserResponse } from "@/lib/types"

export default function UsersTable() {
  const [role, setRole] = useState<Role | "">("")
  const [search, setSearch] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<UserResponse | null>(null)
  const [passwordUser, setPasswordUser] = useState<UserResponse | null>(null)
  const { data, loading, error, reload } = useFetch<UserResponse[]>(role ? `/users?role=${role}` : "/users")

  const term = search.toLowerCase()
  const users = (data ?? []).filter((u) =>
    [u.username, u.name, u.lastName, u.dni, u.email].some((v) => v?.toLowerCase().includes(term))
  )

  const openForm = (user: UserResponse | null) => {
    setEditing(user)
    setFormOpen(true)
  }

  const toggleStatus = async (user: UserResponse) => {
    if (
      user.active &&
      !(await confirmDialog({
        title: "Desactivar usuario",
        description: `${user.username} no podrá iniciar sesión hasta que se lo vuelva a activar.`,
        confirmLabel: "Desactivar",
        destructive: true,
      }))
    )
      return
    const ok = await runAction(
      () => apiClient.patch(`/users/${user.id}/status`, { active: !user.active }),
      user.active ? "Usuario desactivado" : "Usuario activado"
    )
    if (ok) reload()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuarios"
        description="Cuentas de acceso al sistema y sus roles"
        actions={
          <Button onClick={() => openForm(null)}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo usuario
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Lista de usuarios</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Buscar por usuario, nombre, DNI o email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>
            <NativeSelect className="max-w-xs" value={role} onChange={(e) => setRole(e.target.value as Role | "")}>
              <option value="">Todos los roles</option>
              {Object.entries(roleLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>DNI</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState colSpan={7} loading={loading} error={error} empty={users.length === 0} />
              {!loading &&
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.username}</TableCell>
                    <TableCell>
                      {user.name} {user.lastName}
                    </TableCell>
                    <TableCell>{user.dni}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {user.roles.map((r) => (
                          <Badge key={r} variant="outline">
                            {roleLabels[r]}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.active ? "default" : "secondary"}>{user.active ? "Activo" : "Inactivo"}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" title="Editar" onClick={() => openForm(user)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" title="Cambiar contraseña" onClick={() => setPasswordUser(user)}>
                          <KeyRound className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          title={user.active ? "Desactivar" : "Activar"}
                          onClick={() => toggleStatus(user)}
                        >
                          <Power className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <UserFormDialog open={formOpen} user={editing} onOpenChange={setFormOpen} onSaved={reload} />
      <PasswordDialog user={passwordUser} onClose={() => setPasswordUser(null)} />
    </div>
  )
}
