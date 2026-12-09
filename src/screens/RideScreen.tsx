import React, { useState } from "react";
import { View } from "react-native";
import { LocalizedText as Text } from "../components/LocalizedText";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActionButton, Badge, Field, Heading, Muted, Panel, Screen } from "../components/Ui";
import { OfflineMap } from "../components/OfflineMap";
import { fontFamily, ThemeTokens } from "../theme/tokens";
import { DriverRide, DriverState } from "../simulation/types";
import { getRideProgress } from "../simulation/DriverSimulationService";
import { useLocalization } from "../localization";

export type RideAction =
  | "accept"
  | "reject"
  | "arrive"
  | "start"
  | "complete"
  | "payment"
  | "rate"
  | "cancel"
  | "no-show"
  | "message";

const activeStatus = (ride: DriverRide | null) =>
  Boolean(ride && ["requested", "accepted", "arrived", "in_progress", "payment_pending"].includes(ride.status));

export function RideScreen({
  state,
  theme,
  busy,
  now,
  onAction,
  onRequest,
  onSchedule,
  onDispatch,
}: {
  state: DriverState;
  theme: ThemeTokens;
  busy: boolean;
  now: number;
  onAction: (action: RideAction, value?: string | number) => void;
  onRequest: () => void;
  onSchedule: () => void;
  onDispatch: (id: string) => void;
}) {
  const { t, formatCurrency, formatNumber, formatDateTime, vehicleCategory } = useLocalization();
  const [otp, setOtp] = useState("");
  const ride = state.currentRide;
  const isActive = activeStatus(ride);
  const progress = ride ? getRideProgress(ride, now) : 0;
  const elapsed = ride?.startedAt ? Math.max(0, Math.floor((now - ride.startedAt) / 1000)) : 0;
  const remaining = ride ? Math.max(0, ride.durationSeconds - elapsed) : 0;
  const statusTone = ride?.status === "completed" ? "success" : ride && ["cancelled", "rejected", "expired", "no_show"].includes(ride.status) ? "error" : "warning";

  return (
    <Screen theme={theme}>
      <Heading title={t("rides.title")} subtitle={t("rides.subtitle")} theme={theme} />

      {ride && isActive ? (
        <Panel theme={theme}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>{t("rides.current")}</Text>
            <Badge label={t(`rides.status.${ride.status}`)} theme={theme} tone={statusTone} />
          </View>
          <OfflineMap theme={theme} progress={progress} label={t("rides.mapLabel")} />
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 14 }}>{ride.passenger.name}</Text>
            <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 12 }}>★ {formatNumber(ride.passenger.rating, { maximumFractionDigits: 1 })} · {vehicleCategory(ride.vehicleCategory)} · {ride.passenger.maskedPhone}</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Muted theme={theme}>{t("rides.pickup")}</Muted>
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{ride.pickup.address}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Muted theme={theme}>{t("rides.destination")}</Muted>
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{ride.destination.address}</Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 }}>
            <Muted theme={theme}>{t("rides.estimatedFare", { distance: formatNumber(ride.distanceKm, { maximumFractionDigits: 1 }), minutes: formatNumber(ride.etaMinutes) })}</Muted>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold }}>{t("rides.fare", { amount: formatCurrency(ride.fare) })}</Text>
          </View>

          {ride.status === "accepted" ? (
            <>
              <Muted theme={theme}>{t("rides.navigateNotice")}</Muted>
              <ActionButton label={t("rides.markArrived")} icon="map-marker-check-outline" theme={theme} onPress={() => onAction("arrive")} loading={busy} />
              <ActionButton label={t("rides.cancel")} icon="close-circle-outline" variant="outline" theme={theme} onPress={() => onAction("cancel", t("rides.reason.traffic"))} disabled={busy} />
            </>
          ) : null}
          {ride.status === "arrived" ? (
            <>
              <Panel theme={theme} style={{ backgroundColor: theme.background }}>
                <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 14 }}>{t("rides.passengerContact")}</Text>
                <Muted theme={theme}>{ride.passenger.maskedPhone} · {t("rides.contactNotice")}</Muted>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {[t("rides.atPickup"), t("rides.comeOutside")].map((item) => (
                    <ActionButton key={item} label={item} compact variant="outline" theme={theme} onPress={() => onAction("message", item)} disabled={busy} />
                  ))}
                </View>
              </Panel>
              <Field label={t("rides.passengerOtp")} theme={theme} value={otp} onChangeText={(value) => setOtp(value.replace(/\D/g, "").slice(0, 4))} placeholder={t("rides.otpPlaceholder")} keyboardType="number-pad" maxLength={4} rightLabel={t("rides.previewCode", { code: "4826" })} />
              <ActionButton label={t("rides.verifyStart")} icon="shield-check-outline" theme={theme} onPress={() => onAction("start", otp)} loading={busy} />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <ActionButton label={t("rides.noShow")} compact icon="account-off-outline" variant="outline" theme={theme} onPress={() => onAction("no-show")} disabled={busy} />
                </View>
                <View style={{ flex: 1 }}>
                  <ActionButton label={t("rides.cancel")} compact icon="close" variant="outline" theme={theme} onPress={() => onAction("cancel", t("rides.reason.passengerUnavailable"))} disabled={busy} />
                </View>
              </View>
            </>
          ) : null}
          {ride.status === "in_progress" ? (
            <>
              <View style={{ backgroundColor: theme.background, borderRadius: 12, padding: 14, gap: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>{t("rides.tripNavigation")}</Text>
                  <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>{t("rides.seconds", { count: formatNumber(remaining) })}</Text>
                </View>
                <View style={{ height: 8, backgroundColor: theme.border, borderRadius: 10, overflow: "hidden" }}>
                  <View style={{ height: "100%", width: `${progress * 100}%`, backgroundColor: theme.success }} />
                </View>
                <Muted theme={theme}>{t("rides.progressNotice", { progress: formatNumber(Math.round(progress * ride.distanceKm), { maximumFractionDigits: 1 }), distance: formatNumber(ride.distanceKm, { maximumFractionDigits: 1 }) })}</Muted>
              </View>
              <ActionButton label={remaining ? t("rides.completeIn", { seconds: formatNumber(remaining) }) : t("rides.completeTrip")} icon="flag-checkered" theme={theme} onPress={() => onAction("complete")} disabled={busy || remaining > 0} loading={busy} />
            </>
          ) : null}
          {ride.status === "payment_pending" ? (
            <>
              <View style={{ alignItems: "center", gap: 5, paddingVertical: 8 }}>
                <MaterialCommunityIcons name="cash-check" size={35} color={theme.success} />
                <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 19 }}>{t("rides.tripComplete", { amount: formatCurrency(ride.fare) })}</Text>
                <Muted theme={theme}>{ride.paymentMethod === "cash" ? t("rides.cashPreview") : t("rides.onlinePreview")}</Muted>
              </View>
              <ActionButton label={t("rides.confirmPayment")} icon="check-circle-outline" theme={theme} onPress={() => onAction("payment")} loading={busy} />
            </>
          ) : null}
        </Panel>
      ) : ride ? (
        <Panel theme={theme}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>{t("rides.lastRide")}</Text>
            <Badge label={t(`rides.status.${ride.status}`)} theme={theme} tone={statusTone} />
          </View>
          <Muted theme={theme}>{ride.passenger.name} · {ride.pickup.address} to {ride.destination.address}</Muted>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 18 }}>{formatCurrency(ride.fare)} · {formatNumber(ride.distanceKm, { maximumFractionDigits: 1 })} km</Text>
          {ride.status === "completed" ? (
            <>
              <Muted theme={theme}>{t("rides.tripSummary", { net: formatCurrency(ride.driverEarning), commission: formatCurrency(ride.commission), rating: ride.passengerRating ?? t("rides.notRated") })}</Muted>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <ActionButton key={value} label={`${formatNumber(value)} ★`} compact variant={ride.passengerRating === value ? "primary" : "outline"} theme={theme} onPress={() => onAction("rate", value)} disabled={busy} />
                ))}
              </View>
            </>
          ) : (
            <Muted theme={theme}>{ride.cancellationReason ?? t("rides.closedNotice")}</Muted>
          )}
        </Panel>
      ) : (
        <Panel theme={theme}>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>{t("rides.noCurrent")}</Text>
          <Muted theme={theme}>{t("rides.noRideNotice")}</Muted>
          <ActionButton label={t("rides.newRequest")} icon="bell-ring-outline" theme={theme} onPress={onRequest} disabled={!state.isOnline || busy} loading={busy} />
        </Panel>
      )}

      <Panel theme={theme}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>{t("rides.scheduled")}</Text>
          <ActionButton label={t("rides.add")} icon="calendar-plus" compact variant="outline" theme={theme} onPress={onSchedule} loading={busy} />
        </View>
        {state.scheduledRides.length ? state.scheduledRides.map((scheduled) => (
          <View key={scheduled.id} style={{ borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 10, gap: 6 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold }}>{scheduled.label === "Tomorrow · 9:00 AM" ? t("rides.scheduledFor") : scheduled.label}</Text>
              <Badge label={t(`common.status.${scheduled.status}`)} theme={theme} tone={scheduled.status === "dispatched" ? "success" : "neutral"} />
            </View>
            <Muted theme={theme}>{scheduled.pickup} → {scheduled.destination} · {formatCurrency(scheduled.estimatedFare)}</Muted>
            {scheduled.status === "scheduled" ? <ActionButton label={t("rides.dispatch")} compact variant="dark" theme={theme} onPress={() => onDispatch(scheduled.id)} loading={busy} /> : null}
          </View>
        )) : <Muted theme={theme}>{t("rides.noScheduled")}</Muted>}
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>{t("rides.history")}</Text>
        {state.rideHistory.slice(0, 8).map((item) => (
          <View key={item.id} style={{ flexDirection: "row", alignItems: "center", gap: 10, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 10 }}>
            <MaterialCommunityIcons name={item.status === "completed" ? "check-circle-outline" : "close-circle-outline"} size={21} color={item.status === "completed" ? theme.success : theme.muted} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{item.passenger.name} · {t(`rides.status.${item.status}`)}</Text>
              <Muted theme={theme}>{formatDateTime(item.requestedAt)} · {formatNumber(item.distanceKm, { maximumFractionDigits: 1 })} km</Muted>
            </View>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold }}>{formatCurrency(item.fare)}</Text>
          </View>
        ))}
      </Panel>
      <Text style={{ color: theme.muted, textAlign: "center", fontFamily: fontFamily.regular, fontSize: 11 }}>
        {t("rides.disclosure")}
      </Text>
    </Screen>
  );
}
