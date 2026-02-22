import { Outlet } from 'react-router-dom'
import { DashSidebar } from "@/components/dashboard/dash-sidebar"
import { DashboardGuard } from "@/components/dashboard/dashboard-guard"
import { Providers } from "@/components/providers"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export function DashboardLayout() {
  return (
    <Providers>
      <DashboardGuard>
        <SidebarProvider>
          <DashSidebar />
          <SidebarInset className="overflow-hidden h-dvh">
            <Outlet />
          </SidebarInset>
        </SidebarProvider>
      </DashboardGuard>
    </Providers>
  )
}
