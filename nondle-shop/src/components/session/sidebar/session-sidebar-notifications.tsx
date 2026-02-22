import { cn } from "@/lib/utils";
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar";
import { Switch } from "@/components/ui/switch";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Badge } from "@/components/ui/badge";
import { IconSearch } from "@tabler/icons-react";

const notifications = [
  {
    id: 1,
    title: "Bienvenida/o a Nondle Preview",
    description: "Nos encontramos felices de tenerte en nuestra plataforma. Sientete libre de explorar todas las funcionalidades que te ofrecemos.",
    date: "2026-01-01",
    important: false,
    read: false,
  },
  {
    id: 2,
    title: "Más funciones se vienen en camino",
    description: "Estamos trabajando para ofrecerte nuevas funcionalidades, mantente atenta/o. Visitanos en nondle.vercel.app",
    date: "2026-01-01",
    important: false,
    read: true,
  },
  {
    id: 3,
    title: "Verifca los productos con bajo stock",
    description: "Cuentas con algunos productos con bajo stock, es momento de reabastecerlos.",
    date: "2026-01-01",
    important: true,
    read: true,
  },
];

export function SessionSidebarNotifications() {
  return (
    <Sidebar collapsible="none" className="hidden flex-1 md:flex">
      <SidebarHeader className="p-4 border-b gap-3.5">
        <div className="flex items-center justify-between">
          <span className="font-medium">Notificaciones</span>
          <div className="flex items-center gap-2">
            <span className="text-sm">No leidos</span>
            <Switch />
          </div>
        </div>
        <InputGroup>
          <InputGroupAddon>
            <IconSearch />
          </InputGroupAddon>
          <InputGroupInput placeholder="Buscar notificaciones..." />
        </InputGroup>
      </SidebarHeader>
      <SidebarContent className={cn(
        'flex-1',
        notifications.length == 0 && 'flex items-center justify-center',
      )}>
        <div className="pt-4 flex flex-col">
          {notifications.map((notification) => (
            <div key={notification.id} className="border-b p-4 flex flex-col gap-2 first:border-t">
              <div className="flex justify-between items-center text-sm">
                <span className="">
                  {notification.title}
                </span>
                <span>
                  {notification.date}
                </span>
              </div>
              <span className="text-muted-foreground text-sm font-light line-clamp-3">
                {notification.description}
              </span>
              <div className="flex items-center gap-2">
                <Badge variant={notification.important ? 'default' : 'secondary'}>
                  {notification.important ? 'Importante' : 'Normal'}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </SidebarContent>
    </Sidebar>
  );
}