import { useState, type ReactNode } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { EmojiPicker } from './emoji-picker';
import { styles } from './game-styles';

type Props = {
  name: string;
  icon: string;
  prompt?: string;
  photo?: string;
  voice?: string;
  children: ReactNode;
  disabled: boolean;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  stopAudio: () => void;
  save: (name: string, prompt: string, icon: string) => void;
  removeMedia: (kind: 'photo' | 'voice') => void;
  remove: () => void;
};

export function ItemActions({
  name, icon, prompt, photo, voice, children, disabled, enabled, onToggle, stopAudio, save, removeMedia, remove,
}: Props) {
  const [open, setOpen] = useState(false);
  const [emoji, setEmoji] = useState(icon);
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const valid = !!title.trim() && (prompt === undefined || !!instructions.trim());

  function edit() {
    stopAudio();
    setTitle(name);
    setEmoji(icon);
    setInstructions(prompt ?? '');
    setOpen(true);
  }

  function clearPhoto() {
    try {
      removeMedia('photo');
    } catch {
      Alert.alert('Chưa gỡ được hình. Ba mẹ thử lại nha.');
    }
  }

  function confirmVoiceRemoval() {
    stopAudio();
    Alert.alert('Gỡ bản thu của “' + name + '”?', 'Bé sẽ nghe giọng đọc mặc định sau khi gỡ.', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Gỡ bản thu',
        style: 'destructive',
        onPress: () => {
          try {
            removeMedia('voice');
          } catch {
            Alert.alert('Chưa gỡ được bản thu. Ba mẹ thử lại nha.');
          }
        },
      },
    ]);
  }

  function confirmDelete() {
    stopAudio();
    Alert.alert('Xóa “' + name + '”?', 'Hình và bản thu của mục này cũng sẽ bị xóa.', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          try {
            remove();
          } catch {
            Alert.alert('Chưa xóa được. Ba mẹ thử lại nha.');
          }
        },
      },
    ]);
  }

  function close() {
    if (disabled) return;
    stopAudio();
    setOpen(false);
  }

  function submit() {
    try {
      save(title.trim(), instructions.trim(), emoji);
      close();
    } catch {
      Alert.alert('Chưa lưu được. Ba mẹ thử lại nha.');
    }
  }

  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" disabled={disabled} onPress={edit} style={styles.button}>
        <Text style={styles.label}>Chỉnh sửa</Text>
      </Pressable>
      <Pressable accessibilityRole="button" disabled={disabled} onPress={confirmDelete}
        style={[styles.button, { backgroundColor: '#fbe1db' }]}>
        <Text style={[styles.label, { color: '#a12f22' }]}>Xóa</Text>
      </Pressable>
      <Modal visible={open} onRequestClose={close} presentationStyle="formSheet">
        <ScrollView style={styles.page} contentContainerStyle={styles.center}
          automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Chỉnh sửa</Text>
          <View style={[styles.row, { alignItems: 'center' }]}>
            <Text style={styles.setting}>Cho bé chơi</Text>
            <Switch
              accessibilityLabel="Cho bé chơi"
              value={enabled}
              disabled={disabled}
              onValueChange={value => {
                try {
                  onToggle(value);
                } catch {
                  Alert.alert('Chưa lưu được lựa chọn. Ba mẹ thử lại nha.');
                }
              }}
            />
          </View>
          <Text style={styles.setting}>{prompt === undefined ? 'Đáp án' : 'Tên'}</Text>
          <TextInput style={styles.input} accessibilityLabel={prompt === undefined ? 'Đáp án' : 'Tên'}
            value={title} maxLength={40} onChangeText={setTitle} />
          {prompt !== undefined && (
            <>
              <Text style={styles.setting}>Lời hướng dẫn cho bé</Text>
              <TextInput style={styles.input} accessibilityLabel="Lời hướng dẫn cho bé"
                value={instructions} multiline maxLength={180} onChangeText={setInstructions} />
            </>
          )}
          <EmojiPicker value={emoji} onChange={setEmoji} disabled={disabled} />
          {photo && (
            <View style={{ alignItems: 'center', gap: 10 }}>
              <Image source={{ uri: photo }} accessibilityLabel={name}
                resizeMode="contain" style={{ width: 200, height: 150, borderRadius: 20 }} />
              <Pressable accessibilityRole="button" onPress={clearPhoto} disabled={disabled}
                style={[styles.button, { backgroundColor: '#fbe1db' }]}>
                <Text style={[styles.label, { color: '#a12f22' }]}>Gỡ hình</Text>
              </Pressable>
            </View>
          )}
          <View style={styles.row}>
            {children}
            {voice && (
              <Pressable accessibilityRole="button" onPress={confirmVoiceRemoval} disabled={disabled}
                style={[styles.button, { backgroundColor: '#fbe1db' }]}>
                <Text style={[styles.label, { color: '#a12f22' }]}>
                  {prompt === undefined ? 'Gỡ bản thu đáp án' : 'Gỡ bản thu'}
                </Text>
              </Pressable>
            )}
          </View>
          <Text style={styles.hint}>Công tắc, hình và bản thu được lưu ngay trên máy.</Text>
          <View style={styles.row}>
            <Pressable style={styles.button} disabled={disabled} onPress={close}>
              <Text style={styles.label}>Đóng</Text>
            </Pressable>
            <Pressable style={[styles.button, (!valid || disabled) && { opacity: 0.5 }]} disabled={!valid || disabled} onPress={submit}>
              <Text style={styles.label}>Lưu thay đổi</Text>
            </Pressable>
          </View>
        </ScrollView>
      </Modal>
    </View>
  );
}
