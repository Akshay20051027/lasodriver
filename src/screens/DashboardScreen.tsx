import React from "react";
import { Pressable, View } from "react-native";
import { LocalizedText as Text } from "../components/LocalizedText";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActionButton, Badge, Heading, MetricCard, Muted, Panel, Screen } from "../components/Ui";
import { OfflineMap } from "../components/OfflineMap";
import { fontFamily, radius, spacing, ThemeTokens } from "../theme/tokens";
import { DriverState } from "../simulation/types";
import { getEarningsForPeriod } from "../simulation/DriverSimulationService";
import { useLocalization } from "../localization";

const activeRideStatuses = new Set(["requested", "accepted", "arrived", "in_progress", "payment_pending"]);

export function DashboardScreen({
  state,
  theme,
  busy,
  unreadCount,
  onToggleOnline,
  onRequestRide,
  onOpenRides,
  onOpenNotifications,
  onOpenRegistration,
}: {
  state: DriverState;
  theme: ThemeTokens;
  busy: boolean;
  unreadCount: number;
  onToggleOnline: (value: boolean) => void;
  onRequestRide: () => void;
  onOpenRides: () => void;
  onOpenNotifications: () => void;
  onOpenRegistration: () => void;
}) {
  const { t, formatCurrency, formatNumber } = useLocalization();
  const earnings = getEarningsForPeriod(state.rideHistory, "today", Date.now(), state.transactions);
  const weeklyEarnings = getEarningsForPeriod(state.rideHistory, "week", Date.now(), state.transactions);
  const hasActiveRide = Boolean(state.currentRide && activeRideStatuses.has(state.currentRide.status));
  const ridesGoal = Math.min(1, earnings.count / 12);
  const weeklyGoal = Math.min(1, weeklyEarnings.count / 60);

  return (
    <Screen theme={theme}>
      <Heading
        title={t(new Date().getHours() < 12 ? "dashboard.greeting.morning" : "dashboard.greeting.day", { name: state.profile.name.split(" ")[0] })}
        subtitle={t("dashboard.subtitle")}
        theme={theme}
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={unreadCount ? t("dashboard.notificationsUnread", { count: formatNumber(unreadCount) }) : t("dashboard.notifications")}
            onPress={onOpenNotifications}
            style={{ width: 44, height: 44, borderRadius: radius.pill, backgroundColor: theme.surface, alignItems: "center", justifyContent: "center" }}
          >
            <MaterialCommunityIcons name="bell-outline" size={22} color={theme.text} />
            {unreadCount > 0 ? (
              <View style={{ position: "absolute", right: 7, top: 7, width: 8, height: 8, backgroundColor: theme.error, borderRadius: 9 }} />
            ) : null}
          </Pressable>
        }
      />

      <Panel theme={theme} style={{ backgroundColor: state.isOnline ? theme.navy : theme.surface, borderColor: state.isOnline ? theme.navy : theme.border }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flex: 1, gap: 5 }}>
            <Text style={{ color: state.isOnline ? "#FFFFFF" : theme.text, fontFamily: fontFamily.bold, fontSize: 18 }}>
              {state.isOnline ? t("dashboard.online") : t("dashboard.offline")}
            </Text>
            <Text style={{ color: state.isOnline ? "#CBD5E1" : theme.muted, fontFamily: fontFamily.regular, fontSize: 12 }}>
              {state.isOnline ? t("dashboard.available") : t("dashboard.goOnline")}
            </Text>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel={t("dashboard.availability")}
            accessibilityState={{ checked: state.isOnline, disabled: busy || state.profile.registrationStatus !== "approved" }}
            disabled={busy || state.profile.registrationStatus !== "approved"}
            onPress={() => onToggleOnline(!state.isOnline)}
            style={({ pressed }) => ({
              width: 62,
              height: 36,
              borderRadius: 20,
              backgroundColor: state.isOnline ? theme.success : theme.border,
              justifyContent: "center",
              paddingHorizontal: 4,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: "#FFFFFF",
                alignSelf: state.isOnline ? "flex-end" : "flex-start",
              }}
            />
          </Pressable>
        </View>
        {state.profile.registrationStatus !== "approved" ? (
          <ActionButton label={t("dashboard.finishApproval")} icon="file-document-outline" theme={theme} onPress={onOpenRegistration} />
        ) : null}
      </Panel>

      <OfflineMap theme={theme} label={t("dashboard.mapLabel")} />

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <MetricCard label={t("dashboard.todayNet")} value={formatCurrency(earnings.net)} icon="cash-multiple" theme={theme} accent />
        <MetricCard label={t("dashboard.tripsToday")} value={formatNumber(earnings.count)} icon="car-multiple" theme={theme} />
        <MetricCard label={t("dashboard.rating")} value={formatNumber(state.profile.rating, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} icon="star" theme={theme} />
      </View>

      {hasActiveRide ? (
        <Panel theme={theme}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>{t("dashboard.rideInProgress")}</Text>
            <Badge label={t(`rides.status.${state.currentRide!.status}`)} theme={theme} tone="warning" />
          </View>
          <Muted theme={theme}>{state.currentRide!.passenger.name} · {state.currentRide!.destination.address}</Muted>
          <ActionButton label={t("dashboard.openRide")} icon="arrow-right" theme={theme} onPress={onOpenRides} />
        </Panel>
      ) : (
        <Panel theme={theme}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: `${theme.primary}48`, alignItems: "center", justifyContent: "center" }}>
              <MaterialCommunityIcons name="car-clock" size={22} color={theme.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>{t("dashboard.incomingRequests")}</Text>
              <Muted theme={theme}>{state.isOnline ? t("dashboard.newRequestsAvailable") : t("dashboard.goOnlineForRequests")}</Muted>
            </View>
          </View>
          <ActionButton
            label={state.isOnline ? t("dashboard.newRequest") : t("dashboard.goOnlineButton")}
            icon="bell-ring-outline"
            theme={theme}
            onPress={state.isOnline ? onRequestRide : () => onToggleOnline(true)}
            disabled={busy || state.profile.registrationStatus !== "approved"}
            loading={busy}
          />
        </Panel>
      )}

      <Panel theme={theme}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>{t("dashboard.dailyTarget")}</Text>
            <Muted theme={theme}>{t("dashboard.ridesTarget", { count: 12 })} · {t("dashboard.targetBonus", { amount: formatCurrency(250) })}</Muted>
          </View>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>
            {formatNumber(Math.min(earnings.count, 12))}/{formatNumber(12)}
          </Text>
        </View>
        <View style={{ height: 8, backgroundColor: theme.border, borderRadius: 8, overflow: "hidden" }}>
          <View style={{ width: `${ridesGoal * 100}%`, height: "100%", backgroundColor: theme.success }} />
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
          <View>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 14 }}>{t("dashboard.weeklyTarget")}</Text>
            <Muted theme={theme}>{t("dashboard.ridesTarget", { count: 60 })}</Muted>
          </View>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>{formatNumber(Math.min(weeklyEarnings.count, 60))}/{formatNumber(60)}</Text>
        </View>
        <View style={{ height: 8, backgroundColor: theme.border, borderRadius: 8, overflow: "hidden" }}>
          <View style={{ width: `${weeklyGoal * 100}%`, height: "100%", backgroundColor: theme.primary }} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <MaterialCommunityIcons name="gift-outline" size={17} color={theme.warning} />
          <Muted theme={theme}>{t("dashboard.bonusSaved")}</Muted>
        </View>
      </Panel>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <ActionButton label={t("dashboard.earnings")} icon="chart-line" variant="outline" theme={theme} onPress={() => onOpenRides()} />
        </View>
        <View style={{ flex: 1 }}>
          <ActionButton label={t("dashboard.registration")} icon="file-check-outline" variant="outline" theme={theme} onPress={onOpenRegistration} />
        </View>
      </View>
      <Text style={{ color: theme.muted, textAlign: "center", fontFamily: fontFamily.regular, fontSize: 11 }}>
        {t("dashboard.previewNotice")}
      </Text>
    </Screen>
  );
}
