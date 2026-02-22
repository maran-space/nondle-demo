import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Item, ItemContent, ItemDescription, ItemFooter, ItemGroup, ItemMedia, ItemTitle } from "@/components/ui/item";
import { guides } from "@/lib/docs/guides";
import { IconSearch } from "@tabler/icons-react";
import React from "react";

export function GuidesPage() {
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredGuides = guides.filter(guide =>
      guide.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guide.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 flex flex-col gap-8 items-center overflow-y-scroll container mx-auto">
      <h2 className="text-center text-3xl">Guias</h2>
      <InputGroup className="w-sm">
        <InputGroupAddon>
            <IconSearch />
        </InputGroupAddon>
        <InputGroupInput placeholder="Buscar guias..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <InputGroupAddon align={'inline-end'}>
          {filteredGuides.length}
        </InputGroupAddon>
      </InputGroup>
      <ItemGroup className="grid grid-cols-3 gap-4">
        {
          filteredGuides.map((item) => (
            <Dialog>
                <DialogTrigger asChild>
                    <Item key={item.id} variant="outline">
                      <ItemMedia variant="icon">
                        <item.icon/>
                      </ItemMedia>
                      <ItemContent>
                          <ItemTitle>{item.title}</ItemTitle>
                          <ItemDescription>{item.description}</ItemDescription>
                      </ItemContent>
                      <ItemFooter>
                      </ItemFooter>
                    </Item>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{item.title}</DialogTitle>
                        <DialogDescription>{item.description}</DialogDescription>
                    </DialogHeader>
                    <div className="no-scrollbar -mx-4 max-h-[50vh] overflow-y-auto px-4">
                        <ol className="space-y-2 list-decimal list-inside">
                            {item.body.map((step, index) => (
                                <li key={index}>{step}</li>
                            ))}
                        </ol>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" size="sm">Cerrar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
          ))
        }
      </ItemGroup>
    </div>
  )
}