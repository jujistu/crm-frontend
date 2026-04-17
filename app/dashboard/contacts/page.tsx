'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { apiClient, UnauthorizedError } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import { Search, Plus, Trash2, Edit, Mail, Phone, Cake } from 'lucide-react';
import { toast } from 'sonner';
import ContactFormModal from '@/components/contacts/contact-form-modal';
import DeleteConfirmDialog from '@/components/common/delete-confirm-dialog';

interface Contact {
  id: string;
  name: string;
  title?: string;
  email: string;
  phone?: string;
  birthday?: string;
  client: { id: string; name: string };
}

export default function ContactsPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const canEdit = user?.role === 'ADMIN' || user?.role === 'ACCOUNT_MANAGER';

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    loadContacts();
  }, [authLoading, isAuthenticated]);

  const loadContacts = async () => {
    try {
      setIsLoading(true);
      const clientsRes = await apiClient.getClients(1, 100);
      const all: Contact[] = [];
      for (const client of clientsRes.items) {
        const clientContacts: any[] = client.contacts ?? [];
        for (const c of clientContacts) {
          all.push({ ...c, client: { id: client.id, name: client.name } });
        }
      }
      setContacts(all);
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        router.replace('/login');
        return;
      }

      toast.error('Failed to load contacts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiClient.deleteContact(deleteId);
      setContacts(contacts.filter((c) => c.id !== deleteId));
      setDeleteId(null);
      toast.success('Contact deleted successfully');
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        router.replace('/login');
        return;
      }

      toast.error('Failed to delete contact');
    }
  };

  const handleSaveContact = async (contactData: any) => {
    try {
      if (editingContact) {
        await apiClient.updateContact(editingContact.id, contactData);
        await loadContacts();
        toast.success('Contact updated successfully');
      } else {
        await apiClient.createContact(contactData);
        await loadContacts();
        toast.success('Contact created successfully');
      }
      setShowModal(false);
      setEditingContact(null);
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        router.replace('/login');
        return;
      }

      toast.error('Failed to save contact');
    }
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.client.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className='p-6 space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>Contacts</h1>
          <p className='text-muted-foreground mt-1'>
            Manage all your contacts and their information
          </p>
        </div>
        {canEdit && (
          <Button
            onClick={() => {
              setEditingContact(null);
              setShowModal(true);
            }}
            className='gap-2 bg-primary hover:bg-primary/90'
          >
            <Plus className='w-4 h-4' /> New Contact
          </Button>
        )}
      </div>

      <Card className='p-4 border-0 shadow-md'>
        <div className='flex items-center gap-2 bg-input rounded-lg px-3 py-2'>
          <Search className='w-4 h-4 text-muted-foreground' />
          <Input
            type='text'
            placeholder='Search contacts by name, email, or company...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='border-0 bg-transparent outline-none'
          />
        </div>
      </Card>

      {isLoading ? (
        <div className='space-y-3'>
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className='h-20' />
          ))}
        </div>
      ) : filteredContacts.length === 0 ? (
        <Card className='p-12 border-0 shadow-md text-center'>
          <div className='text-muted-foreground'>
            <p className='mb-2'>No contacts found</p>
            {canEdit && (
              <Button
                variant='outline'
                onClick={() => {
                  setEditingContact(null);
                  setShowModal(true);
                }}
              >
                Create your first contact
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className='grid gap-4'>
          {filteredContacts.map((contact) => (
            <Card
              key={contact.id}
              className='p-5 border-0 shadow-md hover:shadow-lg transition-shadow'
            >
              <div className='flex items-start justify-between'>
                <div className='flex-1 space-y-3'>
                  <div>
                    <h3 className='font-bold text-lg text-foreground'>
                      {contact.name}
                    </h3>
                    {contact.title && (
                      <p className='text-sm text-muted-foreground'>
                        {contact.title}
                      </p>
                    )}
                  </div>
                  <div className='flex flex-wrap gap-3'>
                    {contact.email && (
                      <a
                        href={`mailto:${contact.email}`}
                        className='flex items-center gap-1 text-sm text-primary hover:underline'
                      >
                        <Mail className='w-4 h-4' /> {contact.email}
                      </a>
                    )}
                    {contact.phone && (
                      <a
                        href={`tel:${contact.phone}`}
                        className='flex items-center gap-1 text-sm text-primary hover:underline'
                      >
                        <Phone className='w-4 h-4' /> {contact.phone}
                      </a>
                    )}
                  </div>
                  <div className='flex items-center gap-2 flex-wrap'>
                    <Badge
                      variant='secondary'
                      className='bg-secondary text-white font-bold'
                    >
                      {contact.client.name}
                    </Badge>
                    {contact.birthday && (
                      <Badge
                        variant='outline'
                        className='gap-1 border-accent/30 text-accent'
                      >
                        <Cake className='w-3 h-3' />
                        {new Date(contact.birthday).toLocaleDateString(
                          'en-US',
                          { month: 'short', day: 'numeric' },
                        )}
                      </Badge>
                    )}
                  </div>
                </div>
                {canEdit && (
                  <div className='flex gap-2 ml-4'>
                    <Button
                      size='sm'
                      variant='outline'
                      onClick={() => {
                        setEditingContact(contact);
                        setShowModal(true);
                      }}
                    >
                      <Edit className='w-4 h-4' />
                    </Button>
                    <Button
                      size='sm'
                      variant='outline'
                      className='text-destructive hover:text-destructive'
                      onClick={() => setDeleteId(contact.id)}
                    >
                      <Trash2 className='w-4 h-4' />
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {showModal && (
        <ContactFormModal
          contact={editingContact}
          onClose={() => {
            setShowModal(false);
            setEditingContact(null);
          }}
          onSave={handleSaveContact}
        />
      )}

      {deleteId && (
        <DeleteConfirmDialog
          title='Delete Contact'
          description='Are you sure you want to delete this contact? This action cannot be undone.'
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
