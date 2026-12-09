import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { LocalizedText as Text } from "./LocalizedText";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { fontFamily, radius, ThemeTokens } from "../theme/tokens";
import { useLocalization } from "../localization";

export function OfflineMap({
  theme,
  progress = 0,
  label = "Jaipur",
}: {
  theme: ThemeTokens;
  progress?: number;
  label?: string;
}) {
  const { t, formatNumber } = useLocalization();
  const [zoom, setZoom] = useState(1);
  const driverLeft = `${Math.min(83, 18 + Math.max(progress, 0) * 62)}%` as `${number}%`;
  const driverTop = `${Math.min(70, 28 + Math.max(progress, 0) * 18)}%` as `${number}%`;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={t("map.accessibility", { label })}
      style={[styles.map, { backgroundColor: theme.mapBase }]}
    >
      <View style={[styles.park, { backgroundColor: `${theme.success}25`, top: 24, left: 18 }]} />
      <View
        style={[
          styles.street,
          { backgroundColor: theme.mapStreet, top: "23%", left: "-12%", transform: [{ rotate: "-13deg" }] },
        ]}
      />
      <View
        style={[
          styles.street,
          { backgroundColor: theme.mapStreet, top: "58%", left: "-10%", transform: [{ rotate: "17deg" }] },
        ]}
      />
      <View
        style={[
          styles.streetVertical,
          { backgroundColor: theme.mapStreet, left: "34%", top: "-15%", transform: [{ rotate: "12deg" }] },
        ]}
      />
      <View
        style={[
          styles.streetVertical,
          { backgroundColor: theme.mapStreet, left: "72%", top: "-15%", transform: [{ rotate: "-16deg" }] },
        ]}
      />
      <View style={[styles.route, { backgroundColor: theme.semantic.information.foreground }]} />
      <View style={[styles.pickupMarker, { backgroundColor: theme.success }]}>
        <View style={styles.markerInner} />
      </View>
      <View
        style={[
          styles.destinationMarker,
          {
            backgroundColor: theme.text,
            borderColor: theme.surface,
          },
        ]}
      />
      <View style={[styles.driverMarker, { left: driverLeft, top: driverTop, borderColor: theme.surface }]}>
        <MaterialCommunityIcons name="car-side" size={17} color={theme.navy} />
      </View>
      <View style={[styles.mapLabel, { backgroundColor: theme.surface }]}>
        <MaterialCommunityIcons name="map-marker-radius-outline" size={14} color={theme.text} />
        <Text style={[styles.mapLabelText, { color: theme.text }]}>{label}</Text>
      </View>
      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("map.zoomIn")}
          onPress={() => setZoom((value) => Math.min(3, value + 1))}
          style={[styles.control, { backgroundColor: theme.surface }]}
        >
          <MaterialCommunityIcons name="plus" size={19} color={theme.text} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("map.zoomOut")}
          onPress={() => setZoom((value) => Math.max(1, value - 1))}
          style={[styles.control, { backgroundColor: theme.surface }]}
        >
          <MaterialCommunityIcons name="minus" size={19} color={theme.text} />
        </Pressable>
      </View>
      <View style={[styles.zoomPill, { backgroundColor: theme.surface }]}>
        <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 10 }}>
          {t("map.zoom", { value: formatNumber(zoom) })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    height: 220,
    overflow: "hidden",
    borderRadius: radius.md,
    position: "relative",
  },
  park: {
    position: "absolute",
    width: 100,
    height: 62,
    borderRadius: radius.md,
  },
  street: {
    position: "absolute",
    width: "125%",
    height: 15,
    borderRadius: radius.pill,
  },
  streetVertical: {
    position: "absolute",
    height: "145%",
    width: 13,
    borderRadius: radius.pill,
  },
  route: {
    position: "absolute",
    width: 4,
    height: "48%",
    left: "47%",
    top: "25%",
    borderRadius: 4,
    transform: [{ rotate: "35deg" }],
  },
  pickupMarker: {
    position: "absolute",
    left: "38%",
    top: "66%",
    width: 19,
    height: 19,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  markerInner: {
    height: 5,
    width: 5,
    borderRadius: radius.pill,
    backgroundColor: "#FFFFFF",
  },
  destinationMarker: {
    position: "absolute",
    left: "59%",
    top: "21%",
    width: 14,
    height: 14,
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  driverMarker: {
    position: "absolute",
    width: 33,
    height: 33,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },
  mapLabel: {
    position: "absolute",
    top: 12,
    left: 12,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  mapLabelText: {
    fontFamily: fontFamily.bold,
    fontSize: 9,
    letterSpacing: 0.6,
  },
  controls: {
    position: "absolute",
    right: 12,
    top: 12,
    gap: 6,
  },
  control: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  zoomPill: {
    position: "absolute",
    right: 12,
    bottom: 12,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
});
