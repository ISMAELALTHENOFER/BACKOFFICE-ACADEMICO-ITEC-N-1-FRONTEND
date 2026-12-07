"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import PageHeader from "@/components/common/page-header"
import CommissionSelect from "@/components/common/commission-select"
import ExamFormDialog from "@/components/grades/exam-form-dialog"
import ExamGrades from "@/components/grades/exam-grades"
import { Plus } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useCommissions } from "@/hooks/use-commissions"
import { useFetch } from "@/hooks/use-fetch"
import { useRoster } from "@/hooks/use-roster"
import { assessmentTypeLabels } from "@/lib/labels"
import type { ExamView } from "@/lib/types"

export default function ExamsPanel() {
  const { user } = useAuth()
  const isTeacher = user?.role === "TEACHER"
  const [commissionId, setCommissionId] = useState("")
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  const commission = useCommissions().data?.find((c) => c.id === Number(commissionId))
  // The backend rejects new exams and grade changes once the commission attendance is closed.
  const canEdit = isTeacher && !!commission && !commission.attendanceClosed

  const exams = useFetch<ExamView[]>(commissionId ? `/exams?commissionId=${commissionId}` : null)
  const roster = useRoster(commissionId)
  const selected = exams.data?.find((e) => e.id === selectedId) ?? null
  const makeupLabel = (id: number | null) => {
    const original = id ? exams.data?.find((e) => e.id === id) : null
    return original ? `${original.date} - ${original.description}` : "—"
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calificaciones"
        description="Evaluaciones de cada comisión y sus notas"
        actions={
          canEdit && (
            <Button onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva evaluación
            </Button>
          )
        }
      />

      <CommissionSelect
        value={commissionId}
        onChange={(id) => {
          setCommissionId(id)
          setSelectedId(null)
        }}
      />

      {commissionId && (
        <Card>
          <CardHeader>
            <CardTitle>Evaluaciones</CardTitle>
            {isTeacher && commission?.attendanceClosed && (
              <p className="text-sm text-gray-600">La asistencia de la comisión está cerrada: las notas quedan en solo lectura.</p>
            )}
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Recupera a</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableState
                  colSpan={5}
                  loading={exams.loading}
                  error={exams.error}
                  empty={(exams.data ?? []).length === 0}
                  emptyMessage="La comisión no tiene evaluaciones."
                />
                {!exams.loading &&
                  exams.data?.map((exam) => (
                    <TableRow key={exam.id} className={exam.id === selectedId ? "bg-gray-100" : undefined}>
                      <TableCell>{assessmentTypeLabels[exam.type]}</TableCell>
                      <TableCell>{exam.date}</TableCell>
                      <TableCell>{exam.description}</TableCell>
                      <TableCell>{makeupLabel(exam.makeupOfId)}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={() => setSelectedId(exam.id)}>
                          {canEdit ? "Cargar notas" : "Ver notas"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {selected && <ExamGrades key={selected.id} exam={selected} roster={roster.data ?? []} canEdit={canEdit} />}

      {canEdit && (
        <ExamFormDialog
          open={formOpen}
          commissionId={commissionId}
          exams={exams.data ?? []}
          onClose={() => setFormOpen(false)}
          onSaved={exams.reload}
        />
      )}
    </div>
  )
}
