'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useCreateProduct, useSelectedBranch } from '@/hooks';
import { useState } from 'react';
import { CreateProductForm } from './create-product-form';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { IconBuilding, IconPlus } from '@tabler/icons-react';

export function CreateProductDialog() {
  const [open, setOpen] = useState(false);
  const { selectedBranch, isLoading: branchLoading } = useSelectedBranch();
  const createProductMutation = useCreateProduct();

  const handleSuccess = () => {
    setOpen(false);
  };

  // No permitir crear productos si no hay branch seleccionado
  if (!selectedBranch && !branchLoading) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>Nuevo producto</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sucursal requerida</DialogTitle>
            <DialogDescription>
              Debes seleccionar una sucursal antes de crear productos
            </DialogDescription>
          </DialogHeader>
          <Alert>
            <IconBuilding />
            <AlertDescription>
              Por favor, selecciona una sucursal desde el menú lateral para continuar.
            </AlertDescription>
          </Alert>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={branchLoading || !selectedBranch}>
          <IconPlus />
          Nuevo producto
        </Button>
      </DialogTrigger>
      <DialogContent className='min-w-xl'>
        <DialogHeader>
          <DialogTitle>Crear producto</DialogTitle>
          <DialogDescription>
            Producto para la sucursal {selectedBranch?.name}
          </DialogDescription>
        </DialogHeader>
        <div className='no-scrollbar -mx-4 max-h-[60vh] overflow-y-auto px-4'>
          {selectedBranch && (
            <CreateProductForm
              branchId={selectedBranch.id}
              onSuccess={handleSuccess}
              onCancel={() => setOpen(false)}
              onSubmit={async (data) => {
                const result = await createProductMutation.mutateAsync(data);
                return result;
              }}
              isLoading={createProductMutation.isPending}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
