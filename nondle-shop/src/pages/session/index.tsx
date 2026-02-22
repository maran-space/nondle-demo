import { SessionList, SessionSidebar } from "@/components/session"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { StoreProvider } from "@/components/providers"

export function SessionIndex() {
  return (
    <SidebarProvider style={
      {
        "--sidebar-width": "500px",
      } as React.CSSProperties
    }>
      <StoreProvider>
        <SessionSidebar/>
        <SidebarInset className="overflow-hidden">
          <SessionList />
        </SidebarInset>
      </StoreProvider>
    </SidebarProvider>
  )
}
