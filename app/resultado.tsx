import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Cores, Espacos, Fontes, Raios } from '@/constants/theme';
import type { TabuadaEscolhida } from '@/types';
import {
  calcularPorcentagem,
  emojiDesempenho,
  interpretarInteiro,
  interpretarTabuada,
  mensagemDesempenho,
  rotularTabuada,
  TOTAL_QUESTOES,
} from '@/utils/game';
import { salvarRecorde } from '@/utils/storage';

export default function ResultadoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tabuada?: string; acertos?: string; total?: string }>();

  const tabuada = interpretarTabuada(params.tabuada);
  const total = interpretarInteiro(params.total, 1, TOTAL_QUESTOES) ?? TOTAL_QUESTOES;
  const acertos = interpretarInteiro(params.acertos, 0, total);

  if (tabuada === null || acertos === null) {
    return <ResultadoInvalido onVoltar={() => router.replace('/')} />;
  }

  return <Resumo tabuada={tabuada} acertos={acertos} total={total} />;
}

function Resumo({
  tabuada,
  acertos,
  total,
}: {
  tabuada: TabuadaEscolhida;
  acertos: number;
  total: number;
}) {
  const router = useRouter();
  const [novoRecorde, setNovoRecorde] = useState(false);
  const entrada = useRef(new Animated.Value(0)).current;

  const porcentagem = calcularPorcentagem(acertos, total);

  // Salva o recorde uma única vez ao montar; sinaliza se bateu o recorde.
  useEffect(() => {
    let ativo = true;
    salvarRecorde(tabuada, acertos).then((bateu) => {
      if (ativo) setNovoRecorde(bateu);
    });
    return () => {
      ativo = false;
    };
  }, [tabuada, acertos]);

  useEffect(() => {
    Animated.spring(entrada, {
      toValue: 1,
      useNativeDriver: true,
      speed: 12,
      bounciness: 8,
    }).start();
  }, [entrada]);

  const jogarDeNovo = () => {
    router.replace({ pathname: '/jogo', params: { tabuada: String(tabuada) } });
  };

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <View style={styles.centro}>
        <Animated.View style={[styles.cartao, { transform: [{ scale: entrada }], opacity: entrada }]}>
          <Text style={styles.emoji}>{emojiDesempenho(porcentagem)}</Text>
          <Text style={styles.rotuloTabuada}>{rotularTabuada(tabuada)}</Text>

          <Text style={styles.placar}>
            {acertos}
            <Text style={styles.placarTotal}>/{total}</Text>
          </Text>
          <Text style={styles.porcentagem}>{porcentagem}% de acerto</Text>

          {novoRecorde && <Text style={styles.selo}>🏅 Novo recorde!</Text>}

          <Text style={styles.mensagem}>{mensagemDesempenho(porcentagem)}</Text>
        </Animated.View>
      </View>

      <View style={styles.acoes}>
        <Pressable
          accessibilityRole="button"
          onPress={jogarDeNovo}
          style={({ pressed }) => [styles.botao, styles.botaoPrimario, pressed && styles.pressionado]}>
          <Text style={styles.textoBotaoPrimario}>Jogar de novo</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
          style={({ pressed }) => [styles.botao, styles.botaoSecundario, pressed && styles.pressionado]}>
          <Text style={styles.textoBotaoSecundario}>Voltar ao menu</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function ResultadoInvalido({ onVoltar }: { onVoltar: () => void }) {
  return (
    <SafeAreaView style={[styles.tela, styles.centro]} edges={['top', 'bottom']}>
      <Text style={styles.mensagem}>Não foi possível carregar o resultado.</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onVoltar}
        style={[styles.botao, styles.botaoPrimario]}>
        <Text style={styles.textoBotaoPrimario}>Voltar ao menu</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Cores.fundo,
    padding: Espacos.lg,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espacos.md,
  },
  cartao: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: Espacos.sm,
    padding: Espacos.xl,
    borderRadius: Raios.lg,
    backgroundColor: Cores.superficie,
    borderWidth: 2,
    borderColor: Cores.borda,
  },
  emoji: {
    fontSize: 72,
  },
  rotuloTabuada: {
    color: Cores.textoSuave,
    fontSize: Fontes.corpo,
    fontWeight: '600',
  },
  placar: {
    color: Cores.texto,
    fontSize: Fontes.numeroGrande,
    fontWeight: '800',
  },
  placarTotal: {
    color: Cores.textoSuave,
    fontSize: Fontes.titulo,
    fontWeight: '700',
  },
  porcentagem: {
    color: Cores.primaria,
    fontSize: Fontes.subtitulo,
    fontWeight: '700',
  },
  selo: {
    marginTop: Espacos.sm,
    color: Cores.destaque,
    fontSize: Fontes.subtitulo,
    fontWeight: '800',
  },
  mensagem: {
    marginTop: Espacos.sm,
    color: Cores.texto,
    fontSize: Fontes.corpo,
    textAlign: 'center',
  },
  acoes: {
    gap: Espacos.md,
  },
  botao: {
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Raios.pilula,
    paddingHorizontal: Espacos.lg,
  },
  botaoPrimario: {
    backgroundColor: Cores.primaria,
  },
  botaoSecundario: {
    backgroundColor: Cores.superficieClara,
    borderWidth: 2,
    borderColor: Cores.borda,
  },
  textoBotaoPrimario: {
    color: Cores.texto,
    fontSize: Fontes.subtitulo,
    fontWeight: '800',
  },
  textoBotaoSecundario: {
    color: Cores.texto,
    fontSize: Fontes.subtitulo,
    fontWeight: '700',
  },
  pressionado: {
    opacity: 0.7,
  },
});
