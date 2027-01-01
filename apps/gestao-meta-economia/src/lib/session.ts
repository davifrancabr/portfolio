import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { auth } from './auth';

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireSession() {
  const session = await getSession();

  if (!session) redirect('/login');

  return session;
}

export async function requireAdmin() {
  const session = await requireSession();

  if (session.user.role !== 'admin') notFound();

  return session;
}

export async function redirectIfAuthenticated() {
  const session = await getSession();

  if (session) redirect('/home');

  return session;
}
