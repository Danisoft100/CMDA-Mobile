import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import MCIcon from "@expo/vector-icons/MaterialCommunityIcons";
import capitalizeWords from "~/utils/capitalizeWords";
import { palette, typography } from "~/theme";
import { backgroundColor, textColor } from "~/constants/roleColor";
import MemberAvatar from "~/components/member/MemberAvatar";

const MemberCard = ({
  width = 256,
  fullName,
  id,
  memId,
  navigation,
  avatar,
  role,
  region,
  statusText,
  style = {},
}: any) => {
  return (
    <View style={[styles.card, { width }, style]}>
      <MemberAvatar uri={avatar} name={fullName} role={role} size={80} />

      <View style={[styles.textContainer, { gap: 8 }]}>
        <Text
          style={[typography.textBase, typography.fontSemiBold]}
          numberOfLines={1}
        >
          {fullName}
        </Text>
        {statusText ? (
          <Text
            style={[
              typography.textXs,
              { color: palette.greyDark, fontStyle: "italic", textAlign: "center" },
            ]}
            numberOfLines={2}
          >
            “{statusText}”
          </Text>
        ) : null}
        <Text
          style={[
            styles.role,
            { backgroundColor: backgroundColor[role], color: textColor[role] },
          ]}
        >
          {capitalizeWords(role)}
        </Text>
        <Text
          style={[typography.textSm, typography.fontNormal]}
          numberOfLines={1}
        >
          {region}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.actions}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`View ${fullName}’s profile`}
          onPress={() => navigation.navigate("home-members-single", { id })}
          style={styles.actionButton}
        >
          <MCIcon name="eye-outline" size={20} color={palette.primary} />
        </TouchableOpacity>

        <View style={styles.border} />

        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Message ${fullName}`}
          onPress={() =>
            navigation.navigate("home-messages-single", { id, fullName })
          }
          style={styles.actionButton}
        >
          <MCIcon
            name="message-text-outline"
            size={20}
            color={palette.primary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 10,
    paddingTop: 16,
    borderColor: palette.greyLight,
    borderWidth: 1,
    alignItems: "center",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: "hidden",
  },
  iconContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    borderRadius: 40,
    textAlign: "center",
    overflow: "hidden",
    padding: 10,
  },
  textContainer: {
    paddingHorizontal: 10,
    alignItems: "center",
    marginTop: 8,
  },
  role: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 4,
    textAlign: "center",
    ...typography.textXs,
    ...typography.fontSemiBold,
  },
  divider: {
    borderBottomWidth: 1,
    borderColor: palette.greyLight,
    width: "100%",
    marginTop: 10,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    minHeight: 48,
  },
  actionButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  border: {
    width: 1,
    backgroundColor: palette.greyLight,
  },
});

export default MemberCard;
