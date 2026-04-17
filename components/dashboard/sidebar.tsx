'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Users, Contact, LogOut, Home, Users2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: Home,
      exact: true,
    },
    {
      name: 'Clients',
      href: '/dashboard/clients',
      icon: Users,
    },
    {
      name: 'Contacts',
      href: '/dashboard/contacts',
      icon: Contact,
    },
    {
      name: 'Clientele',
      href: '/dashboard/clientele',
      icon: Users2,
    },
    {
      name: 'Analytics',
      href: '/dashboard/analytics',
      icon: BarChart3,
    },
  ];

  const isActive = (href: string, exact = false) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className='w-64 bg-sidebar border-r border-sidebar-border flex flex-col'>
      {/* Logo */}
      <div className='p-6 border-b border-sidebar-border'>
        <div className='flex items-center gap-3'>
          <Image
            src='/edgenettt.png'
            alt='EdgeNet Consulting'
            width={110}
            height={110}
          />
          <div>
            <h1 className='font-bold text-sidebar-foreground'>EdgeNet</h1>
            <p className='text-xs text-sidebar-accent-foreground'>Clientele</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className='flex-1 px-4 py-6 space-y-2'>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                active
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`}
            >
              <Icon className='w-5 h-5' />
              <span className='text-sm font-medium'>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className='p-4 border-t border-sidebar-border space-y-3'>
        <div className='px-4 py-3 rounded-lg bg-sidebar-accent/30'>
          <p className='text-xs text-sidebar-accent-foreground uppercase font-semibold'>
            {user?.role || 'User'}
          </p>
          <p className='text-sm font-medium text-sidebar-foreground truncate'>
            {user?.name}
          </p>
          <p className='text-xs text-sidebar-accent-foreground truncate'>
            {user?.email}
          </p>
        </div>

        <Button
          variant='outline'
          className='w-full gap-2'
          onClick={handleLogout}
        >
          <LogOut className='w-4 h-4' />
          <span>Logout</span>
        </Button>
      </div>
    </div>
  );
}
