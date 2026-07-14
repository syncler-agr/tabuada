import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import { Cores, Espacos, Fontes, Raios } from '@/constants/theme';
import type { EstadoAlternativa } from '@/types';

type Props = {
  valor: number;
  estado: EstadoAlternativa;
  desabilitado: boolean;
  onPress: (valor: number) => void;
};

const CORES_POR_ESTADO: Record<EstadoAlternativa, { fundo: string; borda: string; texto: string }> = {
  neutro: { fundo: Cores.superficieClara, borda: Cores.borda, texto: Cores.texto },
  correta: { fundo: Cores.acertoEscuro, borda: Cores.acerto, texto: Cores.texto },
  errada: { fundo: Cores.erroEscuro, borda: Cores.erro, texto: Cores.texto },
  apagada: { fundo: Cores.superficie, borda: Cores.borda, texto: Cores.textoSuave },
};

export function AnswerButton({ valor, estado, desabilitado, onPress }: Props) {
  const escala = useRef(new Animated.Value(1)).current;

  const animarEscala = (para: number) => {
    Animated.spring(escala, {
      toValue: para,
      useNativeDriver: true,
      speed: 30,
      bounciness: 6,
    }).start();
  };

  const cores = CORES_POR_ESTADO[estado];

  return (
    <Animated.View style={[styles.envolucro, { transform: [{ scale: escala }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Alternativa ${valor}`}
        accessibilityState={{ disabled: desabilitado }}
        disabled={desabilitado}
        onPress={() => onPress(valor)}
        onPressIn={() => animarEscala(0.96)}
        onPressOut={() => animarEscala(1)}
        style={[styles.botao, { backgroundColor: cores.fundo, borderColor: cores.borda }]}>
        <Text style={[styles.texto, { color: cores.texto }]}>{valor}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  envolucro: {
    flexGrow: 1,
    flexBasis: '45%',
  },
  botao: {
    minHeight: 88,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Espacos.md,
    borderRadius: Raios.lg,
    borderWidth: 2,
  },
  texto: {
    fontSize: Fontes.alternativa,
    fontWeight: '700',
  },
});
