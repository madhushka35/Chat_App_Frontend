import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from "react-native";

import {
  createChat,
  getChatHistory,
  getGroupMembers,
  uploadChatAudio,
  uploadChatImage,
} from "@/api/chatApi";
import ChatHeader from "@/components/chat-header";
import ForwardModal from "@/components/ForwardModal";
import MessageActionsModal from "@/components/MessageActionsModal";
import MessageBubble from "@/components/MessageBubble";
import MessageInput from "@/components/MessageInput";
import Colors from "@/constants/colors";
import { useAppSettings } from "@/contexts/AppSettingsContext";
import useAppStyles from "@/hooks/useAppStyles";
import { setActiveChatUserId } from "@/services/activeChat";
import { getUser } from "@/services/storage";
import { showToast } from "@/services/toast";
import {
  addSocketListener,
  connectSocket,
  sendSocketMessage,
} from "@/services/websocket";
import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

const resolveMediaUri = (uri: string) =>
  uri.startsWith("http") || uri.startsWith("file://") ? uri : `${process.env.EXPO_PUBLIC_API_URL}${uri}`;

export default function ChatScreen() {
  const { id, name, image, mode, chatId: chatIdParam } =
    useLocalSearchParams<{
      id?: string;
      name?: string;
      image?: string;
      mode?: string;
      chatId?: string;
    }>();

  const isGroup = mode === "group";
  const receiverId = Number(id);

  const [chatId, setChatId] = useState<number | null>(
    isGroup ? Number(chatIdParam) : null,
  );
  const [messages, setMessages] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [online, setOnline] = useState(true);
  const [typing, setTyping] = useState(false);
  const [members, setMembers] = useState<any[]>([]);
  const [forwardMessage, setForwardMessage] = useState<any>(null);
  const [actionsMessage, setActionsMessage] = useState<any>(null);
  const [editingMessage, setEditingMessage] = useState<any>(null);
  const { colors } = useAppStyles();
  const { wallpaper } = useAppSettings();
  const styles = createStyles(colors);
  const listRef = useRef<FlatList>(null);

  const getSenderName = (senderId: number) =>
    members.find((m) => m.user_id === senderId)?.full_name;

  const sendMessage = (message: string, messageType: string = "text") => {
    if (!chatId || !currentUser) return;

    if (isGroup) {
      sendSocketMessage({
        type: "group_chat",
        chatId,
        sender: currentUser.user_id,
        message,
        messageType,
      });
    } else {
      sendSocketMessage({
        type: "chat",
        chatId,
        sender: currentUser.user_id,
        receiver: receiverId,
        message,
        messageType,
      });
    }

    setMessages((prev) => [
      ...prev,
      {
        message_id: Date.now(),
        sender_id: currentUser.user_id,
        message,
        message_type: messageType,
        status_id: 1,
        created_at: new Date(),
      },
    ]);
  };

  const sendImage = async (uri: string) => {
    try {
      const response = await uploadChatImage(uri);

      if (response.success) {
        sendMessage(response.image, "image");
      }
    } catch (err) {
      console.log(err);
    }
  };

  const sendAudio = async (uri: string) => {
    try {
      const response = await uploadChatAudio(uri);

      if (response.success) {
        sendMessage(response.audio, "audio");
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleTypingStart = () => {
    if (isGroup) return;

    sendSocketMessage({
      type: "typing",
      chatId,
      sender: currentUser?.user_id,
      receiver: receiverId,
    });
  };

  const showCallComingSoon = () =>
    Alert.alert("Coming Soon", "Voice and video calling aren't available yet.");

  const handleTypingStop = () => {
    if (isGroup) return;

    sendSocketMessage({
      type: "stop_typing",
      chatId,
      sender: currentUser?.user_id,
      receiver: receiverId,
    });
  };

  const deleteMessage = (messageId: number) => {
    sendSocketMessage({
      type: "delete_message",
      messageId,
      chatId,
      sender: currentUser?.user_id,
      receiver: isGroup ? undefined : receiverId,
      isGroup,
    });

    setMessages((prev) => prev.filter((msg) => msg.message_id !== messageId));
  };

  const handleLongPress = (item: any) => {
    setActionsMessage(item);
  };

  const sendReaction = (messageId: number, emoji: string) => {
    if (!currentUser) return;

    sendSocketMessage({
      type: "reaction",
      messageId,
      chatId,
      sender: currentUser.user_id,
      receiver: isGroup ? undefined : receiverId,
      isGroup,
      emoji,
    });
  };

  const submitEdit = (text: string) => {
    if (!editingMessage || !currentUser) return;

    sendSocketMessage({
      type: "edit_message",
      messageId: editingMessage.message_id,
      chatId,
      sender: currentUser.user_id,
      receiver: isGroup ? undefined : receiverId,
      isGroup,
      newMessage: text,
    });

    setMessages((prev) =>
      prev.map((msg) =>
        msg.message_id === editingMessage.message_id
          ? { ...msg, message: text, is_edited: true }
          : msg,
      ),
    );

    setEditingMessage(null);
  };

  const handleForward = (target: any) => {
    if (!forwardMessage || !currentUser) return;

    const isTargetGroup = target.chat_type === "group";

    sendSocketMessage(
      isTargetGroup
        ? {
            type: "group_chat",
            chatId: target.chat_id,
            sender: currentUser.user_id,
            message: forwardMessage.message,
            messageType: forwardMessage.message_type,
          }
        : {
            type: "chat",
            chatId: target.chat_id,
            sender: currentUser.user_id,
            receiver: target.other_user_id,
            message: forwardMessage.message,
            messageType: forwardMessage.message_type,
          },
    );

    setForwardMessage(null);

    showToast({
      title: "Forwarded",
      body: `Sent to ${target.chat_title}`,
    });
  };

  useEffect(() => {
    if (messages.length === 0) return;

    listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    if (!isGroup) setActiveChatUserId(receiverId);

    loadChat().then((unsub) => {
      unsubscribe = unsub;
    });

    return () => {
      if (!isGroup) setActiveChatUserId(null);
      unsubscribe?.();
    };
  }, []);

  const loadChat = async () => {
    const user = await getUser();

    setCurrentUser(user);

    connectSocket(user.user_id);

    const unsubscribe = addSocketListener((data) => {
      if (data.type === "chat") {
        const belongsHere = isGroup
          ? data.chatId === chatId
          : data.sender === receiverId;

        if (!belongsHere) return;

        setMessages((prev) => [
          ...prev,
          {
            message_id: data.message_id,
            sender_id: data.sender,
            message: data.message,
            message_type: data.messageType,
            status_id: data.status_id,
            created_at: data.created_at,
          },
        ]);

        if (!isGroup) {
          setTyping(false);

          sendSocketMessage({
            type: "seen",
            messageId: data.message_id,
            sender: data.sender,
          });
        }
      }

      if (data.type === "status" && !isGroup) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.message_id === data.messageId
              ? { ...msg, status_id: data.status_id }
              : msg,
          ),
        );
      }

      if (data.type === "message_deleted") {
        setMessages((prev) =>
          prev.filter((msg) => msg.message_id !== data.messageId),
        );
      }

      if (data.type === "message_edited") {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.message_id === data.messageId
              ? { ...msg, message: data.message, is_edited: true }
              : msg,
          ),
        );
      }

      if (data.type === "message_reaction") {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.message_id === data.messageId
              ? { ...msg, reactions: data.reactions }
              : msg,
          ),
        );
      }

      if (data.type === "blocked") {
        Alert.alert("Blocked", data.message);
      }

      if (!isGroup) {
        if (data.type === "typing" && data.sender === receiverId) {
          setTyping(true);
        }

        if (data.type === "stop_typing" && data.sender === receiverId) {
          setTyping(false);
        }

        if (data.type === "presence" && data.userId === receiverId) {
          setOnline(data.is_online);
        }
      }
    });

    if (isGroup) {
      await initGroupChat();
    } else {
      await initChat();
    }

    return unsubscribe;
  };

  const initGroupChat = async () => {
    try {
      const cid = Number(chatIdParam);

      setChatId(cid);

      const [historyRes, membersRes] = await Promise.all([
        getChatHistory(cid),
        getGroupMembers(cid),
      ]);

      if (historyRes.success) setMessages(historyRes.messages);
      if (membersRes.success) setMembers(membersRes.members);
    } catch (err) {
      console.log(err);
    }
  };

  const initChat = async () => {
    try {
      const chat = await createChat(receiverId);

      setChatId(chat.chatId);

      const history = await getChatHistory(chat.chatId);

      if (history.success) {
        setMessages(history.messages);

        history.messages
          .filter(
            (msg: any) => msg.sender_id === receiverId && msg.status_id !== 3,
          )
          .forEach((msg: any) => {
            sendSocketMessage({
              type: "seen",
              messageId: msg.message_id,
              sender: msg.sender_id,
            });
          });
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ChatHeader
          name={String(name)}
          image={
            isGroup
              ? undefined
              : image
                ? `${process.env.EXPO_PUBLIC_API_URL}${image}`
                : `https://i.pravatar.cc/150?u=${id}`
          }
          online={online}
          typing={typing}
          isGroup={isGroup}
          memberCount={members.length}
          onCallPress={showCallComingSoon}
        />
        <View style={[styles.messagesWrapper, { backgroundColor: wallpaper || colors.background }]}>
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => item.message_id.toString()}
            onContentSizeChange={() =>
              listRef.current?.scrollToEnd({ animated: false })
            }
            renderItem={({ item }) => (
              <MessageBubble
                message={
                  item.message_type === "image" || item.message_type === "audio"
                    ? resolveMediaUri(item.message)
                    : item.message
                }
                mine={item.sender_id === currentUser?.user_id}
                status={item.status_id}
                messageType={item.message_type}
                senderName={isGroup ? getSenderName(item.sender_id) : undefined}
                showTicks={!isGroup}
                onLongPress={() => handleLongPress(item)}
                reactions={item.reactions}
                isEdited={!!item.is_edited}
                currentUserId={currentUser?.user_id}
                onToggleReaction={(emoji) => sendReaction(item.message_id, emoji)}
                time={new Date(item.created_at).toLocaleTimeString([], {
                  hour: "2-digit",

                  minute: "2-digit",
                })}
              />
            )}
            contentContainerStyle={{
              padding: 15,
            }}
          />
        </View>

        <MessageInput
          onSend={sendMessage}
          onSendImage={sendImage}
          onSendAudio={sendAudio}
          onTypingStart={handleTypingStart}
          onTypingStop={handleTypingStop}
          editingText={editingMessage?.message ?? null}
          onSubmitEdit={submitEdit}
          onCancelEdit={() => setEditingMessage(null)}
        />
      </KeyboardAvoidingView>

      <ForwardModal
        visible={!!forwardMessage}
        onClose={() => setForwardMessage(null)}
        onForward={handleForward}
      />

      <MessageActionsModal
        visible={!!actionsMessage}
        onClose={() => setActionsMessage(null)}
        onReact={(emoji) => sendReaction(actionsMessage?.message_id, emoji)}
        canCopy={
          !!actionsMessage &&
          (actionsMessage.message_type === "text" || !actionsMessage.message_type)
        }
        canEdit={
          !!actionsMessage &&
          actionsMessage.sender_id === currentUser?.user_id &&
          (actionsMessage.message_type === "text" || !actionsMessage.message_type)
        }
        canDelete={
          !!actionsMessage && actionsMessage.sender_id === currentUser?.user_id
        }
        onCopy={() => Clipboard.setStringAsync(actionsMessage?.message ?? "")}
        onEdit={() => setEditingMessage(actionsMessage)}
        onForward={() => setForwardMessage(actionsMessage)}
        onDelete={() => deleteMessage(actionsMessage?.message_id)}
      />
    </SafeAreaView>
  );
}

const createStyles = (colors: typeof Colors.dark) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  messagesWrapper: {
    flex: 1,
  },
});
