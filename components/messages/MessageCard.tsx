import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import React, { useEffect, useRef } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { palette, typography } from "~/theme";
import type { MessageStatus } from "~/utils/chat";

type MProps = {
  type: "sender" | "receiver";
  message: string;
  timestamp: string;
  status?: MessageStatus;
  onLongPress?: () => void;
};

const READ_BLUE = "#34B7F1";

/** sending → clock; sent → one grey tick; delivered → two grey ticks; read → two blue ticks. */
const TICKS: Record<MessageStatus, { icon: any; color: string; label: string }> = {
  sending: { icon: "time-outline", color: palette.grey, label: "Sending" },
  sent: { icon: "checkmark", color: palette.grey, label: "Sent" },
  delivered: { icon: "checkmark-done", color: palette.grey, label: "Delivered" },
  read: { icon: "checkmark-done", color: READ_BLUE, label: "Read" },
};

const MessageCard = ({ type, message, timestamp, status, onLongPress }: MProps) => {
  const tick = type === "sender" && status ? TICKS[status] : null;
  return (
    <Pressable style={styles.messageContainer} onLongPress={onLongPress} delayLongPress={450}>
      <View style={[styles.messageCard, type === "sender" ? styles.sender : styles.receiver]}>
        <Text style={styles.messageText}>{message}</Text>
      </View>
      <View style={[styles.metaRow, type === "sender" ? styles.senderMeta : styles.receiverMeta]}>
        <Text style={styles.timeStamp}>{timestamp}</Text>
        {tick ? (
          <Ionicons
            name={tick.icon}
            size={15}
            color={tick.color}
            accessibilityLabel={tick.label}
            accessible
          />
        ) : null}
      </View>
    </Pressable>
  );
};

/** Three pulsing dots shown while the other person is typing. */
export const TypingBubble = () => {
  const dots = useRef([0, 1, 2].map(() => new Animated.Value(0.3))).current;
  useEffect(() => {
    const loops = dots.map((dot, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 150),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 300, useNativeDriver: true }),
          Animated.delay((2 - index) * 150),
        ]),
      ),
    );
    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <View style={[styles.messageCard, styles.receiver, styles.typingCard]} accessibilityLabel="Typing">
      {dots.map((dot, index) => (
        <Animated.View key={index} style={[styles.dot, { opacity: dot }]} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  messageContainer: {
    marginBottom: 10,
  },
  messageCard: {
    color: palette.black,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: "75%",
  },
  sender: {
    backgroundColor: palette.onPrimaryContainer,
    borderTopRightRadius: 0,
    alignSelf: "flex-end",
  },
  receiver: {
    backgroundColor: palette.white,
    borderTopLeftRadius: 0,
    alignSelf: "flex-start",
  },
  messageText: {
    ...typography.textBase,
    ...typography.fontMedium,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  senderMeta: { alignSelf: "flex-end" },
  receiverMeta: { alignSelf: "flex-start" },
  timeStamp: {
    fontSize: 12,
    color: palette.grey,
  },
  typingCard: {
    flexDirection: "row",
    gap: 5,
    paddingVertical: 16,
    marginBottom: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.grey,
  },
});

export default MessageCard;
