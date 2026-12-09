import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { useDispatch, useSelector } from "react-redux";
import MCIcon from "@expo/vector-icons/MaterialCommunityIcons";
import { palette, typography } from "~/theme";
import MemberAvatar from "~/components/member/MemberAvatar";
import { useUpdateStatusMutation } from "~/store/api/profileApi";
import { selectAuth, updateUser } from "~/store/slices/authSlice";
import { fromNow } from "~/utils/dateFormatter";

export const STATUS_LIMIT = 140;

export const STATUS_QUICK_PICKS = [
  "At a medical outreach",
  "On call today",
  "Available to mentor",
  "Please pray for me",
  "Travelling for a conference",
];

type ClearAfter = "today" | "week" | "never";

const CLEAR_AFTER_OPTIONS: { value: ClearAfter; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "never", label: "Don't clear" },
];

/** The signed-in member's status, ignoring one that has already expired. */
export const useMyStatus = () => {
  const { user } = useSelector(selectAuth);
  const expired =
    !!user?.statusExpiresAt && new Date(user.statusExpiresAt).getTime() <= Date.now();
  return {
    user,
    statusText: expired ? "" : (user?.statusText as string) || "",
    statusUpdatedAt: expired ? null : user?.statusUpdatedAt,
    statusExpiresAt: expired ? null : user?.statusExpiresAt,
  };
};

const expiryLabel = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  return date.toDateString() === new Date().toDateString()
    ? "Clears tonight"
    : `Clears ${date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}`;
};

const statusMeta = (updatedAt?: string | null, expiresAt?: string | null) =>
  [updatedAt ? fromNow(new Date(updatedAt)) : null, expiryLabel(expiresAt)]
    .filter(Boolean)
    .join(" · ");

