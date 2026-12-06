import { TableCell, TableRow } from "@/components/ui/table"

// Renders a single full-width row for loading, error or empty states. Renders nothing when there are rows.
export default function TableState({
  colSpan,
  loading,
  error,
  empty,
  emptyMessage = "No hay datos para mostrar.",
}: {
  colSpan: number
  loading: boolean
  error: string | null
  empty: boolean
  emptyMessage?: string
}) {
  const message = loading ? "Cargando..." : error ? error : empty ? emptyMessage : null
  if (!message) return null
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className={`text-center py-6 ${error && !loading ? "text-red-600" : "text-gray-500"}`}>
        {message}
      </TableCell>
    </TableRow>
  )
}
