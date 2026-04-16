'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient, UnauthorizedError } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import { Search, Plus, Trash2, Edit } from 'lucide-react';
import { toast } from 'sonner';
import ClientFormModal from '@/components/clients/client-form-modal';
import DeleteConfirmDialog from '@/components/common/delete-confirm-dialog';

interface Client {
  id: string;
  name: string;
  accountManager?: { name: string; email: string };
  contacts?: any[];
}

export default function ClientsPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const canEdit = user?.role === 'ADMIN' || user?.role === 'ACCOUNT_MANAGER';

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    loadClients();
  }, [authLoading, isAuthenticated, searchTerm]);

  const loadClients = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getClients(1, 100, searchTerm);
      setClients(response.items);
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        router.replace('/login');
        return;
      }

      toast.error('Failed to load clients');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiClient.deleteClient(deleteId);
      setClients(clients.filter((c) => c.id !== deleteId));
      setDeleteId(null);
      toast.success('Client deleted successfully');
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        router.replace('/login');
        return;
      }

      toast.error('Failed to delete client');
    }
  };

  const handleSaveClient = async (clientData: any) => {
    try {
      if (editingClient) {
        const updated = await apiClient.updateClient(editingClient.id, clientData);
        setClients(clients.map((c) => (c.id === editingClient.id ? updated : c)));
        toast.success('Client updated successfully');
      } else {
        const newClient = await apiClient.createClient(clientData);
        setClients([...clients, newClient]);
        toast.success('Client created successfully');
      }
      setShowModal(false);
      setEditingClient(null);
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        router.replace('/login');
        return;
      }

      toast.error('Failed to save client');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Clients</h1>
          <p className="text-muted-foreground mt-1">Manage all your clients and their information</p>
        </div>
        {canEdit && (
          <Button onClick={() => { setEditingClient(null); setShowModal(true); }} className="gap-2 bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4" /> New Client
          </Button>
        )}
      </div>

      <Card className="p-4 border-0 shadow-md">
        <div className="flex items-center gap-2 bg-input rounded-lg px-3 py-2">
          <Search className="w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search clients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-0 bg-transparent outline-none"
          />
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-40" />)}
        </div>
      ) : clients.length === 0 ? (
        <Card className="p-12 border-0 shadow-md text-center">
          <div className="text-muted-foreground">
            <p className="mb-2">No clients found</p>
            {canEdit && (
              <Button variant="outline" onClick={() => { setEditingClient(null); setShowModal(true); }}>
                Create your first client
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((client) => (
            <Card key={client.id} className="p-5 border-0 shadow-md hover:shadow-lg transition-shadow">
              <div className="space-y-3">
                <h3 className="font-bold text-lg text-foreground truncate">{client.name}</h3>

                {client.accountManager && (
                  <div className="text-sm">
                    <p className="text-muted-foreground">Account Manager</p>
                    <p className="font-medium text-foreground">{client.accountManager.name}</p>
                  </div>
                )}

                <Badge variant="secondary">
                  {client.contacts?.length ?? 0} contact{(client.contacts?.length ?? 0) !== 1 ? 's' : ''}
                </Badge>

                {canEdit && (
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" variant="outline" className="flex-1 gap-2"
                      onClick={() => { setEditingClient(client); setShowModal(true); }}>
                      <Edit className="w-3 h-3" /> Edit
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1 gap-2 text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(client.id)}>
                      <Trash2 className="w-3 h-3" /> Delete
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {showModal && (
        <ClientFormModal
          client={editingClient}
          onClose={() => { setShowModal(false); setEditingClient(null); }}
          onSave={handleSaveClient}
        />
      )}

      {deleteId && (
        <DeleteConfirmDialog
          title="Delete Client"
          description="Are you sure you want to delete this client? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
