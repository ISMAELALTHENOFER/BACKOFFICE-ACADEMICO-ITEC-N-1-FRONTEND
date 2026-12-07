"use client"

import PageHeader from "@/components/common/page-header"
import CatalogSection from "@/components/catalog/catalog-section"
import { useFetch } from "@/hooks/use-fetch"
import type { CareerResponse, SemesterResponse, StudyPlanResponse, TimeSlotResponse } from "@/lib/types"

export default function AcademicCatalog() {
  // Careers feed the study plan form and column; reloaded when a career is created.
  const careers = useFetch<CareerResponse[]>("/careers")
  const careerName = (id: number) => careers.data?.find((c) => c.id === id)?.name ?? id

  return (
    <div className="space-y-6">
      <PageHeader title="Catálogo académico" description="Carreras, planes de estudio, cuatrimestres y franjas horarias" />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <CatalogSection<CareerResponse>
          title="Carreras"
          endpoint="/careers"
          columns={[{ label: "Nombre", render: (c) => c.name }]}
          fields={[{ key: "name", label: "Nombre", type: "text" }]}
          onCreated={careers.reload}
        />

        <CatalogSection<StudyPlanResponse>
          title="Planes de estudio"
          endpoint="/study-plans"
          columns={[
            { label: "Nombre", render: (p) => p.name },
            { label: "Carrera", render: (p) => careerName(p.careerId) },
            { label: "Vigencia", render: (p) => p.endDate ? `${p.startDate} a ${p.endDate}` : `Desde ${p.startDate}` },
          ]}
          fields={[
            {
              key: "careerId",
              label: "Carrera",
              type: "select",
              options: (careers.data ?? []).map((c) => ({ value: c.id, label: c.name })),
            },
            { key: "name", label: "Nombre", type: "text" },
            { key: "startDate", label: "Desde", type: "date" },
            { key: "endDate", label: "Hasta", type: "date" },
          ]}
        />

        <CatalogSection<SemesterResponse>
          title="Cuatrimestres"
          endpoint="/semesters"
          columns={[
            { label: "Año", render: (s) => s.year },
            { label: "Número", render: (s) => s.number },
            { label: "Período", render: (s) => `${s.startDate} a ${s.endDate}` },
          ]}
          fields={[
            { key: "year", label: "Año", type: "number" },
            { key: "number", label: "Número", type: "number" },
            { key: "startDate", label: "Desde", type: "date" },
            { key: "endDate", label: "Hasta", type: "date" },
          ]}
        />

        <CatalogSection<TimeSlotResponse>
          title="Franjas horarias"
          endpoint="/time-slots"
          columns={[
            { label: "Número", render: (t) => t.number },
            { label: "Horario", render: (t) => `${t.startTime.slice(0, 5)} a ${t.endTime.slice(0, 5)}` },
          ]}
          fields={[
            { key: "number", label: "Número", type: "number" },
            { key: "startTime", label: "Inicio", type: "time" },
            { key: "endTime", label: "Fin", type: "time" },
          ]}
        />
      </div>
    </div>
  )
}
