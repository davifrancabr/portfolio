import { AuthForm } from '@/features/auth/components/auth-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Entrar | Davi Franca Dev'
};

export default function LoginPage() {
  return <AuthForm />;
}
