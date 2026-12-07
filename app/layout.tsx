import "./globals.css"
import { ReactNode } from "react"
import { AuthProvider } from "@/hooks/use-auth"
import { Toaster } from "@/components/ui/sonner"
import { ConfirmDialogHost } from "@/components/common/confirm-dialog"

export const metadata = {
  title: "Backoffice ITEC",
  description: "Sistema académico",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster richColors closeButton position="top-right" />
        <ConfirmDialogHost />
      </body>
    </html>
  )
}
