import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Cores, Raios } from '@/constants/theme';

type Props = {
  /** Quantas questões já foram concluídas. */
  atual: number;
  total: number;
};

export function ProgressBar({ atual, total }: Props) {
  const progresso = useRef(new Animated.Value(0)).current;
  const fracao = total === 0 ? 0 : Math.min(Math.max(atual / total, 0), 1);

  useEffect(() => {
    Animated.timing(progresso, {
      toValue: fracao,
      duration: 300,
      useNativeDriver: false, // largura não é suportada pelo driver nativo
    }).start();
  }, [fracao, progresso]);

  const largura = progresso.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={styles.trilho}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: total, now: atual }}>
      <Animated.View style={[styles.preenchimento, { width: largura }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  trilho: {
    height: 12,
    borderRadius: Raios.pilula,
    backgroundColor: Cores.superficieClara,
    overflow: 'hidden',
  },
  preenchimento: {
    height: '100%',
    borderRadius: Raios.pilula,
    backgroundColor: Cores.primaria,
  },
});
