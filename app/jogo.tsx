import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnswerButton } from '@/components/AnswerButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Cores, Espacos, Fontes, Raios } from '@/constants/theme';
import type { EstadoAlternativa, Questao, TabuadaEscolhida } from '@/types';
import { gerarRodada, interpretarTabuada, rotularTabuada, TOTAL_QUESTOES } from '@/utils/game';

const ATRASO_AVANCAR_MS = 900;

export default function JogoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tabuada?: string }>();
  const tabuada = interpretarTabuada(params.tabuada);

  if (tabuada === null) {
    return <TabuadaInvalida onVoltar={() => router.replace('/')} />;
  }

  return <Partida tabuada={tabuada} />;
}

function Partida({ tabuada }: { tabuada: TabuadaEscolhida }) {
  const router = useRouter();

  // A rodada é sorteada uma única vez, quando a partida começa.
  const questoes = useMemo(() => gerarRodada(tabuada), [tabuada]);

  const [indice, setIndice] = useState(0);
  const [acertos, setAcertos] = useState(0);
  const [escolhida, setEscolhida] = useState<number | null>(null);

  const questao = questoes[indice];
  const respondida = escolhida !== null;

  const finalizar = useCallback(
    (acertosFinais: number) => {
      router.replace({
        pathname: '/resultado',
        params: {
          tabuada: String(tabuada),
          acertos: String(acertosFinais),
          total: String(TOTAL_QUESTOES),
        },
      });
    },
    [router, tabuada]
  );

  const responder = (valor: number) => {
    if (respondida) return;

    const acertou = valor === questao.resposta;
    const novosAcertos = acertou ? acertos + 1 : acertos;

    setEscolhida(valor);
    if (acertou) setAcertos(novosAcertos);

    setTimeout(() => {
      if (indice + 1 >= questoes.length) {
        finalizar(novosAcertos);
      } else {
        setEscolhida(null);
        setIndice((atual) => atual + 1);
      }
    }, ATRASO_AVANCAR_MS);
  };

  const estadoDe = (valor: number): EstadoAlternativa => {
    if (!respondida) return 'neutro';
    if (valor === questao.resposta) return 'correta';
    if (valor === escolhida) return 'errada';
    return 'apagada';
  };

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <View style={styles.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sair da partida"
          onPress={() => router.replace('/')}
          hitSlop={12}>
          <Text style={styles.sair}>✕</Text>
        </Pressable>
        <Text style={styles.tituloTabuada}>{rotularTabuada(tabuada)}</Text>
        <Text style={styles.contadorAcertos}>✔ {acertos}</Text>
      </View>

      <View style={styles.progressoBloco}>
        <ProgressBar atual={indice} total={questoes.length} />
        <Text style={styles.contadorQuestao}>
          Questão {indice + 1} de {questoes.length}
        </Text>
      </View>

      <CartaoQuestao questao={questao} indice={indice} />

      <View style={styles.alternativas}>
        {questao.alternativas.map((valor) => (
          <AnswerButton
            key={valor}
            valor={valor}
            estado={estadoDe(valor)}
            desabilitado={respondida}
            onPress={responder}
          />
        ))}
      </View>
    </SafeAreaView>
  );
}

function CartaoQuestao({ questao, indice }: { questao: Questao; indice: number }) {
  const entrada = useRef(new Animated.Value(0)).current;

  // Anima a entrada a cada nova questão (fade + leve deslize de baixo para cima).
  useEffect(() => {
    entrada.setValue(0);
    Animated.timing(entrada, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, [indice, entrada]);

  const deslocamento = entrada.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });

  return (
    <Animated.View
      style={[styles.cartaoQuestao, { opacity: entrada, transform: [{ translateY: deslocamento }] }]}>
      <Text style={styles.textoQuestao}>
        {questao.a} × {questao.b}
      </Text>
      <Text style={styles.igual}>= ?</Text>
    </Animated.View>
  );
}

function TabuadaInvalida({ onVoltar }: { onVoltar: () => void }) {
  return (
    <SafeAreaView style={[styles.tela, styles.centralizado]} edges={['top', 'bottom']}>
      <Text style={styles.mensagemErro}>Tabuada inválida.</Text>
      <Pressable accessibilityRole="button" onPress={onVoltar} style={styles.botaoVoltar}>
        <Text style={styles.textoBotaoVoltar}>Voltar ao menu</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Cores.fundo,
    padding: Espacos.lg,
    gap: Espacos.lg,
  },
  centralizado: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sair: {
    color: Cores.textoSuave,
    fontSize: Fontes.subtitulo,
    fontWeight: '700',
    width: 40,
  },
  tituloTabuada: {
    color: Cores.texto,
    fontSize: Fontes.subtitulo,
    fontWeight: '700',
  },
  contadorAcertos: {
    color: Cores.acerto,
    fontSize: Fontes.subtitulo,
    fontWeight: '800',
    width: 40,
    textAlign: 'right',
  },
  progressoBloco: {
    gap: Espacos.sm,
  },
  contadorQuestao: {
    color: Cores.textoSuave,
    fontSize: Fontes.legenda,
    textAlign: 'center',
  },
  cartaoQuestao: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espacos.sm,
    borderRadius: Raios.lg,
    backgroundColor: Cores.superficie,
    borderWidth: 2,
    borderColor: Cores.borda,
    padding: Espacos.lg,
  },
  textoQuestao: {
    color: Cores.texto,
    fontSize: Fontes.questao,
    fontWeight: '800',
  },
  igual: {
    color: Cores.destaque,
    fontSize: Fontes.titulo,
    fontWeight: '800',
  },
  alternativas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Espacos.md,
  },
  mensagemErro: {
    color: Cores.texto,
    fontSize: Fontes.subtitulo,
    marginBottom: Espacos.lg,
  },
  botaoVoltar: {
    paddingVertical: Espacos.md,
    paddingHorizontal: Espacos.xl,
    borderRadius: Raios.pilula,
    backgroundColor: Cores.primaria,
  },
  textoBotaoVoltar: {
    color: Cores.texto,
    fontSize: Fontes.corpo,
    fontWeight: '700',
  },
});
