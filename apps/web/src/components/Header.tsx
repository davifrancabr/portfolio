'use client';
import { navLinks } from '@/data/navData';
import { Home, Moon, Sun } from 'lucide-react';
import { ThemeProvider as NextThemeProvider, useTheme } from 'next-themes';
import Link from 'next/link';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from './ui/dropdown-menu';

export function ThemeProvider({
  children,
  ...props
}: Readonly<React.ComponentProps<typeof NextThemeProvider>>) {
  const scriptProps =
    typeof window === 'undefined'
      ? undefined
      : ({ type: 'application/json' } as const);

  return (
    <NextThemeProvider {...props} scriptProps={scriptProps}>
      {children}
    </NextThemeProvider>
  );
}

export function ModeToggle() {
  const { setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:bg-accent hover:text-foreground aria-expanded:bg-accent aria-expanded:text-foreground"
          />
        }
        aria-label="Alterar tema"
      >
        <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
        <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
        <span className="sr-only">Alterar tema</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('light')}>
          Claro
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>
          Escuro
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>
          Sistema
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center gap-4 border-b border-border bg-surface-3/95 px-4 text-foreground shadow-sm backdrop-blur">
      <nav className="flex w-full items-center justify-between gap-4">
        <section className="flex shrink-0 items-center gap-1">
          <Link
            href="/"
            className="group flex items-center gap-2 rounded-full px-2 py-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            aria-label="Início"
          >
            <Home className="size-4 transition-transform group-hover:-translate-y-0.5" />
            <span className="hidden sm:inline">Início</span>
          </Link>
        </section>
        <section className="min-w-0 flex-1 items-center justify-center gap-3.5 flex transition-colors">
          {navLinks.map(nav => (
            <Link
              href={nav.href}
              key={nav.id}
              className="text-md font-semibold text-muted-foreground hover:text-foreground active:font-bold"
            >
              {nav.label}
            </Link>
          ))}
        </section>
        <ModeToggle />
      </nav>
    </header>
  );
}
