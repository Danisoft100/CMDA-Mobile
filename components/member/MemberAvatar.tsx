import React, { useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import MCIcon from "@expo/vector-icons/MaterialCommunityIcons";
import { palette, typography } from "~/theme";
import { backgroundColor, textColor } from "~/constants/roleColor";

interface MemberAvatarProps {
  uri?: string | null;
  name?: string;
  role?: string;
  size?: number;
}

/**
 * Member picture that opens full-size when tapped.
 * Members without a photo get the role-coloured person icon, which is not tappable.
 */
const MemberAvatar = ({ uri, name, role, size = 44 }: MemberAvatarProps) => {
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const { width, height } = useWindowDimensions();
  const label = name || "CMDA member";
  const circle = { width: size, height: size, borderRadius: size / 2 };
  // Small avatars still get a 48dp touch target.
  const slop = Math.max(0, Math.ceil((48 - size) / 2));

  if (!uri || broken) {
    return (
      <View
        style={[
          styles.fallback,
          circle,
          { backgroundColor: backgroundColor[role || ""] || palette.onPrimary },
        ]}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <MCIcon
          name="account"
          size={Math.round(size * 0.6)}
          color={textColor[role || ""] || palette.primary}
        />
      </View>
    );
  }

  const viewerSize = Math.min(width - 48, height * 0.6, 520);

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setOpen(true)}
        accessibilityRole="imagebutton"
        accessibilityLabel={`View ${label}'s photo`}
        hitSlop={slop}
      >
        <Image
          source={{ uri }}
          style={[circle, { backgroundColor: palette.onPrimary }]}
          resizeMode="cover"
          onError={() => setBroken(true)}
        />
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Close photo"
          />
          <View accessibilityViewIsModal style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text
                style={[typography.textBase, typography.fontSemiBold, { flex: 1 }]}
                numberOfLines={1}
              >
                {label}
              </Text>
              <TouchableOpacity
                onPress={() => setOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close photo"
                style={styles.closeButton}
              >
                <MCIcon name="close" size={24} color={palette.greyDark} />
              </TouchableOpacity>
            </View>
            <Image
              source={{ uri }}
              style={{ width: viewerSize, height: viewerSize, borderRadius: 12 }}
              resizeMode="contain"
              accessibilityLabel={`Photo of ${label}`}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  fallback: {
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  overlay: {
    flex: 1,
    backgroundColor: palette.black + "B3",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  sheet: {
    backgroundColor: palette.white,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    gap: 8,
    marginBottom: 8,
    paddingLeft: 4,
  },
  closeButton: {
    minWidth: 48,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default MemberAvatar;
