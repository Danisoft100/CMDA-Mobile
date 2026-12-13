import { useCallback, useEffect, useRef } from "react";
import type { Socket } from "socket.io-client";

export type ChatMessage = {
  _id: string;
  sender: string;
  receiver: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
  clientMessageId?: string;
  read?: boolean;
  readAt?: string | null;
  deliveredAt?: string | null;
};

export type MessageStatus = "sending" | "sent" | "delivered" | "read";

/** sending → clock; sent → one grey tick; delivered → two grey ticks; read → two blue ticks. */
export const messageStatus = (message: ChatMessage): MessageStatus => {
  if (String(message._id || "").startsWith("temp_")) return "sending";
  if (message.read || message.readAt) return "read";
  if (message.deliveredAt) return "delivered";
  return "sent";
};

/** True when `message` belongs to the conversation between `me` and `other`. */
export const isInConversation = (message: ChatMessage, me: string, other: string) =>
  (String(message.sender) === String(me) && String(message.receiver) === String(other)) ||
  (String(message.sender) === String(other) && String(message.receiver) === String(me));

/** Adds or updates one message; a server copy replaces the optimistic one with the same clientMessageId. */
export const upsertMessage = (list: ChatMessage[], message: ChatMessage): ChatMessage[] => {
  const withoutTemp = message.clientMessageId
    ? list.filter((m) => !(String(m._id).startsWith("temp_") && m.clientMessageId === message.clientMessageId))
    : list;
  const index = withoutTemp.findIndex((m) => m._id === message._id);
  if (index === -1) return [...withoutTemp, message];
  const next = [...withoutTemp];
  next[index] = { ...next[index], ...message };
  return next;
};

/** Applies a delivered/read update from the server to the matching messages. */
export const applyStatus = (
  list: ChatMessage[],
  { messageIds = [], status, at }: { messageIds?: string[]; status: "delivered" | "read"; at: string },
): ChatMessage[] => {
  const ids = new Set(messageIds.map(String));
  return list.map((m) => {
    if (!ids.has(String(m._id))) return m;
    if (status === "read") return { ...m, read: true, readAt: at, deliveredAt: m.deliveredAt || at };
    return { ...m, deliveredAt: m.deliveredAt || at };
  });
};

const TYPING_REPEAT_MS = 2500;
const TYPING_IDLE_MS = 3000;

/** Sends "typing" at most every 2.5 s while typing, and "stopped" after 3 s idle, on send and on leave. */
export const useTypingEmitter = (socket: Socket | null, to: string) => {
  const lastSent = useRef(0);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typing = useRef(false);

  const stop = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    if (typing.current && socket && to) socket.emit("typing", { to, isTyping: false });
    typing.current = false;
    lastSent.current = 0;
  }, [socket, to]);

  const onKeystroke = useCallback(() => {
    if (!socket || !to) return;
    const now = Date.now();
    if (now - lastSent.current > TYPING_REPEAT_MS) {
      socket.emit("typing", { to, isTyping: true });
      lastSent.current = now;
      typing.current = true;
    }
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(stop, TYPING_IDLE_MS);
  }, [socket, to, stop]);

  useEffect(() => stop, [stop]);

  return { onKeystroke, stop };
};
