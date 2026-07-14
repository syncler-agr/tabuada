import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Cores, Espacos, Fontes, Raios } from '@/constants/theme';
import type { Recordes, TabuadaEscolhida } from '@/types';
import { TABUADAS, TOTAL_QUESTOES } from '@/utils/game';
import { chaveRecorde, lerRecordes } from '@/utils/storage';

export default function MenuScreen() {
  const router = useRouter();
  const [recordes, setRecordes] = useState<Recordes>({});

  // Recarrega os recordes toda vez que a tela volta ao foco (ex.: após uma partida).
  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      lerRecordes().then((salvos) => {
        if (ativo) setRecordes(salvos);
      });

      return () => {
        ativo = false;
      };
    }, [])
  );

  const jogar = (tabuada: TabuadaEscolhida) => {
    router.push({ pathname: '/jogo', params: { tabuada: String(tabuada) } });
  };

  return (
    <SafeAreaView style={styles.tela} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.conteudo} showsVerticalScrollIndicator={false}>
        <Text style={styles.titulo}>Jogo da Tabuada</Text>
        <Text style={styles.subtitulo}>
          Escolha uma tabuada e responda {TOTAL_QUESTOES} questões.
        </Text>

        <View style={styles.grade}>
          {TABUADAS.map((tabuada) => (
            <CartaoTabuada
              key={tabuada}
              titulo={String(tabuada)}
              recorde={recordes[chaveRecorde(tabuada)]}
              onPress={() => jogar(tabuada)}
            />
          ))}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Modo Misto"
          onPress={() => jogar('misto')}
          style={({ pressed }) => [styles.cartaoMisto, pressed && styles.pressionado]}>
          <Text style={styles.emojiMisto}>🎲</Text>
          <View style={styles.textosMisto}>
            <Text style={styles.tituloMisto}>Modo Misto</Text>
            <Text style={styles.legendaMisto}>Tabuadas sorteadas a cada questão</Text>
          </View>
          <Text style={styles.recordeMisto}>{rotularRecorde(recordes[chaveRecorde('misto')])}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

type CartaoProps = {
  titulo: string;
  recorde: number | undefined;
  onPress: () => void;
};

function CartaoTabuada({ titulo, recorde, onPress }: CartaoProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Tabuada do ${titulo}`}
      onPress={onPress}
      style={({ pressed }) => [styles.cartao, pressed && styles.pressionado]}>
      <Text style={styles.numeroCartao}>{titulo}</Text>
      <Text style={styles.recordeCartao}>{rotularRecorde(recorde)}</Text>
    </Pressable>
  );
}

function rotularRecorde(recorde: number | undefined): string {
  return recorde === undefined ? '—' : `🏅 ${recorde}/${TOTAL_QUESTOES}`;
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Cores.fundo,
  },
  conteudo: {
    padding: Espacos.lg,
    paddingBottom: Espacos.xxl,
    gap: Espacos.md,
  },
  titulo: {
    color: Cores.texto,
    fontSize: Fontes.titulo,
    fontWeight: '800',
  },
  subtitulo: {
    color: Cores.textoSuave,
    fontSize: Fontes.corpo,
    marginBottom: Espacos.sm,
  },
  grade: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Espacos.md,
  },
  cartao: {
    flexBasis: '30%',
    flexGrow: 1,
    minHeight: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espacos.xs,
    padding: Espacos.sm,
    borderRadius: Raios.lg,
    borderWidth: 2,
    borderColor: Cores.borda,
    backgroundColor: Cores.superficie,
  },
  numeroCartao: {
    color: Cores.texto,
    fontSize: Fontes.numeroGrande,
    fontWeight: '800',
    lineHeight: Fontes.numeroGrande + 4,
  },
  recordeCartao: {
    color: Cores.textoSuave,
    fontSize: Fontes.legenda,
  },
  cartaoMisto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espacos.md,
    marginTop: Espacos.sm,
    padding: Espacos.lg,
    borderRadius: Raios.lg,
    borderWidth: 2,
    borderColor: Cores.primaria,
    backgroundColor: Cores.primariaEscura,
  },
  emojiMisto: {
    fontSize: 36,
  },
  textosMisto: {
    flex: 1,
    gap: Espacos.xs,
  },
  tituloMisto: {
    color: Cores.texto,
    fontSize: Fontes.subtitulo,
    fontWeight: '700',
  },
  legendaMisto: {
    color: Cores.texto,
    fontSize: Fontes.legenda,
    opacity: 0.8,
  },
  recordeMisto: {
    color: Cores.texto,
    fontSize: Fontes.legenda,
    fontWeight: '600',
  },
  pressionado: {
    opacity: 0.7,
  },
});
