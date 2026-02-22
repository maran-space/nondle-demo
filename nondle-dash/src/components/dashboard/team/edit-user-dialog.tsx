'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';
import { updateUser } from '@/services/user-actions';
import { updateBranchEmployeeClient } from '@/lib/db/client-actions';
import { isNative } from "@/lib/native";
import { useUser } from '@/hooks';
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupButton } from '@/components/ui/input-group';
import { InputGroupInput } from '@/components/ui/input-group';
import { Tooltip } from '@/components/ui/tooltip';
import { TooltipTrigger } from '@/components/ui/tooltip';
import { TooltipContent } from '@/components/ui/tooltip';
import type { BusinessUser } from '@/hooks/use-business-users';
import { IconInfoCircle } from '@tabler/icons-react';

interface EditUserDialogProps {
    user: BusinessUser | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function EditUserDialog({ user, open, onOpenChange, onSuccess }: EditUserDialogProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { user: currentUser } = useUser();

    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        password: '',
    });

    // Cargar datos cuando se abre el diálogo o cambia el usuario
    useEffect(() => {
        if (open && user) {
            setFormData({
                name: user.name || '',
                phone: user.phone || '',
                password: '',
            });
        }
    }, [open, user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!user) return;

        // Validaciones
        if (!formData.name.trim()) {
            toast.error('El nombre es requerido');
            return;
        }

        if (formData.phone.trim() && formData.phone.trim().length !== 9) {
            toast.error('El número de celular debe tener exactamente 9 caracteres');
            return;
        }

        if (formData.password && formData.password.length < 8) {
            toast.error('La contraseña debe tener 8 dígitos');
            return;
        }

        setIsSubmitting(true);

        try {
            let result;

            const isInTauri = typeof window !== 'undefined' && isNative();

            const updateData: any = {
                name: formData.name,
                phone: formData.phone,
            };

            if (formData.password) {
                updateData.password = formData.password;
            }

            if (isInTauri && currentUser) {
                // Modo Cliente (Tauri)
                result = await updateBranchEmployeeClient(currentUser.id, user.userId, updateData);
            } else {
                // Modo Servidor (Server Actions)
                result = await updateUser(
                    user.userId,
                    user.id, // relationId (branches_users.id)
                    user.level,
                    updateData
                );
            }

            if (result.success) {
                toast.success('Usuario actualizado correctamente');
                onOpenChange(false);
                onSuccess?.();
            } else {
                toast.error(result.error || 'Error al actualizar usuario');
            }
        } catch (error) {
            console.error('Error:', error);
            toast.error('Error inesperado al actualizar usuario');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!user) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className='max-w-md' showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>Editar usuario</DialogTitle>
                    <DialogDescription>
                        Actualiza los datos del miembro del equipo
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor='edit-name'>Nombre</FieldLabel>
                            <Input
                                id='edit-name'
                                value={formData.name}
                                placeholder='Nombre del usuario'
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                required
                                disabled={isSubmitting}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor='edit-phone'>Teléfono</FieldLabel>
                            <InputGroup>
                                <InputGroupAddon>
                                    <InputGroupText>+51</InputGroupText>
                                </InputGroupAddon>
                                <InputGroupInput
                                    placeholder="000 000 000"
                                    id="edit-phone"
                                    type="tel"
                                    maxLength={9}
                                    value={formData.phone}
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/\D/g, ''); // Solo números
                                        if (value.length <= 9) {
                                            setFormData({ ...formData, phone: value });
                                        }
                                    }}
                                    disabled={isSubmitting}
                                    required
                                />
                                <InputGroupAddon align="inline-end">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <InputGroupButton
                                                variant="ghost"
                                                aria-label="Info"
                                                size="icon-xs"
                                            >
                                                <IconInfoCircle />
                                            </InputGroupButton>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>El número de teléfono del usuario</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='edit-password'>Nueva contraseña</FieldLabel>
                            <FieldDescription>Dejar en blanco para mantener la actual</FieldDescription>
                            <Input
                                maxLength={8}
                                type='text'
                                value={formData.password}
                                onChange={(e) =>
                                    setFormData({ ...formData, password: e.target.value })
                                }
                                disabled={isSubmitting}
                            />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor='edit-email'>Correo electrónico</FieldLabel>
                            <Input
                                id='edit-email'
                                value={user.email}
                                disabled
                            />
                        </Field>

                        <DialogFooter>
                            <Button
                                type='button'
                                variant='outline'
                                onClick={() => onOpenChange(false)}
                                disabled={isSubmitting}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type='submit'
                                disabled={
                                    isSubmitting ||
                                    !formData.name.trim()
                                }
                            >
                                {isSubmitting && <Spinner />}
                                Guardar cambios
                            </Button>
                        </DialogFooter>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    );
}
