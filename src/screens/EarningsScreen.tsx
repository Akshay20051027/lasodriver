import React, { useState } from "react";
import { Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActionButton, Badge, Field, Heading, Muted, Panel, Screen } from "../components/Ui";
import { fontFamily, ThemeTokens } from "../theme/tokens";
import { DriverState } from "../simulation/types";
import { getEarningsForPeriod } from "../simulation/DriverSimulationService";

type Period = "today" | "week" | "month";

export function EarningsScreen({
  state,
  theme,
  busy,
  onWithdraw,
  onSettle,
  onExport,
}: {
  state: DriverState;
  theme: ThemeTokens;
  busy: boolean;
  onWithdraw: (amount: number) => void;
  onSettle: (id: string) => void;
  onExport: (statement: string) => void;
}) {
  const [period, setPeriod] = useState<Period>("today");
  const [amount, setAmount] = useState("");
  const totals = getEarningsForPeriod(state.rideHistory, period, Date.now(), state.transactions);
  const periodHours = { today: 24, week: 24 * 7, month: 24 * 30 };
  const cutoff = Date.now() - periodHours[period] * 60 * 60 * 1000;
  const escapeCsv = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const csvStatement = [
    ["Period", period],
    ["Generated", new Date().toISOString()],
    ["Demo data", "For demonstration only; not real earnings"],
    [],
    ["Ride ID", "Date", "Passenger", "Pickup", "Destination", "Vehicle", "Distance km", "Gross fare INR", "Commission INR", "Incentive INR", "Net earning INR", "Payment status"],
    ...state.rideHistory
      .filter((ride) => ride.status === "completed" && (ride.completedAt ?? ride.requestedAt) >= cutoff)
      .map((ride) => [
        ride.id,
        new Date(ride.completedAt ?? ride.requestedAt).toISOString(),
        ride.passenger.name,
        ride.pickup.address,
        ride.destination.address,
        ride.vehicleCategory,
        ride.distanceKm.toFixed(1),
        ride.fare,
        ride.commission,
        ride.incentive,
        ride.driverEarning,
        ride.paymentStatus,
      ]),
    ...state.transactions
      .filter((transaction) => transaction.kind === "incentive" && transaction.status === "paid" && transaction.createdAt >= cutoff)
      .map((transaction) => [
        transaction.id,
        new Date(transaction.createdAt).toISOString(),
        "Demo target bonus",
        "",
        "",
        "",
        "",
        0,
        0,
        transaction.amount,
        transaction.amount,
        transaction.status,
      ]),
    ["TOTAL", "", "", "", "", "", "", totals.gross, totals.commission, totals.incentives, totals.net, ""],
  ]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n");

  return (
    <Screen theme={theme}>
      <Heading title="Earnings & wallet" subtitle="Today’s trip income and payout activity" theme={theme} />
      <Panel theme={theme} style={{ backgroundColor: theme.navy }}>
        <Text style={{ color: "#CBD5E1", fontFamily: fontFamily.medium, fontSize: 13 }}>Wallet balance</Text>
        <Text style={{ color: "#FFFFFF", fontFamily: fontFamily.bold, fontSize: 32 }}>₹{state.walletBalance}</Text>
        <Badge label="NOT REAL MONEY" theme={theme} tone="warning" />
      </Panel>

      <Panel theme={theme}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {(["today", "week", "month"] as const).map((value) => (
            <View key={value} style={{ flex: 1 }}>
              <ActionButton label={value === "today" ? "Today" : value === "week" ? "7 days" : "30 days"} compact variant={period === value ? "primary" : "outline"} theme={theme} onPress={() => setPeriod(value)} />
            </View>
          ))}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Muted theme={theme}>Net earnings</Muted>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 28 }}>₹{totals.net}</Text>
          </View>
          <Badge label={`${totals.count} trips`} theme={theme} tone="success" />
        </View>
        <View style={{ gap: 9 }}>
          <BreakdownRow label="Gross ride fares" value={totals.gross} theme={theme} />
          <BreakdownRow label="Platform commission (20%)" value={-totals.commission} theme={theme} negative />
          <BreakdownRow label="Incentives and bonuses" value={totals.incentives} theme={theme} />
          <View style={{ borderTopWidth: 1, borderColor: theme.border, paddingTop: 9 }}>
            <BreakdownRow label="Your net" value={totals.net} theme={theme} strong />
          </View>
        </View>
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>Request a demo payout</Text>
        <Muted theme={theme}>Minimum ₹100. This only records a local pending transaction. No bank transfer is made.</Muted>
        <Field label="Amount (₹)" theme={theme} value={amount} onChangeText={setAmount} placeholder="100" keyboardType="numeric" />
        <ActionButton label="Create simulated payout" icon="bank-transfer" theme={theme} onPress={() => onWithdraw(Number(amount))} loading={busy} />
        <Muted theme={theme}>Sample bank ending {state.profile.bankAccountLastFour} · no banking credentials are stored.</Muted>
      </Panel>

      <ActionButton label="Export earnings CSV" icon="file-download-outline" variant="outline" theme={theme} onPress={() => onExport(csvStatement)} />
      <Muted theme={theme}>Creates a CSV file and opens the system share sheet, where it can be saved or shared.</Muted>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>Transactions</Text>
        {state.transactions.length ? state.transactions.slice(0, 20).map((transaction) => (
          <View key={transaction.id} style={{ borderTopWidth: 1, borderColor: theme.border, paddingTop: 10, flexDirection: "row", gap: 10, alignItems: "center" }}>
            <MaterialCommunityIcons
              name={transaction.kind === "withdrawal" ? "bank-transfer" : transaction.kind === "incentive" ? "gift-outline" : "car-outline"}
              size={22}
              color={transaction.kind === "withdrawal" ? theme.warning : theme.success}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{transaction.title}</Text>
              <Muted theme={theme}>{new Date(transaction.createdAt).toLocaleString()} · {transaction.kind.replace("_", " ")}</Muted>
            </View>
            <View style={{ alignItems: "flex-end", gap: 3 }}>
              <Text style={{ color: transaction.amount < 0 ? theme.error : theme.text, fontFamily: fontFamily.bold }}>
                {transaction.amount < 0 ? "−" : "+"}₹{Math.abs(transaction.amount)}
              </Text>
              <Badge label={transaction.status} theme={theme} tone={transaction.status === "paid" ? "success" : "warning"} />
            </View>
            {transaction.kind === "withdrawal" && transaction.status === "processing" ? (
              <ActionButton label="Settle demo" compact variant="outline" theme={theme} onPress={() => onSettle(transaction.id)} loading={busy} />
            ) : null}
          </View>
        )) : <Muted theme={theme}>No transactions yet.</Muted>}
      </Panel>
      <Text style={{ color: theme.muted, textAlign: "center", fontFamily: fontFamily.regular, fontSize: 11 }}>
        Every earning, deduction, incentive and payout is simulated.
      </Text>
    </Screen>
  );
}

function BreakdownRow({ label, value, theme, negative = false, strong = false }: { label: string; value: number; theme: ThemeTokens; negative?: boolean; strong?: boolean }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ color: theme.muted, fontFamily: strong ? fontFamily.bold : fontFamily.regular, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: negative ? theme.error : theme.text, fontFamily: fontFamily.bold, fontSize: 13 }}>{negative ? "−" : ""}₹{Math.abs(value)}</Text>
    </View>
  );
}
