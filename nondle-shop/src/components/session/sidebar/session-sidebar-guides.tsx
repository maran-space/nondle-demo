import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { IconSearch } from "@tabler/icons-react";
import { useState } from "react";

const guides = [
  {
    id: 1,
    title: "Como vender productos",
    author: "Marco An",
    description: "En este articulo aprenderas como vender sus productos en el sistema.",
    body: [
      "Busca un producto en el buscador y selecciona el producto que deseas vender.",
      "Selecciona la cantidad del producto que deseas vender en el carrito ubicado en el menu lateral.",
      "Una vez agregado los productos al carrito, presiona el botón de Continuar.",
      "Selecciona el método de pago, ingresa el cliente y presiona el botón de Confirmar.",
      "Tu venta ha sido completada.",
    ],
    minutes: 5,
    important: true,
    read: false,
  },
  {
    id: 2,
    title: "Como cerrar sesión",
    author: "Marco An",
    description: "En este articulo aprenderas como cerrar sesión.",
    body: [
      "Dirigete a la sección de Perfil ubicada en el menu lateral, parte inferior.",
      "Presiona el botón de Cerrar Sesión en el menu desplegable.",
      "Confirma la acción en el dialogo que aparecerá.",
      "Has cerrado sesión.",
    ],
    minutes: 2,
    important: false,
    read: true,
  },
  {
    id: 3,
    title: "Como saber mis boficaciones",
    author: "Marco An",
    description: "En este articulo aprenderas como conocer cuantas bonificaciones tienes.",
    body: [
      "Dirigete a la sección de Perfil ubicada en el menu lateral, parte inferior.",
      "Selecciona la opción Mi cuenta en el menu desplegable.",
      "En la sección de Bonificaciones podras ver el total de tus bonificaciones.",
    ],
    minutes: 2,
    important: true,
    read: true,
  },
  {
    id: 4,
    title: "Como saber el total de mis ventas",
    author: "Marco An",
    description: "En este articulo aprenderas como conocer el total de tus ventas en tu sesión.",
    body: [
      "Dirigete a la sección de Historial ubicada en el menu lateral (Icono de reloj).",
      "En la sección de Ventas podras ver el total de tus ventas durante la sesión incluyendo los metodos de pago.",
    ],
    minutes: 2,
    important: false,
    read: true,
  },
  {
    id: 4,
    title: "Como imprimir la boleta de una venta",
    author: "Marco An",
    description: "En este articulo aprenderas como imprimir la boleta de una venta.",
    body: [
      "Al momento de realizar una venta, se mostrara un dialogo con la boleta de la venta.",
      "Selecciona la impresora de su preferencia o guarde la boleta en formato PDF.",
      "Configure el ancho de la boleta a 80mm por defento.",
      "Presiona el botón de Imprimir o Guardar.",
    ],
    minutes: 2,
    important: false,
    read: true,
  },
  {
    id: 5,
    title: "Cambiar a modo Oscuro",
    author: "Marco An",
    description: "En este articulo aprenderas como cambiar a modo oscuro.",
    body: [
      "Dirigete a la sección de Perfil ubicada en el menu lateral, parte inferior.",
      "Selecciona la opción Apariencia en el menu desplegable.",
      "Puede elegir entre modo claro, oscuro o sistema.",
    ],
    minutes: 2,
    important: true,
    read: true,
  },
];

export function SessionSidebarGuides() {
  const [search, setSearch] = useState("");
  const [showImportant, setShowImportant] = useState(false);

  const filteredGuides = guides.filter(guide => {
    const matchesSearch =
      guide.title.toLowerCase().includes(search.toLowerCase()) ||
      guide.description.toLowerCase().includes(search.toLowerCase()) ||
      guide.author.toLowerCase().includes(search.toLowerCase());

    const matchesImportance = showImportant ? guide.important : true;

    return matchesSearch && matchesImportance;
  });

  return (
    <Sidebar collapsible="none" className="hidden flex-1 md:flex">
      <SidebarHeader className="p-4 border-b gap-3.5">
        <div className="flex items-center justify-between">
          <span className="font-medium">Guias</span>
          <div className="flex items-center gap-2">
            <Switch checked={showImportant} onCheckedChange={setShowImportant} />
            <Label>Importante</Label>
          </div>
        </div>
        <InputGroup>
          <InputGroupAddon>
            <IconSearch />
          </InputGroupAddon>
          <InputGroupInput placeholder="Buscar guias..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </InputGroup>
      </SidebarHeader>
      <SidebarContent className="pt-4">
        {filteredGuides.map((guide, index) => (
          <Dialog key={guide.id}>
            <DialogTrigger>
              <div className={cn("border-b p-4 flex flex-col gap-2", index === 0 && "border-t")}>
                <div className="flex justify-between items-center text-sm">
                  <span className="">
                    {guide.title}
                  </span>
                  <span>
                    {guide.minutes} min
                  </span>
                </div>
                <span className="text-muted-foreground text-sm font-light line-clamp-3 text-start">
                  {guide.description}
                </span>
                <span className="text-sm font-light line-clamp-3 text-start">
                  Por {guide.author}
                </span>
              </div>
            </DialogTrigger>
            <DialogContent className="w-md">
              <DialogHeader>
                <DialogTitle>{guide.title}</DialogTitle>
                <DialogDescription>
                  {guide.description}
                </DialogDescription>
              </DialogHeader>
              <div className="no-scrollbar -mx-4 max-h-[50vh] overflow-y-auto px-4">
                <ol className="mb-4 leading-normal opacity-80 text-sm list-decimal list-inside space-y-2">
                  {guide.body.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cerrar</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}