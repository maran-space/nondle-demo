import { useState } from 'react';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { CreateUserDialog, UsersTable } from '@/components/dashboard/team';
import { useBusinessUsers, useSelectedBranch } from '@/hooks';
import { LoadingOverlay } from '@/components/loading-overlay';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { cn } from '@/lib/utils';
import { IconSearch, IconUsers } from '@tabler/icons-react';

export function TeamPage() {
  const { selectedBranch } = useSelectedBranch();
  const { users, loading, fetchUsers } = useBusinessUsers(selectedBranch?.id);
  const [searchQuery, setSearchQuery] = useState('');

  // Filtrar usuarios por búsqueda
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      searchQuery === '' ||
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  return (
    <div className='p-6 h-dvh flex flex-col'>
      <LoadingOverlay isLoading={loading} />
      <header className={cn('flex items-center justify-between mb-4', !users.length && 'hidden')}>
        <InputGroup className='w-96'>
          <InputGroupAddon>
            <IconSearch />
          </InputGroupAddon>
          <InputGroupInput
            placeholder='Buscar usuarios...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <InputGroupAddon align="inline-end">
            {users.length} usuarios
          </InputGroupAddon>
        </InputGroup>
        <CreateUserDialog onSuccess={fetchUsers} />
      </header>
      <div className={cn(filteredUsers.length === 0 && !loading && 'flex-1 flex items-center justify-center')}>
        {!loading && filteredUsers.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant='icon'>
                <IconUsers />
              </EmptyMedia>
              <EmptyTitle>
                {searchQuery
                  ? 'No se encontraron usuarios'
                  : 'No hay usuarios en el equipo'}
              </EmptyTitle>
              <EmptyDescription>
                {searchQuery
                  ? 'Intenta ajustar la búsqueda'
                  : 'Agrega usuarios a tu equipo para colaborar'}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <CreateUserDialog onSuccess={fetchUsers} />
            </EmptyContent>
          </Empty>
        ) : !loading && (
          <UsersTable users={filteredUsers} onUserUpdated={fetchUsers} />
        )}
      </div>
    </div>
  );
}
