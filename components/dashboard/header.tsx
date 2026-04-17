'use client';

import { useAuth } from '@/lib/auth-context';
import { Clock } from 'lucide-react';

export default function Header() {
  const { user } = useAuth();
  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : 'Good afternoon';

  return (
    <div className='border-b border-border bg-card px-6 py-4'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-2xl font-bold text-foreground'>
            {greeting}, {user?.name}!
          </h2>
          <p className='text-sm text-muted-foreground mt-1'>
            Welcome to EdgeNet Consulting Clientele
          </p>
        </div>
        <div className='flex items-center gap-2 text-muted-foreground text-sm'>
          <Clock className='w-4 h-4' />
          <span>{now.toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
}
