import { TooltipProvider } from '@/components/ui/tooltip';
import type { Metadata } from 'next';
import './globals.css';


export const metadata: Metadata = {
  title: {
    default: 'Davi França Dev',
    template: '%s | Davi França Dev'
  },
  description: 'Portfolio pessoal & profisional'
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="pt-BR">
      <body className="min-h-full flex flex-col">
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  );
}
