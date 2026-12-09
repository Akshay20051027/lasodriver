import React, { useEffect, useRef } from "react";
import { Animated, Modal, View } from "react-native";
import { LocalizedText as Text } from "./LocalizedText";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActionButton, Badge, Muted, Panel } from "./Ui";
import { fontFamily, spacing, ThemeTokens } from "../theme/tokens";
import { DriverRide } from "../simulation/types";
import { useLocalization } from "../localization";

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
  const { t, formatCurrency, formatNumber, vehicleCategory } = useLocalization();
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
                <Badge label={t("dashboard.newRequest")} theme={theme} tone="information" />
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                  <MaterialCommunityIcons name="timer-sand" size={17} color={theme.error} />
                  <Text accessibilityLiveRegion="polite" style={{ color: theme.error, fontFamily: fontFamily.bold, fontSize: 15 }}>
                    00:{String(remainingSeconds).padStart(2, "0")}
                  </Text>
                </View>
              </View>
              <View style={{ alignItems: "center", gap: 4, paddingVertical: 5 }}>
                <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 27 }}>
                  {formatCurrency(ride.fare)}
                </Text>
                <Muted theme={theme}>{t("rides.estimatedFare", { distance: formatNumber(ride.distanceKm, { maximumFractionDigits: 1 }), minutes: formatNumber(ride.etaMinutes) })}</Muted>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center" }}>
                  <MaterialCommunityIcons name="account" size={26} color={theme.navy} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>{ride.passenger.name}</Text>
                  <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 12 }}>★ {formatNumber(ride.passenger.rating, { maximumFractionDigits: 1 })} · {vehicleCategory(ride.vehicleCategory)}</Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 10 }}>{t("rides.pickup")}</Text>
                  <Text numberOfLines={2} style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 12 }}>{ride.pickup.address}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 10 }}>{t("rides.destination")}</Text>
                  <Text numberOfLines={2} style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 12 }}>{ride.destination.address}</Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
                <View style={{ flex: 1 }}>
                  <ActionButton label={t("rides.reject")} icon="close" variant="outline" theme={theme} onPress={onReject} disabled={busy} />
                </View>
                <View style={{ flex: 1 }}>
                  <ActionButton label={t("rides.accept")} icon="check" theme={theme} onPress={onAccept} loading={busy} />
                </View>
              </View>
              <Text style={{ textAlign: "center", color: theme.muted, fontFamily: fontFamily.regular, fontSize: 10 }}>
                {t("rides.disclosure")}
              </Text>
            </Panel>
          </Animated.View>
        ) : null}
      </View>
    </Modal>
  );
}
