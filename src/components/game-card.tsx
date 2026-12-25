import { Image, Pressable, Text } from 'react-native';
import { colors, games } from '@/constants/games';
import { styles } from './game-styles';

type Props = {
  id: number;
  side: number;
  photo?: string;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function GameCard({ id, side, photo, selected, disabled, onPress }: Props) {
  return (
    <Pressable
      accessibilityLabel={games[id][1]}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.card,
        { width: side, height: side, backgroundColor: colors[id] },
        selected && { borderWidth: 4, borderColor: '#285c4c' },
      ]}
    >
      {photo ? (
        <Image source={{ uri: photo }} style={styles.image} />
      ) : (
        <Text style={{ fontSize: side * 0.54 }}>{games[id][0]}</Text>
      )}
    </Pressable>
  );
}
