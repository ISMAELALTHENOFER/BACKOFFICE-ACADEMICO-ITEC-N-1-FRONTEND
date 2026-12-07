// lib/api-client.ts
import type { ApiResponse } from "@/types/ApiResponse"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081"

class ApiClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  private async send(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null

    // fetch only rejects on network failure; its message ("Failed to fetch") is not user-facing.
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(options.headers || {}),
      },
    }).catch(() => {
      throw new Error("No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.")
    })

    // Invalid/expired session → clear and go to /login.
    // On /auth/login a 401 means wrong credentials: handled as a regular error.
    if (response.status === 401 && endpoint !== "/auth/login") {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token")
        document.cookie = "auth-token=; Path=/; Max-Age=0; SameSite=Lax"
        window.location.href = "/login"
      }
      throw new Error("La sesión expiró. Volvé a iniciar sesión.")
    }

    if (!response.ok) {
      const body: any = await response.json().catch(() => ({}))
      throw new Error(body?.errors?.[0] || body?.meta?.operation || `Error ${response.status} en la petición`)
    }

    return response
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const response = await this.send(endpoint, options)
    return (await response.json()) as ApiResponse<T>
  }

  private withBody(method: string, body: unknown, options?: RequestInit): RequestInit {
    return { method, body: body !== undefined ? JSON.stringify(body) : undefined, ...options }
  }

  get<T>(endpoint: string, options?: RequestInit) {
    return this.request<T>(endpoint, { method: "GET", ...options })
  }

  post<T>(endpoint: string, body?: unknown, options?: RequestInit) {
    return this.request<T>(endpoint, this.withBody("POST", body, options))
  }

  put<T>(endpoint: string, body?: unknown, options?: RequestInit) {
    return this.request<T>(endpoint, this.withBody("PUT", body, options))
  }

  patch<T>(endpoint: string, body?: unknown, options?: RequestInit) {
    return this.request<T>(endpoint, this.withBody("PATCH", body, options))
  }

  delete<T>(endpoint: string, options?: RequestInit) {
    return this.request<T>(endpoint, { method: "DELETE", ...options })
  }

  // Downloads a non-JSON response (e.g. CSV export) as a file.
  async download(endpoint: string, filename: string) {
    const response = await this.send(endpoint, { method: "GET" })
    const url = URL.createObjectURL(await response.blob())
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000) // revoking right away can cancel the download in some browsers
  }
}

const apiClient = new ApiClient(API_BASE_URL)
export default apiClient
