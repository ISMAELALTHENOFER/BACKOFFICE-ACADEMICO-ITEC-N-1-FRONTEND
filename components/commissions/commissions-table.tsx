"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { NativeSelect } from "@/components/ui/native-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import PageHeader from "@/components/common/page-header"
import { ChangeTeacherDialog, CreateCommissionDialog, ScheduleDialog } from "@/components/commissions/commission-dialogs"
import { Clock, Plus, UserCog } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useCommissions } from "@/hooks/use-commissions"
import { useFetch } from "@/hooks/use-fetch"
import type { CommissionResponse, SemesterResponse, SubjectResponse, TeacherResponse, TimeSlotResponse } from "@/lib/types"

export default function CommissionsTable() {
  const { user } = useAuth()
  const canManage = user?.role === "ADMIN" || user?.role === "STAFF"
  const [subjectId, setSubjectId] = useState("")
  const [semesterId, setSemesterId] = useState("")
  const [createOpen, setCreateOpen] = useState(false)
  const [teacherOf, setTeacherOf] = useState<CommissionResponse | null>(null)
  const [scheduleOf, setScheduleOf] = useState<CommissionResponse | null>(null)

  const { data, loading, error, reload } = useCommissions()
  const subjects = useFetch<SubjectResponse[]>("/subjects")
  const semesters = useFetch<SemesterResponse[]>("/semesters")
  // Teachers and time slots are only needed (and only allowed) for ADMIN/STAFF actions.
  const teachers = useFetch<TeacherResponse[]>(canManage ? "/teachers" : null)
  const timeSlots = useFetch<TimeSlotResponse[]>(canManage ? "/time-slots" : null)

  const commissions = (data ?? []).filter(
    (c) => (!subjectId || c.subjectId === Number(subjectId)) && (!semesterId || c.semesterId === Number(semesterId))
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comisiones"
        description={canManage ? "Comisiones por materia y cuatrimestre" : "Sus comisiones a cargo"}
        actions={
          canManage && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva comisión
            </Button>
          )
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Listado</CardTitle>
          <div className="flex flex-wrap gap-2">
            <NativeSelect className="max-w-xs" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">Todas las materias</option>
              {subjects.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} - {s.name}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect className="max-w-xs" value={semesterId} onChange={(e) => setSemesterId(e.target.value)}>
              <option value="">Todos los cuatrimestres</option>
              {semesters.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.number}° cuatrimestre {s.year}
                </option>
              ))}
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Materia</TableHead>
                <TableHead>Cuatrimestre</TableHead>
                <TableHead>Profesor</TableHead>
                <TableHead>Asistencia</TableHead>
                {canManage && <TableHead>Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState colSpan={canManage ? 6 : 5} loading={loading} error={error} empty={commissions.length === 0} />
              {!loading &&
                commissions.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.id}</TableCell>
                    <TableCell className="font-medium">
                      {c.subjectCode} - {c.subjectName}
                    </TableCell>
                    <TableCell>
                      {c.semesterNumber}° {c.semesterYear}
                    </TableCell>
                    <TableCell>{c.teacherName}</TableCell>
                    <TableCell>
                      <Badge variant={c.attendanceClosed ? "secondary" : "default"}>{c.attendanceClosed ? "Cerrada" : "Abierta"}</Badge>
                    </TableCell>
                    {canManage && (
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" title="Agregar horario" onClick={() => setScheduleOf(c)}>
                            <Clock className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="Cambiar profesor" onClick={() => setTeacherOf(c)}>
                            <UserCog className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {canManage && (
        <>
          <CreateCommissionDialog
            open={createOpen}
            subjects={subjects.data ?? []}
            semesters={semesters.data ?? []}
            teachers={teachers.data ?? []}
            onClose={() => setCreateOpen(false)}
            onSaved={reload}
          />
          <ChangeTeacherDialog commission={teacherOf} teachers={teachers.data ?? []} onClose={() => setTeacherOf(null)} onSaved={reload} />
          <ScheduleDialog commission={scheduleOf} timeSlots={timeSlots.data ?? []} onClose={() => setScheduleOf(null)} />
        </>
      )}
    </div>
  )
}
