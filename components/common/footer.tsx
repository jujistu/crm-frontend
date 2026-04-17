'use client';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='border-t border-border bg-card text-center py-4 text-sm text-muted-foreground fixed bottom-0 w-full'>
      <p>Edgenet Consulting Clientele built by Obiora &copy; {currentYear}</p>
    </footer>
  );
}
