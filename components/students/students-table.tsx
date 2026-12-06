"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { GraduationCap } from "lucide-react"
import PeopleTable from "@/components/people/people-table"
import StudentCareersDialog from "@/components/students/student-careers-dialog"
import type { StudentResponse } from "@/lib/types"

export default function StudentsTable() {
  const [careersOf, setCareersOf] = useState<StudentResponse | null>(null)

  return (
    <>
      <PeopleTable
        endpoint="/students"
        title="Gestión de Alumnos"
        description="Administre los alumnos del instituto"
        entityLabel="Alumno"
        extraActions={(student) => (
          <Button variant="ghost" size="sm" title="Carreras" onClick={() => setCareersOf(student)}>
            <GraduationCap className="h-4 w-4" />
          </Button>
        )}
      />
      <StudentCareersDialog student={careersOf} onClose={() => setCareersOf(null)} />
    </>
  )
}
