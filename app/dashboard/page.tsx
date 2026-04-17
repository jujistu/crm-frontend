'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient, UnauthorizedError } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import { Users, Calendar, TrendingUp, Cake, Building } from 'lucide-react';
import { toast } from 'sonner';

interface ContactWithClient {
  id: string;
  name: string;
  email: string;
  birthday?: string;
  title?: string;
  daysUntil?: number;
  client?: { id: string; name: string };
}

export default function DashboardPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const hasLoadedRef = useRef(false);
  const [stats, setStats] = useState({
    totalClients: 0,
    totalContacts: 0,
    upcomingBirthdays: [] as ContactWithClient[],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !isAuthenticated || hasLoadedRef.current) return;
    hasLoadedRef.current = true;

    const loadDashboardData = async () => {
      try {
        const clientsRes = await apiClient.getClients(1, 100);
        const clients = clientsRes.items;

        let allContacts: ContactWithClient[] = [];
        for (const client of clients) {
          try {
            const contacts = await apiClient.getContacts(client.id);
            allContacts = allContacts.concat(
              contacts.map((c) => ({ ...c, client })),
            );
          } catch {
            // skip
          }
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcoming = allContacts
          .filter((c) => c.birthday)
          .map((c) => {
            const bday = new Date(c.birthday!);
            const thisYear = new Date(
              today.getFullYear(),
              bday.getMonth(),
              bday.getDate(),
            );
            const target =
              thisYear < today
                ? new Date(
                    today.getFullYear() + 1,
                    bday.getMonth(),
                    bday.getDate(),
                  )
                : thisYear;
            const daysUntil = Math.ceil(
              (target.getTime() - today.getTime()) / 86400000,
            );
            return { ...c, daysUntil };
          })
          .filter((c) => c.daysUntil! >= 0 && c.daysUntil! <= 30)
          .sort((a, b) => a.daysUntil! - b.daysUntil!);

        setStats({
          totalClients: clientsRes.meta.total,
          totalContacts: allContacts.length,
          upcomingBirthdays: upcoming.slice(0, 5),
        });
      } catch (error) {
        if (error instanceof UnauthorizedError) {
          router.replace('/login');
          return;
        }

        console.error('Failed to load dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, [authLoading, isAuthenticated, router]);

  return (
    <div className='p-6 space-y-6'>
      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <StatCard
          icon={Building}
          label='Total Clients'
          value={stats.totalClients}
          isLoading={isLoading}
          color='primary'
        />
        <StatCard
          icon={Users}
          label='Total Contacts'
          value={stats.totalContacts}
          isLoading={isLoading}
          color='primary'
        />
        <StatCard
          icon={Calendar}
          label='Birthdays This Month'
          value={stats.upcomingBirthdays.length}
          isLoading={isLoading}
          color='accent'
        />
      </div>

      <Card className='p-6 border-0 shadow-md'>
        <div className='flex items-center gap-2 mb-6'>
          <div className='p-2 rounded-lg bg-accent/10'>
            <Cake className='w-5 h-5 text-accent' />
          </div>
          <h2 className='text-xl font-bold text-foreground'>
            Upcoming Birthdays
          </h2>
        </div>

        {isLoading ? (
          <div className='space-y-3'>
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className='h-16' />
            ))}
          </div>
        ) : stats.upcomingBirthdays.length === 0 ? (
          <div className='text-center py-8'>
            <Cake className='w-12 h-12 text-muted-foreground/50 mx-auto mb-2' />
            <p className='text-muted-foreground'>
              No upcoming birthdays in the next 30 days
            </p>
          </div>
        ) : (
          <div className='space-y-3'>
            {stats.upcomingBirthdays.map((contact, idx) => (
              <div
                key={contact.id}
                className='flex items-center justify-between p-4 rounded-lg bg-accent/5 hover:bg-accent/10 transition-colors border border-accent/20'
              >
                <div className='flex-1'>
                  <div className='flex items-center gap-2 mb-1'>
                    <h3 className='font-semibold text-foreground'>
                      {contact.name}
                    </h3>
                    {idx === 0 && (
                      <Badge className='bg-accent text-accent-foreground'>
                        Next!
                      </Badge>
                    )}
                  </div>
                  <p className='text-sm text-muted-foreground'>
                    {contact.title && `${contact.title} at `}
                    <span className='font-medium text-foreground'>
                      {contact.client?.name}
                    </span>
                  </p>
                </div>
                <div className='text-right'>
                  <div className='font-semibold text-accent'>
                    {contact.daysUntil === 0
                      ? '🎂 Today!'
                      : `${contact.daysUntil} days`}
                  </div>
                  <p className='text-xs text-muted-foreground'>
                    {contact.birthday &&
                      new Date(contact.birthday).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className='p-6 border-0 shadow-md'>
        <div className='flex items-center gap-2 mb-6'>
          <div className='p-2 rounded-lg bg-primary/10'>
            <TrendingUp className='w-5 h-5 text-primary' />
          </div>
          <h2 className='text-xl font-bold text-foreground'>Quick Actions</h2>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
          <ActionButton label='View All Clients' href='/dashboard/clients' />
          <ActionButton label='Manage Contacts' href='/dashboard/contacts' />
        </div>
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  isLoading,
  color = 'primary',
}: {
  icon: any;
  label: string;
  value: number;
  isLoading: boolean;
  color?: 'primary' | 'secondary' | 'accent';
}) {
  const colorMap = {
    primary: 'bg-primary/10 text-primary',
    secondary: 'bg-secondary/10 text-secondary',
    accent: 'bg-accent/10 text-accent',
  };
  return (
    <Card className='p-6 border-0 shadow-md'>
      <div className='flex items-start justify-between'>
        <div>
          <p className='text-sm text-muted-foreground mb-1'>{label}</p>
          {isLoading ? (
            <Skeleton className='h-8 w-16' />
          ) : (
            <p className='text-3xl font-bold text-foreground'>{value}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorMap[color]}`}>
          <Icon className='w-6 h-6' />
        </div>
      </div>
    </Card>
  );
}

function ActionButton({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      className='flex items-center justify-center p-4 rounded-lg border border-primary/20 hover:bg-primary/5 transition-colors text-primary font-medium text-sm'
    >
      {label}
    </a>
  );
}
