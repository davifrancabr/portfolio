import { Header } from '@/components/Header';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s | Davi Franca Dev',
    default: 'Davi Franca Dev'
  }
};

export default function AppLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
