import { useMemo, useState } from 'react';
import { SessionsTable } from '@/components/dashboard/sessions';
import { exportSessionsToExcel } from '@/services/session-actions';
import { exportSessionsToExcelClient } from '@/lib/db/client-actions';
import { useUser } from '@/hooks';
import { useSelectedBranch } from '@/hooks';
import { LoadingOverlay } from '@/components/loading-overlay';
import { useSessionsQuery, useCloseSession, useDeleteSession } from '@/hooks/use-sessions-query';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { isNative } from '@/lib/native';
import { toast } from 'sonner';
import { IconHistory, IconSortAscending } from '@tabler/icons-react';

type SortOption =
  | 'date-desc'
  | 'date-asc'
  | 'user-asc'
  | 'user-desc'
  | 'total-desc'
  | 'total-asc'
  | 'status';

export function SessionsPage() {
  const { selectedBranch } = useSelectedBranch();
  const { user } = useUser();
  const [searchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('date-desc');
  const [isExporting, setIsExporting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);

  // Determinar si debemos filtrar por sucursal
  // Si es local (branch real) filtramos por ID, si es global (business/owner) mostramos todo
  const shouldFilterByBranch = selectedBranch?.id !== selectedBranch?.business_id;

  // Usar React Query para obtener sesiones
  const { data: sessions = [], isLoading: loading } = useSessionsQuery(
    shouldFilterByBranch ? selectedBranch?.id : undefined
  );
  const closeSessionMutation = useCloseSession();
  const deleteSessionMutation = useDeleteSession();

  // Filtrar sesiones por búsqueda
  const filteredSessions = useMemo(() => {
    let filtered = sessions.filter((session) => {
      if (searchQuery === '') return true;

      const query = searchQuery.toLowerCase();
      return (
        session.user?.name.toLowerCase().includes(query) ||
        session.user?.email.toLowerCase().includes(query) ||
        session.branch?.name.toLowerCase().includes(query) ||
        session.branch?.location.toLowerCase().includes(query)
      );
    });

    // Aplicar ordenamiento
    filtered = [...filtered].sort((a, b) => {
      switch (sortOption) {
        case 'date-desc':
          return new Date(b.started_at).getTime() - new Date(a.started_at).getTime();
        case 'date-asc':
          return new Date(a.started_at).getTime() - new Date(b.started_at).getTime();
        case 'user-asc':
          return (a.user?.name || '').localeCompare(b.user?.name || '');
        case 'user-desc':
          return (b.user?.name || '').localeCompare(a.user?.name || '');
        case 'total-desc':
          return (b.total_amount || 0) - (a.total_amount || 0);
        case 'total-asc':
          return (a.total_amount || 0) - (b.total_amount || 0);
        case 'status':
          // Primero activas, luego finalizadas
          if (a.closed_at && !b.closed_at) return 1;
          if (!a.closed_at && b.closed_at) return -1;
          return new Date(b.started_at).getTime() - new Date(a.started_at).getTime();
        default:
          return 0;
      }
    });

    return filtered;
  }, [sessions, searchQuery, sortOption]);

  const handleExport = async () => {
    if (!user) {
      toast.error('Debes estar autenticado para exportar');
      return;
    }

    setIsExporting(true);
    try {
      const useClient = typeof window !== 'undefined' && isNative();
      const result = useClient
        ? await exportSessionsToExcelClient(user.id, selectedBranch?.id)
        : await exportSessionsToExcel(selectedBranch?.id);

      if (result.success && result.base64) {
        // Convertir base64 a blob
        const byteCharacters = atob(result.base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });

        // Descargar el archivo
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = result.filename || 'reporte-sesiones.xlsx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        toast.success(
          `Reporte generado correctamente. ${result.sessionCount || 0} sesiones exportadas.`
        );
      } else {
        toast.error(result.error || 'Error al generar el reporte');
      }
    } catch (error) {
      console.error('Error exportando sesiones:', error);
      toast.error('Error al exportar sesiones');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCloseSession = async (sessionId: string) => {
    closeSessionMutation.mutate(sessionId);
  };

  const handleDeleteSession = async (sessionId: string): Promise<void> => {
    console.log('[SessionsPage] handleDeleteSession llamado con sessionId:', sessionId);
    setSessionToDelete(sessionId);
    setDeleteDialogOpen(true);
    return Promise.resolve();
  };

  const confirmDeleteSession = () => {
    if (!sessionToDelete) return;
    console.log('[SessionsPage] Confirmado, ejecutando mutación para:', sessionToDelete);
    deleteSessionMutation.mutate(sessionToDelete, {
      onSuccess: () => {
        setDeleteDialogOpen(false);
        setSessionToDelete(null);
      },
      onError: () => {
        // El error ya se maneja en el hook
      },
    });
  };

  return (
    <div className={cn('p-6 space-y-4 h-dvh overflow-y-scroll', filteredSessions.length === 0 && !loading && 'flex items-center justify-center')}>
      <LoadingOverlay isLoading={loading} />
      {!loading && filteredSessions.length === 0 ? (
        <div className='py-24'>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <IconHistory />
              </EmptyMedia>
              <EmptyTitle>
                {searchQuery
                  ? 'No se encontraron sesiones'
                  : 'No hay sesiones registradas'}
              </EmptyTitle>
              <EmptyDescription>
                {searchQuery
                  ? 'Intenta ajustar la búsqueda'
                  : 'Las sesiones de los usuarios en la tienda aparecerán aquí'}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      ) : !loading && (
        <>
          <header className='flex items-center justify-between'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <IconSortAscending />
                  Ordenar
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className='w-50'>
                <DropdownMenuItem onClick={() => setSortOption('date-desc')}>
                  Fecha (más reciente)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption('date-asc')}>
                  Fecha (más antigua)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption('user-asc')}>
                  Usuario (A-Z)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption('user-desc')}>
                  Usuario (Z-A)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption('total-desc')}>
                  Total (mayor a menor)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption('total-asc')}>
                  Total (menor a mayor)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortOption('status')}>
                  Estado (activas primero)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={isExporting || filteredSessions.length === 0}
            >
              {isExporting ? 'Exportando...' : 'Descargar informe'}
            </Button>
          </header>
          <SessionsTable
            sessions={filteredSessions}
            onCloseSession={handleCloseSession}
            onDeleteSession={handleDeleteSession}
          />
        </>
      )}

      {/* Diálogo de confirmación para eliminar sesión */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro de archivar esta sesión?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La sesión será eliminada permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              console.log('[SessionsPage] Usuario canceló la eliminación');
              setSessionToDelete(null);
            }}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteSession}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleteSessionMutation.isPending}
            >
              {deleteSessionMutation.isPending ? 'Archivando...' : 'Archivar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
