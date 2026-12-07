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
import SubjectFormDialog from "@/components/subjects/subject-form-dialog"
import PrerequisitesDialog from "@/components/subjects/prerequisites-dialog"
import { Edit, ListTree, Plus, Search, Trash2 } from "lucide-react"
import { useFetch } from "@/hooks/use-fetch"
import { confirmDialog } from "@/components/common/confirm-dialog"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { StudyPlanResponse, SubjectResponse } from "@/lib/types"

export default function SubjectsTable() {
  const [search, setSearch] = useState("")
  const [planId, setPlanId] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<SubjectResponse | null>(null)
  const [prerequisitesOf, setPrerequisitesOf] = useState<SubjectResponse | null>(null)
  const { data, loading, error, reload } = useFetch<SubjectResponse[]>("/subjects")
  const plans = useFetch<StudyPlanResponse[]>("/study-plans")

  const planName = (id: number) => plans.data?.find((p) => p.id === id)?.name ?? id
  const term = search.toLowerCase()
  const subjects = (data ?? []).filter(
    (s) =>
      (!planId || s.studyPlanId === Number(planId)) &&
      (s.name.toLowerCase().includes(term) || s.code.toLowerCase().includes(term))
  )

  const openForm = (subject: SubjectResponse | null) => {
    setEditing(subject)
    setFormOpen(true)
  }

  const remove = async (subject: SubjectResponse) => {
    const ok = await confirmDialog({
      title: "Dar de baja la materia",
      description: `¿Dar de baja la materia ${subject.name}?`,
      confirmLabel: "Dar de baja",
      destructive: true,
    })
    if (!ok) return
    if (await runAction(() => apiClient.delete(`/subjects/${subject.id}`), "Materia dada de baja")) reload()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Materias"
        description="Materias de cada plan de estudios y sus correlativas"
        actions={
          <Button onClick={() => openForm(null)}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva materia
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Listado</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
              <Input placeholder="Buscar por código o nombre..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
            </div>
            <NativeSelect className="max-w-xs" value={planId} onChange={(e) => setPlanId(e.target.value)}>
              <option value="">Todos los planes</option>
              {plans.data?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Año</TableHead>
                <TableHead>Cuatrimestre</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState colSpan={7} loading={loading} error={error} empty={subjects.length === 0} />
              {!loading &&
                subjects.map((subject) => (
                  <TableRow key={subject.id}>
                    <TableCell className="font-medium">{subject.code}</TableCell>
                    <TableCell>{subject.name}</TableCell>
                    <TableCell>{planName(subject.studyPlanId)}</TableCell>
                    <TableCell>{subject.year}°</TableCell>
                    <TableCell>{subject.semester}°</TableCell>
                    <TableCell>
                      <Badge variant={subject.status === "ACTIVE" ? "default" : "secondary"}>
                        {subject.status === "ACTIVE" ? "Activa" : "Inactiva"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" title="Editar" onClick={() => openForm(subject)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" title="Correlativas" onClick={() => setPrerequisitesOf(subject)}>
                          <ListTree className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Dar de baja"
                          disabled={subject.status === "INACTIVE"}
                          onClick={() => remove(subject)}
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

      <SubjectFormDialog open={formOpen} subject={editing} plans={plans.data ?? []} onOpenChange={setFormOpen} onSaved={reload} />
      <PrerequisitesDialog subject={prerequisitesOf} subjects={data ?? []} onClose={() => setPrerequisitesOf(null)} />
    </div>
  )
}
