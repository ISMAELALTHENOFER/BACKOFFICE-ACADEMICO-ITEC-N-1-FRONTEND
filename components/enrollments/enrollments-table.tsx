"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import PageHeader from "@/components/common/page-header"
import CommissionSelect from "@/components/common/commission-select"
import CourseStatusBadge from "@/components/common/course-status-badge"
import EnrollDialog from "@/components/enrollments/enroll-dialog"
import { Plus } from "lucide-react"
import { useCommissions } from "@/hooks/use-commissions"
import { useFetch } from "@/hooks/use-fetch"
import { formatPercentage } from "@/lib/labels"
import type { EnrollmentResponse, StudentResponse } from "@/lib/types"

export default function EnrollmentsTable() {
  const [commissionId, setCommissionId] = useState("")
  const [studentId, setStudentId] = useState("")
  const [enrollOpen, setEnrollOpen] = useState(false)

  // The API accepts one filter: with both, fetch the commission and narrow to the student here.
  const query = commissionId ? `commissionId=${commissionId}` : studentId ? `studentId=${studentId}` : ""
  const result = useFetch<EnrollmentResponse[]>(query ? `/enrollments?${query}` : null)
  const { loading, error, reload } = result
  const data =
    commissionId && studentId ? result.data?.filter((e) => e.studentId === Number(studentId)) : result.data
  const students = useFetch<StudentResponse[]>("/students")
  const commissions = useCommissions()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inscripciones"
        description="Inscripciones de alumnos a comisiones"
        actions={
          <Button onClick={() => setEnrollOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva inscripción
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Listado</CardTitle>
          <div className="flex flex-wrap gap-2">
            <CommissionSelect value={commissionId} onChange={setCommissionId} />
            <NativeSelect className="max-w-xs" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              <option value="">Filtrar por alumno...</option>
              {students.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.lastName}, {s.name}
                </option>
              ))}
            </NativeSelect>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alumno</TableHead>
                <TableHead>Materia</TableHead>
                <TableHead>Comisión</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Asistencia</TableHead>
                <TableHead>Fecha de inscripción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState
                colSpan={6}
                loading={loading}
                error={error}
                empty={(data ?? []).length === 0}
                emptyMessage={query ? undefined : "Seleccione una comisión o un alumno para ver sus inscripciones."}
              />
              {!loading &&
                data?.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="font-medium">{e.studentName}</TableCell>
                    <TableCell>{e.subjectName}</TableCell>
                    <TableCell>#{e.commissionId}</TableCell>
                    <TableCell>
                      <CourseStatusBadge status={e.status} />
                    </TableCell>
                    <TableCell>{formatPercentage(e.attendancePercentage)}</TableCell>
                    <TableCell>{e.enrolledAt.slice(0, 10)}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <EnrollDialog
        open={enrollOpen}
        students={students.data ?? []}
        commissions={commissions.data ?? []}
        onClose={() => setEnrollOpen(false)}
        onSaved={reload}
      />
    </div>
  )
}
