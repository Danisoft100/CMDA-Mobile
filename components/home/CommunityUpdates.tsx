import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MCIcon from "@expo/vector-icons/MaterialCommunityIcons";
import { palette, typography } from "~/theme";
import Loading from "~/components/Loading";
import MemberAvatar from "~/components/member/MemberAvatar";
import { useGetAllUsersQuery } from "~/store/api/membersApi";
import { fromNow } from "~/utils/dateFormatter";

/** Recent member statuses, newest first, with quick links to profile and chat. */
const CommunityUpdates = ({ navigation, currentUserId }: { navigation: any; currentUserId?: string }) => {
  const { data, isLoading, isError, refetch } = useGetAllUsersQuery(
    { page: 1, limit: 6, withStatus: true },
    { refetchOnMountOrArgChange: true },
  );
  const updates = (data?.items || []).filter((member: any) => member._id !== currentUserId).slice(0, 4);

  return (
    <View style={{ gap: 8 }}>
      <View style={styles.header}>
        <Text style={[typography.textLg, typography.fontSemiBold]} accessibilityRole="header">
          From the community
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate("home-members")}
          accessibilityRole="button"
          accessibilityLabel="Find members"
          style={styles.headerLink}
        >
          <Text style={[typography.textSm, typography.fontSemiBold, { color: palette.primary }]}>
            Find members
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        {isLoading ? (
          <View style={{ padding: 16 }}>
            <Loading />
          </View>
        ) : isError ? (
          <View style={styles.empty}>
            <Text style={[typography.textSm, { color: palette.greyDark, flex: 1 }]}>
              Couldn't load member updates.
            </Text>
            <TouchableOpacity onPress={refetch} accessibilityRole="button" style={styles.headerLink}>
              <Text style={[typography.textSm, typography.fontSemiBold, { color: palette.primary }]}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : updates.length ? (
          updates.map((member: any, index: number) => (
            <View key={member._id} style={[styles.row, index > 0 && styles.divider]}>
              <MemberAvatar uri={member.avatarUrl} name={member.fullName} role={member.role} size={40} />
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap" }}>
                  <TouchableOpacity
                    onPress={() => navigation.navigate("home-members-single", { id: member._id })}
                    accessibilityRole="link"
                    accessibilityLabel={`Open ${member.fullName}'s profile`}
                    hitSlop={8}
                  >
                    <Text style={[typography.textSm, typography.fontSemiBold, { color: palette.black }]}>
                      {member.fullName}
                    </Text>
                  </TouchableOpacity>
                  {member.statusUpdatedAt ? (
                    <Text style={[typography.textXs, { color: palette.greyDark }]}>
                      {" · "}
                      {fromNow(new Date(member.statusUpdatedAt))}
                    </Text>
                  ) : null}
                </View>
                <Text style={[typography.textSm, { color: palette.black }]}>{member.statusText}</Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("home-messages-single", { id: member._id, fullName: member.fullName })
                }
                accessibilityRole="button"
                accessibilityLabel={`Message ${member.fullName}`}
                style={styles.iconButton}
              >
                <MCIcon name="message-text-outline" size={22} color={palette.primary} />
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={[typography.textSm, { color: palette.greyDark }]}>
              No member updates yet. Share your status above to start the conversation.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  headerLink: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: palette.white,
    borderColor: palette.greyLight,
    borderWidth: 1,
    borderRadius: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 12,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: palette.greyLight,
  },
  iconButton: {
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -6,
  },
  empty: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 16,
  },
});

export default CommunityUpdates;
