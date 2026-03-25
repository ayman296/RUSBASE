import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, FlatList, StyleSheet, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform,
  Image, Linking, SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, FONTS, SPACING, RADIUS } from '../../utils/theme';
import { Spinner } from '../../components/UI';
import { chatAPI, API_URL } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { io } from 'socket.io-client';

const SOCKET_URL = API_URL.replace('/api', '');

export default function ChatScreen() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    loadChat();
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit('join_student', user.id || user._id);
    socketRef.current.on('new_message', ({ message }) => {
      setMessages(prev => [...prev, message]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    });
    return () => socketRef.current?.disconnect();
  }, [user]);

  const loadChat = async () => {
    try {
      const res = await chatAPI.getMy();
      setMessages(res.data.data?.messages || []);
      chatAPI.markRead().catch(() => {});
    } catch {}
    setLoading(false);
  };

  const send = async (file = null) => {
    if (!text.trim() && !file) return;
    setSending(true);
    try {
      const fd = new FormData();
      if (text.trim()) fd.append('content', text.trim());
      if (file) fd.append('file', file);
      const res = await chatAPI.sendMessage(fd);
      setMessages(prev => [...prev, res.data.data]);
      setText('');
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch {}
    setSending(false);
  };

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
    if (!res.canceled) {
      const asset = res.assets[0];
      send({ uri: asset.uri, name: 'image.jpg', type: 'image/jpeg' });
    }
  };

  const pickDoc = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: '*/*' });
    if (!res.canceled) {
      const asset = res.assets[0];
      send({ uri: asset.uri, name: asset.name, type: asset.mimeType || 'application/octet-stream' });
    }
  };

  if (!user) {
    return (
      <View style={styles.guestBox}>
        <Text style={styles.guestEmoji}>💬</Text>
        <Text style={styles.guestTitle}>Chat with Consultant</Text>
        <Text style={styles.guestSub}>Sign in to chat directly with our admission consultant — completely free!</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatar}><Text style={styles.avatarText}>🎓</Text></View>
        <View>
          <Text style={styles.headerName}>Admission Consultant</Text>
          <Text style={styles.headerStatus}>🟢 Available</Text>
        </View>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }} keyboardVerticalOffset={90}>
        {/* Messages */}
        {loading ? <Spinner /> : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(_, i) => i.toString()}
            contentContainerStyle={{ padding: SPACING.lg, gap: 8 }}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            ListEmptyComponent={
              <View style={styles.emptyChat}>
                <Text style={styles.emptyChatEmoji}>👋</Text>
                <Text style={styles.emptyChatText}>Hi {user.fullName?.split(' ')[0]}! How can I help you today?</Text>
                <Text style={styles.emptyChatSub}>Ask about universities, admission process, documents, or anything related to studying in Russia.</Text>
              </View>
            }
            renderItem={({ item }) => {
              const isAdmin = item.sender === 'admin';
              return (
                <View style={[styles.msgRow, isAdmin ? styles.msgRowLeft : styles.msgRowRight]}>
                  {isAdmin && <View style={styles.msgAvatar}><Text style={{ fontSize: 14 }}>🎓</Text></View>}
                  <View style={[styles.bubble, isAdmin ? styles.bubbleAdmin : styles.bubbleStudent]}>
                    {item.content ? <Text style={[styles.bubbleText, isAdmin && { color: COLORS.text }]}>{item.content}</Text> : null}
                    {item.fileUrl && item.fileType === 'image' && (
                      <Image source={{ uri: item.fileUrl }} style={styles.bubbleImage} resizeMode="cover" />
                    )}
                    {item.fileUrl && item.fileType === 'document' && (
                      <TouchableOpacity onPress={() => Linking.openURL(item.fileUrl)} style={styles.docBubble}>
                        <Ionicons name="document-outline" size={16} color={isAdmin ? COLORS.primary : COLORS.white} />
                        <Text style={[styles.docBubbleText, !isAdmin && { color: 'rgba(255,255,255,0.9)' }]} numberOfLines={1}>{item.fileName || 'File'}</Text>
                      </TouchableOpacity>
                    )}
                    <Text style={[styles.bubbleTime, isAdmin && { color: COLORS.textLight }]}>
                      {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
              );
            }}
          />
        )}

        {/* Input */}
        <View style={styles.inputRow}>
          <TouchableOpacity onPress={pickImage} style={styles.iconBtn}>
            <Ionicons name="image-outline" size={22} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={pickDoc} style={styles.iconBtn}>
            <Ionicons name="attach-outline" size={22} color={COLORS.textSecondary} />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={COLORS.textLight}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={1000}
          />
          <TouchableOpacity
            onPress={() => send()}
            disabled={sending || !text.trim()}
            style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
          >
            <Ionicons name="send" size={18} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header:         { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: COLORS.white },
  avatar:         { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  avatarText:     { fontSize: 20 },
  headerName:     { fontSize: FONTS.sizes.md, fontWeight: '700', color: COLORS.text },
  headerStatus:   { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary, marginTop: 1 },
  msgRow:         { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  msgRowLeft:     { justifyContent: 'flex-start' },
  msgRowRight:    { justifyContent: 'flex-end' },
  msgAvatar:      { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  bubble:         { maxWidth: '75%', borderRadius: 18, padding: SPACING.md, gap: 4 },
  bubbleAdmin:    { backgroundColor: COLORS.background, borderBottomLeftRadius: 4 },
  bubbleStudent:  { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  bubbleText:     { fontSize: FONTS.sizes.md, color: COLORS.white, lineHeight: 22 },
  bubbleImage:    { width: 200, height: 150, borderRadius: RADIUS.md, marginTop: 4 },
  docBubble:      { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  docBubbleText:  { fontSize: FONTS.sizes.sm, color: COLORS.primary, flex: 1 },
  bubbleTime:     { fontSize: 10, color: 'rgba(255,255,255,0.6)', alignSelf: 'flex-end' },
  inputRow:       { flexDirection: 'row', alignItems: 'flex-end', padding: SPACING.md, gap: 8, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border },
  iconBtn:        { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  input:          { flex: 1, backgroundColor: COLORS.background, borderRadius: RADIUS.xl, paddingHorizontal: SPACING.md, paddingVertical: 10, fontSize: FONTS.sizes.md, color: COLORS.text, maxHeight: 100 },
  sendBtn:        { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled:{ backgroundColor: COLORS.border },
  guestBox:       { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxxl },
  guestEmoji:     { fontSize: 64, marginBottom: SPACING.lg },
  guestTitle:     { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  guestSub:       { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 24, marginTop: SPACING.sm },
  emptyChat:      { alignItems: 'center', padding: SPACING.xl, marginTop: 40 },
  emptyChatEmoji: { fontSize: 48, marginBottom: SPACING.md },
  emptyChatText:  { fontSize: FONTS.sizes.lg, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  emptyChatSub:   { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22, marginTop: 8 },
});
