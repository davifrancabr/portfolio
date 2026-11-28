import { DocsExplorer } from '@/features/docs/components/docs-explorer';
import { docFeatures } from '@/features/docs/data';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

describe('DocsExplorer', () => {
  it('mostra todas as funcionalidades por padrão', () => {
    render(<DocsExplorer />);

    expect(
      screen.getByText(`${docFeatures.length} funcionalidades encontradas`)
    ).toBeInTheDocument();
  });

  it('busca ignorando acentos e caixa', async () => {
    const user = userEvent.setup();
    render(<DocsExplorer />);

    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar na documentação' }),
      'autorizacao'
    );

    expect(screen.getByText('Proteção de rotas')).toBeInTheDocument();
    expect(screen.queryByText('Criar conta')).not.toBeInTheDocument();
  });

  it('filtra por categoria', async () => {
    const user = userEvent.setup();
    render(<DocsExplorer />);
    const expected = docFeatures.filter(
      feature => feature.category === 'player'
    ).length;

    await user.click(screen.getByRole('button', { name: /^Player/ }));

    expect(
      screen.getByText(`${expected} funcionalidades encontradas`)
    ).toBeInTheDocument();
    expect(screen.queryByText('Criar conta')).not.toBeInTheDocument();
  });

  it('permite limpar busca e filtros', async () => {
    const user = userEvent.setup();
    render(<DocsExplorer />);

    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar na documentação' }),
      'termo-inexistente'
    );
    await user.click(screen.getByRole('button', { name: /^Player/ }));

    expect(screen.getByText('Nenhum resultado')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    expect(
      screen.getByText(`${docFeatures.length} funcionalidades encontradas`)
    ).toBeInTheDocument();
  });
});
