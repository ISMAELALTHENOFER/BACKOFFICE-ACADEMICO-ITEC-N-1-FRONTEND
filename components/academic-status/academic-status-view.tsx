"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import PageHeader from "@/components/common/page-header"
import CourseStatusBadge from "@/components/common/course-status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { formatNumber, formatPercentage } from "@/lib/labels"
import type { AcademicStatus } from "@/lib/types"

export default function AcademicStatusView() {
  const { data, loading, error } = useFetch<AcademicStatus>("/me/academic-status")
  const courses = data?.courses ?? []

  return (
    <div className="space-y-6">
      <PageHeader title="Mi situación académica" description="Estado de sus cursadas, promedios y asistencia" />

      <Card>
        <CardHeader>
          <CardTitle>Cursadas</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Carrera</TableHead>
                <TableHead>Materia</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Promedio</TableHead>
                <TableHead>Asistencia</TableHead>
                <TableHead>Presentes / Ausentes / Justificadas</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState
                colSpan={6}
                loading={loading}
                error={error}
                empty={courses.length === 0}
                emptyMessage={data?.message ?? "No tiene cursadas registradas."}
              />
              {!loading &&
                courses.map((c) => (
                  <TableRow key={c.result.enrollmentId}>
                    <TableCell>{c.career}</TableCell>
                    <TableCell className="font-medium">{c.result.subject}</TableCell>
                    <TableCell>
                      <CourseStatusBadge status={c.result.status} />
                    </TableCell>
                    <TableCell>{formatNumber(c.result.average)}</TableCell>
                    <TableCell>{formatPercentage(c.attendancePercentage)}</TableCell>
                    <TableCell>
                      {c.present} / {c.absent} / {c.justified}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
