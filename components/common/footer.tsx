'use client';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='border-t border-border bg-card text-center py-4 text-sm text-muted-foreground'>
      <p>
        Edgenet Consulting clientele built by Ugwu Obiora &copy; {currentYear}
      </p>
    </footer>
  );
}
