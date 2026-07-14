/** Tabuadas disponíveis no menu. */
export type Tabuada = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

/** O que o jogador escolheu no menu: uma tabuada fixa ou o modo misto. */
export type TabuadaEscolhida = Tabuada | 'misto';

/** Uma questão de múltipla escolha: "a × b = ?". */
export type Questao = {
  readonly a: number;
  readonly b: number;
  /** Resposta correta (a × b). */
  readonly resposta: number;
  /** 4 alternativas já embaralhadas, incluindo a correta. */
  readonly alternativas: readonly number[];
};

/** Estado visual de uma alternativa depois que o jogador responde. */
export type EstadoAlternativa = 'neutro' | 'correta' | 'errada' | 'apagada';

/** Recordes de acertos indexados pela chave da tabuada ("1".."10" ou "misto"). */
export type Recordes = Partial<Record<string, number>>;

/** Resumo de uma partida terminada, exibido na tela de resultado. */
export type Resultado = {
  readonly tabuada: TabuadaEscolhida;
  readonly acertos: number;
  readonly total: number;
};
