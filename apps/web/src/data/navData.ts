interface NavLinkProps {
  id: number;
  label: string;
  href: `/${string}`;
}

export const navLinks: NavLinkProps[] = [
  {
    id: 1,
    label: 'Sobre',
    href: '/sobre'
  },
  {
    id: 2,
    label: 'Projetos',
    href: '/projetos'
  },
  {
    id: 3,
    label: 'Redes Sociais',
    href: '/redes-sociais'
  },
  {
    id: 4,
    label: 'Contato',
    href: '/contato'
  }
];
