import { ReleaseTimeline } from '@/features/changelog/components/release-timeline';
import { changeKindCounts, changelogStats } from '@/features/changelog/data';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

describe('ReleaseTimeline', () => {
  it('mostra todas as mudanças por padrão', () => {
    render(<ReleaseTimeline />);

    expect(
      screen.getByText(
        `${changelogStats.changes} mudanças encontradas em ${changelogStats.releases} versões`
      )
    ).toBeInTheDocument();
  });

  it('filtra mudanças pelo termo buscado', async () => {
    const user = userEvent.setup();
    render(<ReleaseTimeline />);

    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar no changelog' }),
      'changelog'
    );

    expect(screen.getByText('Página de changelog')).toBeInTheDocument();
    expect(screen.queryByText('Página de roadmap')).not.toBeInTheDocument();
  });

  it('filtra por tipo de mudança', async () => {
    const user = userEvent.setup();
    render(<ReleaseTimeline />);

    await user.click(screen.getByRole('button', { name: /^Correções/ }));

    const count = changeKindCounts.fix;
    const label =
      count === 1 ? '1 mudança encontrada' : `${count} mudanças encontradas`;

    expect(screen.getByText(new RegExp(`^${label}`))).toBeInTheDocument();
    expect(screen.queryByText('Novidade')).not.toBeInTheDocument();
  });

  it('mantém a versão quando a busca corresponde ao release', async () => {
    const user = userEvent.setup();
    render(<ReleaseTimeline />);

    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar no changelog' }),
      '0.6.0'
    );

    expect(screen.getByText('Versão atual')).toBeInTheDocument();
    expect(screen.getByText('Página de changelog')).toBeInTheDocument();
    expect(screen.getByText('Página de roadmap')).toBeInTheDocument();
  });

  it('oferece limpar filtros quando não há resultados', async () => {
    const user = userEvent.setup();
    render(<ReleaseTimeline />);

    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar no changelog' }),
      'termo-inexistente'
    );

    expect(screen.getByText('Nenhuma mudança encontrada')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    expect(
      screen.getByText(
        `${changelogStats.changes} mudanças encontradas em ${changelogStats.releases} versões`
      )
    ).toBeInTheDocument();
  });
});
