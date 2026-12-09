import React, { useState } from "react";
import { Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActionButton, Badge, Field, Heading, Muted, Panel, Screen } from "../components/Ui";
import { OfflineMap } from "../components/OfflineMap";
import { fontFamily, ThemeTokens } from "../theme/tokens";
import { DriverRide, DriverState } from "../simulation/types";
import { getRideProgress } from "../simulation/DriverSimulationService";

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
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const ride = state.currentRide;
  const isActive = activeStatus(ride);
  const progress = ride ? getRideProgress(ride, now) : 0;
  const elapsed = ride?.startedAt ? Math.max(0, Math.floor((now - ride.startedAt) / 1000)) : 0;
  const remaining = ride ? Math.max(0, ride.durationSeconds - elapsed) : 0;
  const statusTone = ride?.status === "completed" ? "success" : ride && ["cancelled", "rejected", "expired", "no_show"].includes(ride.status) ? "error" : "warning";

  return (
    <Screen theme={theme}>
      <Heading title="Rides" subtitle="Requests and trip controls" theme={theme} />

      {ride && isActive ? (
        <Panel theme={theme}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>Current ride</Text>
            <Badge label={ride.status.replace("_", " ")} theme={theme} tone={statusTone} />
          </View>
          <OfflineMap theme={theme} progress={progress} label={`RIDE · ${ride.id}`} />
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 14 }}>{ride.passenger.name}</Text>
            <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 12 }}>★ {ride.passenger.rating.toFixed(1)} · {ride.passenger.maskedPhone}</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Muted theme={theme}>PICKUP</Muted>
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{ride.pickup.address}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Muted theme={theme}>DESTINATION</Muted>
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{ride.destination.address}</Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 }}>
            <Muted theme={theme}>{ride.distanceKm.toFixed(1)} km · {ride.etaMinutes} min est.</Muted>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold }}>₹{ride.fare} fare</Text>
          </View>

          {ride.status === "accepted" ? (
            <>
              <Muted theme={theme}>Navigate to pickup. Arrival is a simulated state transition.</Muted>
              <ActionButton label="Mark arrived at pickup" icon="map-marker-check-outline" theme={theme} onPress={() => onAction("arrive")} loading={busy} />
              <ActionButton label="Cancel ride" icon="close-circle-outline" variant="outline" theme={theme} onPress={() => onAction("cancel", "Traffic delay")} disabled={busy} />
            </>
          ) : null}
          {ride.status === "arrived" ? (
            <>
              <Panel theme={theme} style={{ backgroundColor: theme.background }}>
                <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 14 }}>Passenger contact</Text>
                <Muted theme={theme}>{ride.passenger.maskedPhone} · No call or message is sent.</Muted>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {["I’m at the pickup point", "Please come outside"].map((item) => (
                    <ActionButton key={item} label={item} compact variant="outline" theme={theme} onPress={() => onAction("message", item)} disabled={busy} />
                  ))}
                </View>
              </Panel>
              <Field label="Passenger trip OTP" theme={theme} value={otp} onChangeText={(value) => setOtp(value.replace(/\D/g, "").slice(0, 4))} placeholder="4-digit OTP" keyboardType="number-pad" maxLength={4} rightLabel="Presentation OTP: 4826" />
              <ActionButton label="Verify OTP and start trip" icon="shield-check-outline" theme={theme} onPress={() => onAction("start", otp)} loading={busy} />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <ActionButton label="Passenger no-show" compact icon="account-off-outline" variant="outline" theme={theme} onPress={() => onAction("no-show")} disabled={busy} />
                </View>
                <View style={{ flex: 1 }}>
                  <ActionButton label="Cancel ride" compact icon="close" variant="outline" theme={theme} onPress={() => onAction("cancel", "Passenger unavailable")} disabled={busy} />
                </View>
              </View>
            </>
          ) : null}
          {ride.status === "in_progress" ? (
            <>
              <View style={{ backgroundColor: theme.background, borderRadius: 12, padding: 14, gap: 8 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>Trip navigation</Text>
                  <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 15 }}>{remaining}s</Text>
                </View>
                <View style={{ height: 8, backgroundColor: theme.border, borderRadius: 10, overflow: "hidden" }}>
                  <View style={{ height: "100%", width: `${progress * 100}%`, backgroundColor: theme.success }} />
                </View>
                <Muted theme={theme}>Simulated GPS movement · {Math.round(progress * ride.distanceKm).toFixed(1)} / {ride.distanceKm.toFixed(1)} km · no live location is read.</Muted>
              </View>
              <ActionButton label={remaining ? `Complete trip in ${remaining}s` : "Complete trip"} icon="flag-checkered" theme={theme} onPress={() => onAction("complete")} disabled={busy || remaining > 0} loading={busy} />
            </>
          ) : null}
          {ride.status === "payment_pending" ? (
            <>
              <View style={{ alignItems: "center", gap: 5, paddingVertical: 8 }}>
                <MaterialCommunityIcons name="cash-check" size={35} color={theme.success} />
                <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 19 }}>Trip complete · ₹{ride.fare}</Text>
                <Muted theme={theme}>{ride.paymentMethod === "cash" ? "Cash fare · demo confirmation" : "Online payment · demo confirmation"}</Muted>
              </View>
              <ActionButton label="Confirm simulated payment" icon="check-circle-outline" theme={theme} onPress={() => onAction("payment")} loading={busy} />
            </>
          ) : null}
        </Panel>
      ) : ride ? (
        <Panel theme={theme}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>Last ride</Text>
            <Badge label={ride.status.replace("_", " ")} theme={theme} tone={statusTone} />
          </View>
          <Muted theme={theme}>{ride.passenger.name} · {ride.pickup.address} to {ride.destination.address}</Muted>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 18 }}>₹{ride.fare} · {ride.distanceKm.toFixed(1)} km</Text>
          {ride.status === "completed" ? (
            <>
              <Muted theme={theme}>Payment confirmed · Your net ₹{ride.driverEarning} · Commission ₹{ride.commission} · Passenger rating: {ride.passengerRating ?? "not rated"}</Muted>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <ActionButton key={value} label={`${value} ★`} compact variant={ride.passengerRating === value ? "primary" : "outline"} theme={theme} onPress={() => onAction("rate", value)} disabled={busy} />
                ))}
              </View>
            </>
          ) : (
            <Muted theme={theme}>{ride.cancellationReason ?? "This request was closed. No payment was made."}</Muted>
          )}
        </Panel>
      ) : (
        <Panel theme={theme}>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>No current ride</Text>
          <Muted theme={theme}>Start with a scheduled ride or create an incoming request. Both remain on this device.</Muted>
          <ActionButton label="New ride request" icon="bell-ring-outline" theme={theme} onPress={onRequest} disabled={!state.isOnline || busy} loading={busy} />
        </Panel>
      )}

      <Panel theme={theme}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>Scheduled rides</Text>
          <ActionButton label="Add" icon="calendar-plus" compact variant="outline" theme={theme} onPress={onSchedule} loading={busy} />
        </View>
        {state.scheduledRides.length ? state.scheduledRides.map((scheduled) => (
          <View key={scheduled.id} style={{ borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 10, gap: 6 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold }}>{scheduled.label}</Text>
              <Badge label={scheduled.status} theme={theme} tone={scheduled.status === "dispatched" ? "success" : "neutral"} />
            </View>
            <Muted theme={theme}>{scheduled.pickup} → {scheduled.destination} · ₹{scheduled.estimatedFare} est.</Muted>
            {scheduled.status === "scheduled" ? <ActionButton label="Dispatch scheduled demo" compact variant="dark" theme={theme} onPress={() => onDispatch(scheduled.id)} loading={busy} /> : null}
          </View>
        )) : <Muted theme={theme}>No scheduled rides yet.</Muted>}
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>Ride history</Text>
        {state.rideHistory.slice(0, 8).map((item) => (
          <View key={item.id} style={{ flexDirection: "row", alignItems: "center", gap: 10, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 10 }}>
            <MaterialCommunityIcons name={item.status === "completed" ? "check-circle-outline" : "close-circle-outline"} size={21} color={item.status === "completed" ? theme.success : theme.muted} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{item.passenger.name} · {item.status.replace("_", " ")}</Text>
              <Muted theme={theme}>{new Date(item.requestedAt).toLocaleString()} · {item.distanceKm.toFixed(1)} km</Muted>
            </View>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold }}>₹{item.fare}</Text>
          </View>
        ))}
      </Panel>
      <Text style={{ color: theme.muted, textAlign: "center", fontFamily: fontFamily.regular, fontSize: 11 }}>
        Ride, passenger, GPS, fare, messages and payments shown here are simulated.
      </Text>
    </Screen>
  );
}
