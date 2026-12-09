import React from "react";
import { Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActionButton, Badge, Heading, MetricCard, Muted, Panel, Screen } from "../components/Ui";
import { OfflineMap } from "../components/OfflineMap";
import { fontFamily, radius, spacing, ThemeTokens } from "../theme/tokens";
import { DriverState } from "../simulation/types";
import { getEarningsForPeriod } from "../simulation/DriverSimulationService";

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
  const earnings = getEarningsForPeriod(state.rideHistory, "today", Date.now(), state.transactions);
  const weeklyEarnings = getEarningsForPeriod(state.rideHistory, "week", Date.now(), state.transactions);
  const hasActiveRide = Boolean(state.currentRide && activeRideStatuses.has(state.currentRide.status));
  const ridesGoal = Math.min(1, earnings.count / 12);
  const weeklyGoal = Math.min(1, weeklyEarnings.count / 60);

  return (
    <Screen theme={theme}>
      <Heading
        title={`Good ${new Date().getHours() < 12 ? "morning" : "day"}, ${state.profile.name.split(" ")[0]}`}
        subtitle="Driver operations"
        theme={theme}
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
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
              {state.isOnline ? "You’re online" : "You’re offline"}
            </Text>
            <Text style={{ color: state.isOnline ? "#CBD5E1" : theme.muted, fontFamily: fontFamily.regular, fontSize: 12 }}>
              {state.isOnline ? "Available for ride requests" : "Go online when you’re ready"}
            </Text>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Driver availability"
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
          <ActionButton label="Finish driver approval" icon="file-document-outline" theme={theme} onPress={onOpenRegistration} />
        ) : null}
      </Panel>

      <OfflineMap theme={theme} label="C-SCHEME · JAIPUR DEMO" />

      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <MetricCard label="Today’s net" value={`₹${earnings.net}`} icon="cash-multiple" theme={theme} accent />
        <MetricCard label="Trips today" value={`${earnings.count}`} icon="car-multiple" theme={theme} />
        <MetricCard label="Driver rating" value={state.profile.rating.toFixed(2)} icon="star" theme={theme} />
      </View>

      {hasActiveRide ? (
        <Panel theme={theme}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>Ride in progress</Text>
            <Badge label={state.currentRide!.status.replace("_", " ")} theme={theme} tone="warning" />
          </View>
          <Muted theme={theme}>{state.currentRide!.passenger.name} · {state.currentRide!.destination.address}</Muted>
          <ActionButton label="Open ride controls" icon="arrow-right" theme={theme} onPress={onOpenRides} />
        </Panel>
      ) : (
        <Panel theme={theme}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: `${theme.primary}48`, alignItems: "center", justifyContent: "center" }}>
              <MaterialCommunityIcons name="car-clock" size={22} color={theme.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>Incoming requests</Text>
              <Muted theme={theme}>{state.isOnline ? "New ride requests are available." : "Go online to receive ride requests."}</Muted>
            </View>
          </View>
          <ActionButton
            label={state.isOnline ? "New ride request" : "Go online to receive requests"}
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
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>Daily target</Text>
            <Muted theme={theme}>12 completed rides · ₹250 demo bonus</Muted>
          </View>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>
            {Math.min(earnings.count, 12)}/12
          </Text>
        </View>
        <View style={{ height: 8, backgroundColor: theme.border, borderRadius: 8, overflow: "hidden" }}>
          <View style={{ width: `${ridesGoal * 100}%`, height: "100%", backgroundColor: theme.success }} />
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
          <View>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 14 }}>Weekly target</Text>
            <Muted theme={theme}>60 completed rides · demo goal</Muted>
          </View>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>{Math.min(weeklyEarnings.count, 60)}/60</Text>
        </View>
        <View style={{ height: 8, backgroundColor: theme.border, borderRadius: 8, overflow: "hidden" }}>
          <View style={{ width: `${weeklyGoal * 100}%`, height: "100%", backgroundColor: theme.primary }} />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <MaterialCommunityIcons name="gift-outline" size={17} color={theme.warning} />
          <Muted theme={theme}>Bonus is recorded locally when the daily target is reached.</Muted>
        </View>
      </Panel>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <ActionButton label="Earnings" icon="chart-line" variant="outline" theme={theme} onPress={() => onOpenRides()} />
        </View>
        <View style={{ flex: 1 }}>
          <ActionButton label="Registration" icon="file-check-outline" variant="outline" theme={theme} onPress={onOpenRegistration} />
        </View>
      </View>
      <Text style={{ color: theme.muted, textAlign: "center", fontFamily: fontFamily.regular, fontSize: 11 }}>
        Demo map and location · No live GPS or external services
      </Text>
    </Screen>
  );
}
