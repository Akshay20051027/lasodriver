import React, { useEffect, useRef } from "react";
import { Animated, Modal, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActionButton, Badge, Muted, Panel } from "./Ui";
import { fontFamily, spacing, ThemeTokens } from "../theme/tokens";
import { DriverRide } from "../simulation/types";

export function IncomingRideModal({
  ride,
  theme,
  remainingSeconds,
  busy,
  onAccept,
  onReject,
}: {
  ride: DriverRide | null;
  theme: ThemeTokens;
  remainingSeconds: number;
  busy: boolean;
  onAccept: () => void;
  onReject: () => void;
}) {
  const slide = useRef(new Animated.Value(36)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const visible = ride?.status === "requested";

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slide, { toValue: 0, useNativeDriver: true, damping: 16 }),
        Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      ]).start();
    } else {
      slide.setValue(36);
      opacity.setValue(0);
    }
  }, [visible, slide, opacity]);

  return (
    <Modal visible={Boolean(visible)} transparent animationType="fade" onRequestClose={onReject}>
      <View
        accessibilityViewIsModal
        style={{ flex: 1, backgroundColor: "rgba(16,24,39,0.72)", justifyContent: "flex-end", padding: spacing.md }}
      >
        {ride ? (
          <Animated.View style={{ transform: [{ translateY: slide }], opacity }}>
            <Panel theme={theme} style={{ padding: 20, gap: 13 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Badge label="NEW RIDE REQUEST" theme={theme} tone="information" />
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                  <MaterialCommunityIcons name="timer-sand" size={17} color={theme.error} />
                  <Text accessibilityLiveRegion="polite" style={{ color: theme.error, fontFamily: fontFamily.bold, fontSize: 15 }}>
                    00:{String(remainingSeconds).padStart(2, "0")}
                  </Text>
                </View>
              </View>
              <View style={{ alignItems: "center", gap: 4, paddingVertical: 5 }}>
                <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 27 }}>
                  ₹{ride.fare}
                </Text>
                <Muted theme={theme}>Estimated fare · {ride.distanceKm.toFixed(1)} km · {ride.etaMinutes} min</Muted>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center" }}>
                  <MaterialCommunityIcons name="account" size={26} color={theme.navy} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>{ride.passenger.name}</Text>
                  <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 12 }}>★ {ride.passenger.rating.toFixed(1)} · {ride.vehicleCategory}</Text>
                </View>
                <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 11 }}>DEMO</Text>
              </View>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 10 }}>PICKUP</Text>
                  <Text numberOfLines={2} style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 12 }}>{ride.pickup.address}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 10 }}>DROP</Text>
                  <Text numberOfLines={2} style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 12 }}>{ride.destination.address}</Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
                <View style={{ flex: 1 }}>
                  <ActionButton label="Reject" icon="close" variant="outline" theme={theme} onPress={onReject} disabled={busy} />
                </View>
                <View style={{ flex: 1 }}>
                  <ActionButton label="Accept ride" icon="check" theme={theme} onPress={onAccept} loading={busy} />
                </View>
              </View>
              <Text style={{ textAlign: "center", color: theme.muted, fontFamily: fontFamily.regular, fontSize: 10 }}>
                Passenger details and fare are simulated.
              </Text>
            </Panel>
          </Animated.View>
        ) : null}
      </View>
    </Modal>
  );
}
