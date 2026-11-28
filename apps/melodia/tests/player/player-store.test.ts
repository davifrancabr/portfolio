import {
  usePlayerStore,
  type PlayerTrack
} from '@/features/player/player-store';
import { beforeEach, describe, expect, it, vi } from 'vitest';

function makeTrack(id: string, durationMs = 60_000): PlayerTrack {
  return {
    id,
    title: `Faixa ${id}`,
    artist: 'Artista',
    audioUrl: `/audio/${id}`,
    durationMs
  };
}

const queue = [makeTrack('a', 60_000), makeTrack('b', 120_000), makeTrack('c')];

beforeEach(() => {
  vi.restoreAllMocks();
  usePlayerStore.getState().clear();
});

describe('playQueue', () => {
  it('inicia a fila na faixa escolhida e registra o contexto', () => {
    usePlayerStore.getState().playQueue(queue, 1, 'album-42');

    const state = usePlayerStore.getState();
    expect(state.queue).toEqual(queue);
    expect(state.currentIndex).toBe(1);
    expect(state.contextId).toBe('album-42');
    expect(state.isPlaying).toBe(true);
    expect(state.positionMs).toBe(0);
    expect(state.durationMs).toBe(queue[1]?.durationMs);
    expect(state.seekVersion).toBe(1);
  });

  it('limita o índice inicial ao tamanho da fila', () => {
    usePlayerStore.getState().playQueue(queue, 99);

    expect(usePlayerStore.getState().currentIndex).toBe(queue.length - 1);

    usePlayerStore.getState().playQueue(queue, -5);
    expect(usePlayerStore.getState().currentIndex).toBe(0);
  });

  it('ignora uma fila vazia', () => {
    usePlayerStore.getState().playQueue(queue);
    const before = usePlayerStore.getState();

    usePlayerStore.getState().playQueue([]);

    expect(usePlayerStore.getState()).toEqual(before);
  });
});

describe('togglePlay e pause', () => {
  it('alterna reprodução apenas quando há faixa atual', () => {
    usePlayerStore.getState().playQueue(queue);
    usePlayerStore.getState().pause();
    expect(usePlayerStore.getState().isPlaying).toBe(false);

    usePlayerStore.getState().togglePlay();
    expect(usePlayerStore.getState().isPlaying).toBe(true);

    usePlayerStore.getState().clear();
    usePlayerStore.getState().togglePlay();
    expect(usePlayerStore.getState().isPlaying).toBe(false);
  });
});

describe('next', () => {
  it('avança para a próxima faixa e dá a volta no fim da fila', () => {
    usePlayerStore.getState().playQueue(queue, 2);
    usePlayerStore.getState().pause();
    usePlayerStore.getState().setPositionMs(10_000);
    const seekVersion = usePlayerStore.getState().seekVersion;

    usePlayerStore.getState().next();

    const state = usePlayerStore.getState();
    expect(state.currentIndex).toBe(0);
    expect(state.durationMs).toBe(queue[0]?.durationMs);
    expect(state.positionMs).toBe(0);
    expect(state.isPlaying).toBe(false);
    expect(state.seekVersion).toBe(seekVersion + 1);
  });

  it('reinicia a faixa única sem alterar o estado de reprodução', () => {
    usePlayerStore.getState().playQueue([makeTrack('única')]);
    usePlayerStore.getState().pause();
    usePlayerStore.getState().setPositionMs(5_000);
    const seekVersion = usePlayerStore.getState().seekVersion;

    usePlayerStore.getState().next();

    const state = usePlayerStore.getState();
    expect(state.currentIndex).toBe(0);
    expect(state.positionMs).toBe(0);
    expect(state.isPlaying).toBe(false);
    expect(state.seekVersion).toBe(seekVersion + 1);
  });

  it('escolhe uma faixa diferente quando shuffle está ativo', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    usePlayerStore.getState().playQueue(queue);
    usePlayerStore.getState().toggleShuffle();

    usePlayerStore.getState().next();

    expect(usePlayerStore.getState().currentIndex).toBe(1);
  });

  it('não faz nada sem faixa atual', () => {
    usePlayerStore.getState().next();

    expect(usePlayerStore.getState().currentIndex).toBe(-1);
  });
});

describe('previous', () => {
  it('volta para a faixa anterior nos primeiros 3 segundos', () => {
    usePlayerStore.getState().playQueue(queue, 1);

    usePlayerStore.getState().previous();

    expect(usePlayerStore.getState().currentIndex).toBe(0);
    expect(usePlayerStore.getState().positionMs).toBe(0);
  });

  it('dá a volta para a última faixa quando está na primeira', () => {
    usePlayerStore.getState().playQueue(queue);

    usePlayerStore.getState().previous();

    expect(usePlayerStore.getState().currentIndex).toBe(queue.length - 1);
  });

  it('reinicia a faixa atual após 3 segundos reproduzidos', () => {
    usePlayerStore.getState().playQueue(queue, 1);
    usePlayerStore.getState().seek(5_000);
    const seekVersion = usePlayerStore.getState().seekVersion;

    usePlayerStore.getState().previous();

    const state = usePlayerStore.getState();
    expect(state.currentIndex).toBe(1);
    expect(state.positionMs).toBe(0);
    expect(state.isPlaying).toBe(true);
    expect(state.seekVersion).toBe(seekVersion + 1);
  });

  it('volta de faixa exatamente aos 3 segundos', () => {
    usePlayerStore.getState().playQueue(queue, 1);
    usePlayerStore.getState().seek(3_000);

    usePlayerStore.getState().previous();

    expect(usePlayerStore.getState().currentIndex).toBe(0);
  });

  it('reinicia uma fila de única faixa', () => {
    usePlayerStore.getState().playQueue([makeTrack('única')]);
    usePlayerStore.getState().seek(5_000);

    usePlayerStore.getState().previous();

    const state = usePlayerStore.getState();
    expect(state.currentIndex).toBe(0);
    expect(state.positionMs).toBe(0);
  });
});

