import { Image, Pressable, Text } from 'react-native';
import { colors } from '@/constants/games';
import type { Media } from '@/storage/media';
import { styles } from './game-styles';

type Props = {
  id: number;
  side: number;
  activity: Media;
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export function GameCard({ id, side, activity, selected, disabled, onPress }: Props) {
  return (
    <Pressable
      accessibilityLabel={activity.name}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.card,
        { width: side, height: side, backgroundColor: colors[id % colors.length] },
        selected && { borderWidth: 4, borderColor: '#285c4c' },
      ]}
    >
      {activity.photo ? (
        <Image source={{ uri: activity.photo }} style={styles.image} />
      ) : (
        <Text
          numberOfLines={2}
          style={{ fontSize: side * (activity.icon ? 0.54 : 0.16), textAlign: 'center' }}>
          {activity.icon || activity.name}
        </Text>
      )}
    </Pressable>
  );
}
