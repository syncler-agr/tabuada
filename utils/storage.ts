import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Recordes, TabuadaEscolhida } from '@/types';
import { TABUADAS, TOTAL_QUESTOES } from '@/utils/game';

const PREFIXO = '@tabuada/recorde/';

/** Todas as opções jogáveis: as tabuadas de 1 a 10 mais o modo misto. */
export const OPCOES: readonly TabuadaEscolhida[] = [...TABUADAS, 'misto'];

/** Chave usada no objeto de recordes (e no sufixo da chave do AsyncStorage). */
export function chaveRecorde(escolhida: TabuadaEscolhida): string {
  return String(escolhida);
}

function chaveArmazenamento(escolhida: TabuadaEscolhida): string {
  return `${PREFIXO}${chaveRecorde(escolhida)}`;
}

/** Converte o valor cru vindo do AsyncStorage num número de acertos válido. */
function interpretarAcertos(bruto: string | null): number | null {
  if (bruto === null) return null;

  const numero = Number(bruto);
  const valido = Number.isInteger(numero) && numero >= 0 && numero <= TOTAL_QUESTOES;
  return valido ? numero : null;
}

/** Lê os recordes de todas as tabuadas de uma vez (para o menu). */
export async function lerRecordes(): Promise<Recordes> {
  try {
    const pares = await AsyncStorage.multiGet(OPCOES.map(chaveArmazenamento));

    const recordes: Recordes = {};
    for (const [chave, valor] of pares) {
      const acertos = interpretarAcertos(valor);
      if (acertos !== null) {
        recordes[chave.slice(PREFIXO.length)] = acertos;
      }
    }
    return recordes;
  } catch {
    // Sem recordes é um estado válido do menu: não vale quebrar a tela por isso.
    return {};
  }
}

/** Lê o recorde de uma tabuada. Devolve 0 quando ainda não há recorde. */
export async function lerRecorde(escolhida: TabuadaEscolhida): Promise<number> {
  try {
    const bruto = await AsyncStorage.getItem(chaveArmazenamento(escolhida));
    return interpretarAcertos(bruto) ?? 0;
  } catch {
    return 0;
  }
}

/**
 * Salva o resultado como recorde se ele superar o anterior.
 * Devolve `true` quando um novo recorde foi gravado.
 */
export async function salvarRecorde(escolhida: TabuadaEscolhida, acertos: number): Promise<boolean> {
  try {
    const anterior = await lerRecorde(escolhida);
    if (acertos <= anterior) return false;

    await AsyncStorage.setItem(chaveArmazenamento(escolhida), String(acertos));
    return true;
  } catch {
    return false;
  }
}
