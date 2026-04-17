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

interface Contact {
  id: string;
  name: string;
  title?: string;
  email: string;
  phone?: string;
  birthday?: string;
  client: {
    id: string;
    name: string;
  };
}

interface Client {
  id: string;
  name: string;
}

interface ContactFormModalProps {
  contact?: Contact | null;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}

export default function ContactFormModal({
  contact,
  onClose,
  onSave,
}: ContactFormModalProps) {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthday, setBirthday] = useState('');
  const [clientId, setClientId] = useState('');
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadClients = async () => {
      try {
        const response = await apiClient.getClients(1, 100);
        setClients(response.items);
      } catch (error) {
        toast.error('Failed to load clients');
      } finally {
        setIsLoading(false);
      }
    };

    if (contact) {
      setName(contact.name);
      setTitle(contact.title || '');
      setEmail(contact.email);
      setPhone(contact.phone || '');
      setBirthday(contact.birthday ? contact.birthday.split('T')[0] : '');
      setClientId(contact.client.id);
    }

    loadClients();
  }, [contact]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !clientId) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        name: name.trim(),
        title: title.trim() || undefined,
        email: email.trim(),
        phone: phone.trim() || undefined,
        birthday: birthday || undefined,
        clientId,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {contact ? 'Edit Contact' : 'Create New Contact'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {contact ? 'Edit contact details' : 'Create a new contact'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Full Name *
            </label>
            <Input
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Client *
            </label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger disabled={isLoading || isSaving}>
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Job Title
            </label>
            <Input
              placeholder="e.g., Manager, Director"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Email *
            </label>
            <Input
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Phone
            </label>
            <Input
              type="tel"
              placeholder="+1 (555) 000-0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={isSaving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Birthday
            </label>
            <Input
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              disabled={isSaving}
            />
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
              {contact ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
