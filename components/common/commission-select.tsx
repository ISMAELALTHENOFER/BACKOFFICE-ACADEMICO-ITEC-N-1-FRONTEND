"use client"

import { NativeSelect } from "@/components/ui/native-select"
import { commissionLabel, useCommissions } from "@/hooks/use-commissions"

export default function CommissionSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { data, loading } = useCommissions()
  return (
    <NativeSelect className="max-w-xl" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{loading ? "Cargando comisiones..." : "Seleccionar comisión..."}</option>
      {data?.map((c) => (
        <option key={c.id} value={c.id}>
          {commissionLabel(c)}
        </option>
      ))}
    </NativeSelect>
  )
}
