'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { apiClient } from '@/lib/api-client';
import { toast } from 'sonner';
import { Loader } from 'lucide-react';

interface Client {
  id: string;
  name: string;
  accountManagerId?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface ClientFormModalProps {
  client?: Client | null;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}

export default function ClientFormModal({
  client,
  onClose,
  onSave,
}: ClientFormModalProps) {
  const [name, setName] = useState('');
  const [accountManagerId, setAccountManagerId] = useState('');
  const [managers, setManagers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadManagers = async () => {
      try {
        const users = await apiClient.getUsers();
        const managerUsers = users.items.filter(
          (u) => u.role === 'ADMIN' || u.role === 'ACCOUNT_MANAGER'
        );
        setManagers(managerUsers);
      } catch (error) {
        toast.error('Failed to load account managers');
      } finally {
        setIsLoading(false);
      }
    };

    if (client) {
      setName(client.name);
      setAccountManagerId(client.accountManagerId || '');
    }
    loadManagers();
  }, [client]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Please enter a client name');
      return;
    }

    if (!accountManagerId) {
      toast.error('Please select an account manager');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        name: name.trim(),
        accountManagerId,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {client ? 'Edit Client' : 'Create New Client'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {client ? 'Edit client details' : 'Create a new client'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Client Name *
            </label>
            <Input
              placeholder="Company name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Account Manager *
            </label>
            <Select value={accountManagerId} onValueChange={setAccountManagerId}>
              <SelectTrigger disabled={isLoading || isSaving}>
                <SelectValue placeholder="Select account manager" />
              </SelectTrigger>
              <SelectContent>
                {managers.map((manager) => (
                  <SelectItem key={manager.id} value={manager.id}>
                    {manager.name} ({manager.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving || isLoading}
              className="flex-1 gap-2 bg-primary hover:bg-primary/90"
            >
              {isSaving && <Loader className="w-4 h-4 animate-spin" />}
              {client ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