describe('handleEnded', () => {
  it('para no fim da fila quando repeat está off', () => {
    usePlayerStore.getState().playQueue(queue, 2);

    usePlayerStore.getState().handleEnded();

    const state = usePlayerStore.getState();
    expect(state.currentIndex).toBe(2);
    expect(state.isPlaying).toBe(false);
    expect(state.positionMs).toBe(0);
  });

  it('reinicia a mesma faixa com repeat one', () => {
    usePlayerStore.getState().playQueue(queue, 1);
    usePlayerStore.getState().seek(10_000);
    const seekVersion = usePlayerStore.getState().seekVersion;
    usePlayerStore.getState().cycleRepeat();
    usePlayerStore.getState().cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe('one');

    usePlayerStore.getState().handleEnded();

    const state = usePlayerStore.getState();
    expect(state.currentIndex).toBe(1);
    expect(state.isPlaying).toBe(true);
    expect(state.positionMs).toBe(0);
    expect(state.seekVersion).toBe(seekVersion + 1);
  });

  it('dá a volta na fila com repeat all', () => {
    usePlayerStore.getState().playQueue(queue, 2);
    usePlayerStore.getState().cycleRepeat();

    usePlayerStore.getState().handleEnded();

    const state = usePlayerStore.getState();
    expect(state.repeat).toBe('all');
    expect(state.currentIndex).toBe(0);
    expect(state.isPlaying).toBe(true);
  });

  it('avança para a próxima faixa no meio da fila', () => {
    usePlayerStore.getState().playQueue(queue, 0);

    usePlayerStore.getState().handleEnded();

    expect(usePlayerStore.getState().currentIndex).toBe(1);
    expect(usePlayerStore.getState().isPlaying).toBe(true);
  });

  it('respeita shuffle ao escolher a próxima faixa', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    usePlayerStore.getState().playQueue(queue);
    usePlayerStore.getState().toggleShuffle();

    usePlayerStore.getState().handleEnded();

    expect(usePlayerStore.getState().currentIndex).toBe(1);
  });

  it('não faz nada sem faixa atual', () => {
    usePlayerStore.getState().handleEnded();

    expect(usePlayerStore.getState().isPlaying).toBe(false);
  });
});

describe('seek, duração e volume', () => {
  it('limita o seek à duração conhecida', () => {
    usePlayerStore.getState().playQueue(queue);
    const seekVersion = usePlayerStore.getState().seekVersion;

    usePlayerStore.getState().seek(-100);
    expect(usePlayerStore.getState().positionMs).toBe(0);

    usePlayerStore.getState().seek(999_999);
    expect(usePlayerStore.getState().positionMs).toBe(60_000);
    expect(usePlayerStore.getState().seekVersion).toBe(seekVersion + 2);
  });

  it('ignora posições negativas vindas do elemento de áudio', () => {
    usePlayerStore.getState().setPositionMs(-50);

    expect(usePlayerStore.getState().positionMs).toBe(0);
  });

  it('normaliza durações inválidas', () => {
    usePlayerStore.getState().setDurationMs(-10);
    expect(usePlayerStore.getState().durationMs).toBe(0);

    usePlayerStore.getState().setDurationMs(Number.NaN);
    expect(usePlayerStore.getState().durationMs).toBe(0);
  });

  it('limita o volume entre 0 e 1 e sincroniza o mute', () => {
    usePlayerStore.getState().setVolume(2);
    expect(usePlayerStore.getState().volume).toBe(1);
    expect(usePlayerStore.getState().isMuted).toBe(false);

    usePlayerStore.getState().setVolume(0);
    expect(usePlayerStore.getState().isMuted).toBe(true);

    usePlayerStore.getState().toggleMute();
    expect(usePlayerStore.getState().isMuted).toBe(false);
  });
});

describe('preferências do player', () => {
  it('cicla o repeat na ordem off -> all -> one -> off', () => {
    const store = usePlayerStore.getState();

    store.cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe('all');
    store.cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe('one');
    store.cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe('off');
  });

  it('persiste apenas as preferências, não a fila', () => {
    usePlayerStore.getState().playQueue(queue);
    usePlayerStore.getState().setVolume(0.3);
    usePlayerStore.getState().toggleShuffle();

    const raw = window.localStorage.getItem('melodia-player-preferences');
    expect(raw).not.toBeNull();

    const persisted = JSON.parse(raw ?? '{}').state;
    expect(persisted).toMatchObject({
      volume: 0.3,
      shuffle: true,
      repeat: 'off'
    });
    expect(persisted).not.toHaveProperty('queue');
    expect(persisted).not.toHaveProperty('currentIndex');
  });

  it('clear restaura o estado inicial', () => {
    usePlayerStore.getState().playQueue(queue, 1);
    usePlayerStore.getState().seek(1_000);

    usePlayerStore.getState().clear();

    const state = usePlayerStore.getState();
    expect(state.queue).toEqual([]);
    expect(state.currentIndex).toBe(-1);
    expect(state.isPlaying).toBe(false);
    expect(state.positionMs).toBe(0);
    expect(state.durationMs).toBe(0);
    expect(state.seekVersion).toBe(0);
  });
});
