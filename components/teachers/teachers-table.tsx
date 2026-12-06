"use client"

import PeopleTable from "@/components/people/people-table"

export default function TeachersTable() {
  return (
    <PeopleTable
      endpoint="/teachers"
      title="Gestión de Profesores"
      description="Administre el plantel docente del instituto"
      entityLabel="Profesor"
    />
  )
}
