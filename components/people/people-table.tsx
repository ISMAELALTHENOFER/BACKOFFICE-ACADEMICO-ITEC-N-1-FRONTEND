"use client"

import { useState, type ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import PageHeader from "@/components/common/page-header"
import PersonFormDialog from "@/components/people/person-form-dialog"
import { Edit, Plus, Search, Trash2 } from "lucide-react"
import { useFetch } from "@/hooks/use-fetch"
import { confirmDialog } from "@/components/common/confirm-dialog"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { StudentResponse } from "@/lib/types"

// List + CRUD shared by students and teachers. `extraActions` adds module-specific row buttons.
export default function PeopleTable({
  endpoint,
  title,
  description,
  entityLabel,
  extraActions,
}: {
  endpoint: "/students" | "/teachers"
  title: string
  description: string
  entityLabel: string
  extraActions?: (person: StudentResponse) => ReactNode
}) {
  const [search, setSearch] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<StudentResponse | null>(null)
  const { data, loading, error, reload } = useFetch<StudentResponse[]>(endpoint)

  const term = search.toLowerCase()
  const people = (data ?? []).filter((p) =>
    [p.name, p.lastName, p.dni, p.email, p.username].some((v) => v?.toLowerCase().includes(term))
  )

  const openForm = (person: StudentResponse | null) => {
    setEditing(person)
    setFormOpen(true)
  }

  const remove = async (person: StudentResponse) => {
    const ok = await confirmDialog({
      title: "Dar de baja",
      description: `¿Dar de baja a ${person.name} ${person.lastName}?`,
      confirmLabel: "Dar de baja",
      destructive: true,
    })
    if (!ok) return
    if (await runAction(() => apiClient.delete(`${endpoint}/${person.id}`), `${entityLabel} dado de baja`)) reload()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button onClick={() => openForm(null)}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo {entityLabel.toLowerCase()}
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Listado</CardTitle>
          <div className="relative max-w-sm">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
            <Input
              placeholder="Buscar por nombre, DNI o email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>DNI</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState colSpan={7} loading={loading} error={error} empty={people.length === 0} />
              {!loading &&
                people.map((person) => (
                  <TableRow key={person.id}>
                    <TableCell className="font-medium">
                      {person.lastName}, {person.name}
                    </TableCell>
                    <TableCell>{person.dni}</TableCell>
                    <TableCell>{person.email}</TableCell>
                    <TableCell>{person.phone}</TableCell>
                    <TableCell>{person.username}</TableCell>
                    <TableCell>
                      <Badge variant={person.status === "ACTIVE" ? "default" : "secondary"}>
                        {person.status === "ACTIVE" ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" title="Editar" onClick={() => openForm(person)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        {extraActions?.(person)}
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Dar de baja"
                          disabled={person.status === "INACTIVE"}
                          onClick={() => remove(person)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <PersonFormDialog
        open={formOpen}
        person={editing}
        endpoint={endpoint}
        entityLabel={entityLabel}
        onOpenChange={setFormOpen}
        onSaved={reload}
      />
    </div>
  )
}
