'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient, UnauthorizedError } from '@/lib/api-client';
import { useAuth } from '@/lib/auth-context';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { TrendingUp } from 'lucide-react';

const COLORS = [
  'oklch(0.517 0.211 259.773)',
  'oklch(0.72 0.096 258.549)',
  'oklch(0.577 0.245 27.325)',
  'oklch(0.646 0.222 41.116)',
  'oklch(0.769 0.188 70.08)',
];

export default function AnalyticsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [clientsData, setClientsData] = useState<{ name: string; contacts: number }[]>([]);
  const [stats, setStats] = useState({ totalClients: 0, totalContacts: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;

    const load = async () => {
      try {
        const clientsRes = await apiClient.getClients(1, 100);
        let totalContacts = 0;
        const chartData = clientsRes.items.map((client) => {
          const count = client.contacts?.length ?? 0;
          totalContacts += count;
          return { name: client.name, contacts: count };
        });

        setClientsData(chartData);
        setStats({ totalClients: clientsRes.meta.total, totalContacts });
      } catch (error) {
        if (error instanceof UnauthorizedError) {
          router.replace('/login');
          return;
        }

        toast.error('Failed to load analytics data');
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [authLoading, isAuthenticated, router]);

  const maxContacts = Math.max(...clientsData.map((c) => c.contacts), 1);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <TrendingUp className="w-8 h-8 text-primary" /> Analytics
        </h1>
        <p className="text-muted-foreground mt-1">Overview of your CRM data and metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 border-0 shadow-md">
          <p className="text-sm text-muted-foreground mb-2">Total Clients</p>
          {isLoading ? <Skeleton className="h-8 w-12" /> : <p className="text-4xl font-bold text-primary">{stats.totalClients}</p>}
        </Card>
        <Card className="p-6 border-0 shadow-md">
          <p className="text-sm text-muted-foreground mb-2">Total Contacts</p>
          {isLoading ? <Skeleton className="h-8 w-12" /> : <p className="text-4xl font-bold text-secondary">{stats.totalContacts}</p>}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 border-0 shadow-md">
          <h2 className="text-xl font-bold text-foreground mb-4">Contacts by Client</h2>
          {isLoading ? (
            <Skeleton className="h-80" />
          ) : clientsData.length === 0 ? (
            <div className="flex items-center justify-center h-80 text-muted-foreground">No data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={clientsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="contacts" fill="oklch(0.517 0.211 259.773)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-6 border-0 shadow-md">
          <h2 className="text-xl font-bold text-foreground mb-4">Top Clients</h2>
          {isLoading ? (
            <Skeleton className="h-80" />
          ) : clientsData.length === 0 ? (
            <div className="flex items-center justify-center h-80 text-muted-foreground">No data available</div>
          ) : (
            <div className="space-y-3">
              {[...clientsData].sort((a, b) => b.contacts - a.contacts).slice(0, 8).map((client, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-foreground truncate">{client.name}</span>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2 rounded-full"
                      style={{ width: `${(client.contacts / maxContacts) * 100}px`, backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <span className="text-sm text-muted-foreground min-w-8 text-right">{client.contacts}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="p-6 border-0 shadow-md">
        <h2 className="text-xl font-bold text-foreground mb-4">Client Details</h2>
        {isLoading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : clientsData.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No data available</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Client Name</th>
                  <th className="text-right py-3 px-4 font-semibold text-foreground">Contacts</th>
                  <th className="text-right py-3 px-4 font-semibold text-foreground">% of Total</th>
                </tr>
              </thead>
              <tbody>
                {[...clientsData].sort((a, b) => b.contacts - a.contacts).map((client, idx) => (
                  <tr key={idx} className="border-b border-border hover:bg-accent/5 transition-colors">
                    <td className="py-3 px-4 text-foreground">{client.name}</td>
                    <td className="py-3 px-4 text-right text-foreground font-medium">{client.contacts}</td>
                    <td className="py-3 px-4 text-right text-muted-foreground">
                      {stats.totalContacts > 0 ? ((client.contacts / stats.totalContacts) * 100).toFixed(1) : 0}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
