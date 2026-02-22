import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sidebar, SidebarContent } from "@/components/ui/sidebar";
import { useUser } from "@/components/providers/user-provider";
import { formatCurrency } from "@/lib/currency";
import { Card, CardContent } from "@/components/ui/card";

export function SessionSidebarUser() {
  const { user } = useUser();
  return (
    <Sidebar collapsible="none" className="hidden flex-1 md:flex">
      <SidebarContent className="flex items-center justify-center p-4">
        <div className="my-24 w-full mx-auto flex flex-col items-center gap-6">
          <Avatar className="size-34">
            <AvatarImage src="/avatar.png" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <div className="flex flex-col items-center">
            <h2 className="text-sm font-medium">{user?.name}</h2>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
          <Card className="w-full" size="sm">
            <CardContent>
              <div className="w-full text-sm space-y-2">
                <div className="flex justify-between items-center">
                  <span>Email</span>
                  <span className="text-muted-foreground">{user?.email}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Nombre</span>
                  <span className="text-muted-foreground">{user?.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Número</span>
                  <span className="text-muted-foreground">+51 {user?.phone}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Beneficio</span>
                  <span className="text-muted-foreground">{formatCurrency(user?.benefit || 0)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Fecha de registro</span>
                  <span className="text-muted-foreground">{new Date(user?.created_at || '').toLocaleDateString('es-ES')}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}