/** One sheet for setting, changing or clearing your status: used from Home, Profile and the header menu. */
export const StatusEditorModal = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
  const dispatch = useDispatch();
  const { statusText, statusExpiresAt } = useMyStatus();
  const [draft, setDraft] = useState("");
  const [clearAfter, setClearAfter] = useState<ClearAfter>("week");
  const [error, setError] = useState("");
  const [updateStatus, { isLoading }] = useUpdateStatusMutation();

  useEffect(() => {
    if (!visible) return;
    setDraft(statusText);
    setClearAfter(statusText && !statusExpiresAt ? "never" : "week");
    setError("");
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = (text: string) => {
    updateStatus(text ? { statusText: text, statusClearAfter: clearAfter } : { statusText: "" })
      .unwrap()
      .then((updated: any) => {
        dispatch(
          updateUser({
            statusText: updated?.statusText ?? text,
            statusUpdatedAt: updated?.statusUpdatedAt ?? (text ? new Date().toISOString() : null),
            statusExpiresAt: updated ? (updated.statusExpiresAt ?? null) : null,
          }),
        );
        Toast.show({ type: "success", text1: text ? "Status shared with members" : "Status cleared" });
        onClose();
      })
      .catch((message: any) =>
        Toast.show({
          type: "error",
          text1: typeof message === "string" ? message : "Couldn't update your status. Try again.",
        }),
      );
  };

  const submit = () => {
    const text = draft.trim();
    if (!text) {
      setError("Write something to share, or pick a suggestion.");
      return;
    }
    save(text);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close status editor"
          />
          <View style={styles.sheet} accessibilityViewIsModal>
            <View style={styles.handle} />
            <View style={styles.sheetHeader}>
              <Text style={[typography.textLg, typography.fontSemiBold, { flex: 1 }]} accessibilityRole="header">
                {statusText ? "Edit your status" : "Set a status"}
              </Text>
              <TouchableOpacity
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close"
                style={styles.iconButton}
              >
                <MCIcon name="close" size={24} color={palette.greyDark} />
              </TouchableOpacity>
            </View>

            <Text style={[typography.textSm, typography.fontSemiBold]}>What are you up to?</Text>
            <TextInput
              value={draft}
              onChangeText={(value) => {
                setDraft(value);
                if (error) setError("");
              }}
              maxLength={STATUS_LIMIT}
              placeholder="Serving at a medical outreach this weekend"
              placeholderTextColor={palette.grey}
              accessibilityLabel="Your status"
              accessibilityHint={`Up to ${STATUS_LIMIT} characters, visible to CMDA members`}
              returnKeyType="done"
              onSubmitEditing={submit}
              autoFocus
              style={[styles.input, error ? { borderColor: palette.error } : null]}
            />
            <Text style={[typography.textXs, { color: error ? palette.error : palette.greyDark }]}>
              {error || `${draft.length}/${STATUS_LIMIT} · Visible to CMDA members`}
            </Text>

            <Text style={styles.groupLabel}>Suggestions</Text>
            <View style={styles.chips}>
              {STATUS_QUICK_PICKS.map((pick) => {
                const selected = draft === pick;
                return (
                  <TouchableOpacity
                    key={pick}
                    onPress={() => {
                      setDraft(pick);
                      setError("");
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text style={[typography.textXs, { color: selected ? palette.primary : palette.black }]}>
                      {pick}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.groupLabel}>Clear after</Text>
            <View style={styles.segment} accessibilityRole="radiogroup">
              {CLEAR_AFTER_OPTIONS.map((option) => {
                const selected = clearAfter === option.value;
                return (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() => setClearAfter(option.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    style={[styles.segmentItem, selected && styles.chipSelected]}
                  >
                    <Text
                      style={[
                        typography.textXs,
                        typography.fontSemiBold,
                        { color: selected ? palette.primary : palette.black },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.actions}>
              {statusText ? (
                <TouchableOpacity
                  onPress={() => save("")}
                  disabled={isLoading}
                  accessibilityRole="button"
                  style={styles.textButton}
                >
                  <Text style={[typography.textSm, typography.fontSemiBold, { color: palette.error }]}>
                    Clear status
                  </Text>
                </TouchableOpacity>
              ) : null}
              <View style={{ flex: 1 }} />
              <TouchableOpacity
                onPress={submit}
                disabled={isLoading}
                accessibilityRole="button"
                accessibilityState={{ busy: isLoading, disabled: isLoading }}
                style={[styles.primaryButton, isLoading && { opacity: 0.7 }]}
              >
                <Text style={[typography.textSm, typography.fontSemiBold, { color: palette.white }]}>
                  {isLoading ? "Sharing…" : "Share"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

/** Home: one line. A prompt when empty, your status with Edit when set. */
export const StatusPrompt = () => {
  const [open, setOpen] = useState(false);
  const { user, statusText, statusUpdatedAt, statusExpiresAt } = useMyStatus();

  return (
    <>
      <View style={styles.prompt}>
        <MemberAvatar uri={user?.avatarUrl} name={user?.fullName} role={user?.role} size={36} />
        {statusText ? (
          <>
            <View style={{ flex: 1 }}>
              <Text style={[typography.textSm, { color: palette.black }]} numberOfLines={1}>
                “{statusText}”
              </Text>
              <Text style={[typography.textXs, { color: palette.greyDark }]} numberOfLines={1}>
                {statusMeta(statusUpdatedAt, statusExpiresAt)}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Edit your status"
              style={styles.textButton}
            >
              <Text style={[typography.textSm, typography.fontSemiBold, { color: palette.primary }]}>Edit</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            onPress={() => setOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Share a status"
            style={styles.promptField}
          >
            <Text style={[typography.textSm, { color: palette.greyDark }]} numberOfLines={1}>
              What are you up to? Share a status
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <StatusEditorModal visible={open} onClose={() => setOpen(false)} />
    </>
  );
};

/** Profile: your status as members see it, with Set / Edit. */
export const ProfileStatus = () => {
  const [open, setOpen] = useState(false);
  const { statusText, statusUpdatedAt, statusExpiresAt } = useMyStatus();

  return (
    <View style={styles.profileBox}>
      <View style={{ flex: 1 }}>
        <Text style={[typography.textXs, typography.fontSemiBold, { color: palette.greyDark }]}>Status</Text>
        {statusText ? (
          <>
            <Text style={[typography.textSm, { color: palette.black, marginTop: 2 }]}>“{statusText}”</Text>
            <Text style={[typography.textXs, { color: palette.greyDark, marginTop: 2 }]}>
              {statusMeta(statusUpdatedAt, statusExpiresAt)}
            </Text>
          </>
        ) : (
          <Text style={[typography.textSm, { color: palette.greyDark, marginTop: 2 }]}>
            No status yet. Let members know what you're up to.
          </Text>
        )}
      </View>
      <TouchableOpacity
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={statusText ? "Edit your status" : "Set a status"}
        style={styles.textButton}
      >
        <Text style={[typography.textSm, typography.fontSemiBold, { color: palette.primary }]}>
          {statusText ? "Edit" : "Set status"}
        </Text>
      </TouchableOpacity>
      <StatusEditorModal visible={open} onClose={() => setOpen(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: palette.black + "80",
  },
  sheet: {
    backgroundColor: palette.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 32,
    gap: 8,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: palette.greyLight,
    marginBottom: 4,
  },
  sheetHeader: { flexDirection: "row", alignItems: "center" },
  iconButton: { width: 48, height: 48, justifyContent: "center", alignItems: "center", marginRight: -12 },
  input: {
    ...typography.textSm,
    borderWidth: 1,
    borderColor: palette.greyLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 48,
    color: palette.black,
  },
  groupLabel: {
    ...typography.textXs,
    ...typography.fontSemiBold,
    color: palette.greyDark,
    marginTop: 8,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: palette.greyLight,
    borderRadius: 999,
    paddingHorizontal: 12,
    minHeight: 36,
    justifyContent: "center",
  },
  chipSelected: { borderColor: palette.primary, backgroundColor: palette.onPrimary },
  segment: { flexDirection: "row", gap: 8 },
  segmentItem: {
    flex: 1,
    borderWidth: 1,
    borderColor: palette.greyLight,
    borderRadius: 10,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  actions: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  textButton: { minHeight: 44, minWidth: 44, paddingHorizontal: 8, justifyContent: "center", alignItems: "center" },
  primaryButton: {
    backgroundColor: palette.primary,
    borderRadius: 10,
    paddingHorizontal: 24,
    minHeight: 48,
    justifyContent: "center",
  },
  prompt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: palette.white,
    borderColor: palette.greyLight,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  promptField: {
    flex: 1,
    borderWidth: 1,
    borderColor: palette.greyLight,
    borderRadius: 999,
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: "center",
  },
  profileBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderWidth: 1,
    borderColor: palette.primary + "33",
    backgroundColor: palette.onPrimary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 12,
    marginHorizontal: 4,
  },
});
