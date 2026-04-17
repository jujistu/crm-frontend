'use client';

import { useState, useEffect } from 'react';
import { Search, Download, Calendar, Mail, Phone, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { apiClient } from '@/lib/api-client';
import { exportToCSV, exportToXLSX } from '@/lib/export-utils';
import { toast } from 'sonner';

interface Contact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  birthday?: string;
  title?: string;
  client: {
    id: string;
    name: string;
    accountManager?: {
      id: string;
      name: string;
    };
  };
}

interface GroupedContacts {
  [key: string]: Contact[];
}

export default function ClientelePage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [groupBy, setGroupBy] = useState<'none' | 'client' | 'manager'>('none');

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setLoading(true);
        const clientsRes = await apiClient.getClients(1, 100);
        let allContacts: Contact[] = [];

        for (const client of clientsRes.items) {
          try {
            const clientContacts = await apiClient.getContacts(client.id);
            allContacts = allContacts.concat(
              clientContacts.map((c: any) => ({
                ...c,
                client: {
                  ...client,
                  accountManager: client.accountManager,
                },
              })),
            );
          } catch {
            // Skip clients with no contacts
          }
        }

        setContacts(allContacts);
        setFilteredContacts(allContacts);
      } catch (error) {
        console.error('Failed to fetch contacts:', error);
        toast.error('Failed to load contacts');
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, []);

  useEffect(() => {
    const filtered = contacts.filter(
      (contact) =>
        contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.phone || '').includes(searchTerm) ||
        contact.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.client.accountManager?.name || '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase()),
    );
    setFilteredContacts(filtered);
  }, [searchTerm, contacts]);

  const getGroupedData = (): GroupedContacts => {
    if (groupBy === 'none') {
      return { All: filteredContacts };
    }

    const grouped: GroupedContacts = {};

    filteredContacts.forEach((contact) => {
      let key = '';
      if (groupBy === 'client') {
        key = contact.client.name;
      } else if (groupBy === 'manager') {
        key = contact.client.accountManager?.name || 'Unassigned';
      }

      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(contact);
    });

    return grouped;
  };

  const getExportData = () => {
    return filteredContacts.map((contact) => ({
      name: contact.name,
      email: contact.email,
      phone: contact.phone || '',
      birthday: contact.birthday
        ? new Date(contact.birthday).toLocaleDateString('en-US')
        : '',
      client: contact.client.name,
      accountManager: contact.client.accountManager?.name || 'Unassigned',
    }));
  };

  const handleExportCSV = () => {
    if (filteredContacts.length === 0) {
      toast.error('No contacts to export');
      return;
    }

    const filename = `clientele-${new Date().toISOString().split('T')[0]}`;
    exportToCSV(getExportData(), filename);
    toast.success('Exported as CSV');
  };

  const handleExportXLSX = () => {
    if (filteredContacts.length === 0) {
      toast.error('No contacts to export');
      return;
    }

    const filename = `clientele-${new Date().toISOString().split('T')[0]}`;
    exportToXLSX(getExportData(), filename);
    toast.success('Exported as XLSX');
  };

  const groupedData = getGroupedData();
  const groupKeys = Object.keys(groupedData).sort();

  return (
    <div className='p-6 space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-foreground'>Clientele</h1>
          <p className='text-muted-foreground mt-1'>
            Complete contact directory with advanced filtering and export
            options
          </p>
        </div>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            onClick={handleExportCSV}
            className='gap-2'
            disabled={filteredContacts.length === 0}
          >
            <Download className='w-4 h-4' />
            CSV
          </Button>
          <Button
            onClick={handleExportXLSX}
            className='gap-2 bg-primary hover:bg-primary/90'
            disabled={filteredContacts.length === 0}
          >
            <Download className='w-4 h-4' />
            XLSX
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        {/* Search */}
        <div className='md:col-span-2'>
          <Card className='p-4 border-0 shadow-md'>
            <div className='flex items-center gap-2 bg-input rounded-lg px-3 py-2'>
              <Search className='w-4 h-4 text-muted-foreground' />
              <Input
                type='text'
                placeholder='Search by name, email, phone, client, or manager...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='border-0 bg-transparent outline-none'
              />
            </div>
          </Card>
        </div>

        {/* Group By */}
        <Card className='p-4 border-0 shadow-md'>
          <Select
            value={groupBy}
            onValueChange={(value: any) => setGroupBy(value)}
          >
            <SelectTrigger className='w-full'>
              <SelectValue placeholder='Group by...' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='none'>No Grouping</SelectItem>
              <SelectItem value='client'>Group by Client</SelectItem>
              <SelectItem value='manager'>Group by Manager</SelectItem>
            </SelectContent>
          </Select>
        </Card>
      </div>

      {/* Stats */}
      <Card className='p-4 border-0 shadow-md bg-primary/5'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <Users className='w-5 h-5 text-primary' />
            <div>
              <p className='text-sm text-muted-foreground'>Total Contacts</p>
              <p className='text-2xl font-bold text-foreground'>
                {filteredContacts.length}
              </p>
            </div>
          </div>
          <div className='text-right text-sm'>
            <p className='text-muted-foreground'>
              {groupKeys.length}{' '}
              {groupBy === 'none'
                ? 'Total'
                : groupBy === 'client'
                  ? 'Clients'
                  : 'Managers'}
            </p>
          </div>
        </div>
      </Card>

      {/* Table */}
      {loading ? (
        <div className='flex items-center justify-center py-12'>
          <p className='text-muted-foreground'>Loading contacts...</p>
        </div>
      ) : filteredContacts.length === 0 ? (
        <Card className='p-12 border-0 shadow-md text-center'>
          <Users className='w-12 h-12 text-muted-foreground mx-auto mb-3' />
          <p className='text-muted-foreground'>
            {searchTerm
              ? 'No contacts found matching your search.'
              : 'No contacts available.'}
          </p>
        </Card>
      ) : (
        <div className='space-y-6'>
          {groupKeys.map((groupKey) => (
            <div key={groupKey}>
              {groupBy !== 'none' && (
                <h2 className='text-lg font-semibold text-foreground mb-3 flex items-center gap-2'>
                  <Badge className='bg-primary text-primary-foreground'>
                    {groupKey}
                  </Badge>
                  <span className='text-sm text-muted-foreground'>
                    {groupedData[groupKey].length} contact
                    {groupedData[groupKey].length !== 1 ? 's' : ''}
                  </span>
                </h2>
              )}

              <Card className='border-0 shadow-md overflow-hidden'>
                <div className='overflow-x-auto'>
                  <table className='w-full'>
                    <thead>
                      <tr className='border-b border-border bg-secondary/20'>
                        <th className='text-left px-6 py-4 font-semibold text-foreground'>
                          Name
                        </th>
                        <th className='text-left px-6 py-4 font-semibold text-foreground'>
                          Email
                        </th>
                        <th className='text-left px-6 py-4 font-semibold text-foreground'>
                          Phone
                        </th>
                        <th className='text-left px-6 py-4 font-semibold text-foreground'>
                          Birthday
                        </th>
                        <th className='text-left px-6 py-4 font-semibold text-foreground'>
                          Client
                        </th>
                        <th className='text-left px-6 py-4 font-semibold text-foreground'>
                          Account Manager
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {groupedData[groupKey].map((contact, idx) => (
                        <tr
                          key={contact.id}
                          className={`border-b border-border hover:bg-secondary/10 transition-colors ${
                            idx === groupedData[groupKey].length - 1
                              ? 'border-b-0'
                              : ''
                          }`}
                        >
                          <td className='px-6 py-4'>
                            <div className='font-medium text-foreground'>
                              {contact.name}
                            </div>
                            {contact.title && (
                              <div className='text-xs text-muted-foreground'>
                                {contact.title}
                              </div>
                            )}
                          </td>
                          <td className='px-6 py-4'>
                            <a
                              href={`mailto:${contact.email}`}
                              className='text-primary hover:underline flex items-center gap-2 text-sm'
                            >
                              <Mail className='w-3 h-3' />
                              {contact.email}
                            </a>
                          </td>
                          <td className='px-6 py-4'>
                            {contact.phone ? (
                              <a
                                href={`tel:${contact.phone}`}
                                className='text-primary hover:underline flex items-center gap-2 text-sm'
                              >
                                <Phone className='w-3 h-3' />
                                {contact.phone}
                              </a>
                            ) : (
                              <span className='text-muted-foreground text-sm'>
                                —
                              </span>
                            )}
                          </td>
                          <td className='px-6 py-4'>
                            {contact.birthday ? (
                              <div className='flex items-center gap-2 text-sm'>
                                <Calendar className='w-3 h-3 text-accent' />
                                <span className='text-foreground'>
                                  {new Date(
                                    contact.birthday,
                                  ).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })}
                                </span>
                              </div>
                            ) : (
                              <span className='text-muted-foreground text-sm'>
                                —
                              </span>
                            )}
                          </td>
                          <td className='px-6 py-4'>
                            <Badge
                              variant='secondary'
                              className='bg-secondary text-white font-bold'
                            >
                              {contact.client.name}
                            </Badge>
                          </td>
                          <td className='px-6 py-4'>
                            <div className='flex items-center gap-2'>
                              <div className='w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary'>
                                {
                                  (contact.client.accountManager?.name ||
                                    '?')[0]
                                }
                              </div>
                              <span className='text-sm text-foreground'>
                                {contact.client.accountManager?.name ||
                                  'Unassigned'}
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className='px-6 py-4 bg-secondary/5 border-t border-border text-sm text-muted-foreground'>
                  Showing {groupedData[groupKey].length} contact
                  {groupedData[groupKey].length !== 1 ? 's' : ''}
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
