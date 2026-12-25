import emojiRegex from 'emoji-regex';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { styles } from './game-styles';

type Props = {
  value: string;
  onChange: (icon: string) => void;
  disabled?: boolean;
};

export function EmojiPicker({ value, onChange, disabled }: Props) {
  function change(text: string) {
    if (!text) {
      onChange('');
      return;
    }
    // A flag or a family can contain several code points.
    const icons = text.match(emojiRegex());
    if (!icons?.length) return;
    const last = icons[icons.length - 1];
    onChange(last === value ? icons[0] : last);
  }

  return (
    <View style={local.field}>
      <Text style={styles.setting}>Emoji</Text>
      <TextInput
        accessibilityLabel="Emoji"
        style={local.input}
        value={value}
        editable={!disabled}
        selectTextOnFocus
        autoCorrect={false}
        spellCheck={false}
        placeholder="＋"
        onChangeText={change}
      />
      <Text style={[styles.hint, local.hint]}>Chạm vô ô rồi chọn một emoji trên bàn phím hoặc dán vô đây.</Text>
    </View>
  );
}

const local = StyleSheet.create({
  field: { alignItems: 'center', gap: 8 },
  input: {
    backgroundColor: 'white',
    borderColor: '#b4cabb',
    borderWidth: 2,
    borderRadius: 18,
    fontSize: 38,
    height: 72,
    width: 100,
    textAlign: 'center',
  },
  hint: { textAlign: 'center', maxWidth: 360 },
});
