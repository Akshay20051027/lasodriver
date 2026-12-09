import React, { useState } from "react";
import { View } from "react-native";
import { LocalizedText as Text } from "../components/LocalizedText";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActionButton, Badge, Field, Heading, Muted, Panel, Screen } from "../components/Ui";
import { fontFamily, ThemeTokens } from "../theme/tokens";
import { DriverState } from "../simulation/types";
import { getEarningsForPeriod } from "../simulation/DriverSimulationService";
import { useLocalization } from "../localization";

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
  const { t, formatCurrency, formatNumber, formatDateTime, vehicleCategory } = useLocalization();
  const [period, setPeriod] = useState<Period>("today");
  const [amount, setAmount] = useState("");
  const totals = getEarningsForPeriod(state.rideHistory, period, Date.now(), state.transactions);
  const periodHours = { today: 24, week: 24 * 7, month: 24 * 30 };
  const cutoff = Date.now() - periodHours[period] * 60 * 60 * 1000;
  const periodLabel =
    period === "today" ? t("earnings.today") : period === "week" ? t("earnings.week") : t("earnings.month");
  const escapeCsv = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
  const csvStatement = [
    [t("csv.period"), periodLabel],
    [t("csv.generated"), new Date().toISOString()],
    [t("csv.preview"), "true"],
    [],
    [t("csv.rideId"), t("csv.date"), t("csv.passenger"), t("csv.pickup"), t("csv.destination"), t("csv.vehicle"), t("csv.distance"), t("csv.gross"), t("csv.commission"), t("csv.incentive"), t("csv.net"), t("csv.paymentStatus")],
    ...state.rideHistory
      .filter((ride) => ride.status === "completed" && (ride.completedAt ?? ride.requestedAt) >= cutoff)
      .map((ride) => [
        ride.id,
        new Date(ride.completedAt ?? ride.requestedAt).toISOString(),
        ride.passenger.name,
        ride.pickup.address,
        ride.destination.address,
        vehicleCategory(ride.vehicleCategory),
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
        t("csv.targetBonus"),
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
    [t("csv.total"), "", "", "", "", "", "", totals.gross, totals.commission, totals.incentives, totals.net, ""],
  ]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n");

  return (
    <Screen theme={theme}>
      <Heading title={t("earnings.title")} subtitle={t("earnings.subtitle")} theme={theme} />
      <Panel theme={theme} style={{ backgroundColor: theme.navy }}>
        <Text style={{ color: "#CBD5E1", fontFamily: fontFamily.medium, fontSize: 13 }}>{t("earnings.wallet")}</Text>
        <Text style={{ color: "#FFFFFF", fontFamily: fontFamily.bold, fontSize: 32 }}>{formatCurrency(state.walletBalance)}</Text>
        <Badge label={t("earnings.previewOnly")} theme={theme} tone="warning" />
      </Panel>

      <Panel theme={theme}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {(["today", "week", "month"] as const).map((value) => (
            <View key={value} style={{ flex: 1 }}>
              <ActionButton label={value === "today" ? t("earnings.today") : value === "week" ? t("earnings.sevenDays") : t("earnings.thirtyDays")} compact variant={period === value ? "primary" : "outline"} theme={theme} onPress={() => setPeriod(value)} />
            </View>
          ))}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Muted theme={theme}>{t("earnings.net")}</Muted>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 28 }}>{formatCurrency(totals.net)}</Text>
          </View>
          <Badge label={t("earnings.trips", { count: formatNumber(totals.count) })} theme={theme} tone="success" />
        </View>
        <View style={{ gap: 9 }}>
          <BreakdownRow label={t("earnings.gross")} value={totals.gross} theme={theme} formatCurrency={formatCurrency} />
          <BreakdownRow label={t("earnings.commission")} value={-totals.commission} theme={theme} negative formatCurrency={formatCurrency} />
          <BreakdownRow label={t("earnings.incentives")} value={totals.incentives} theme={theme} formatCurrency={formatCurrency} />
          <View style={{ borderTopWidth: 1, borderColor: theme.border, paddingTop: 9 }}>
            <BreakdownRow label={t("earnings.yourNet")} value={totals.net} theme={theme} strong formatCurrency={formatCurrency} />
          </View>
        </View>
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>{t("earnings.requestPayout")}</Text>
        <Muted theme={theme}>{t("earnings.minimumPayout", { amount: formatCurrency(100) })}</Muted>
        <Field label={t("earnings.amount", { currency: "₹" })} theme={theme} value={amount} onChangeText={setAmount} placeholder={t("earnings.amountPlaceholder")} keyboardType="numeric" />
        <ActionButton label={t("earnings.createPayout")} icon="bank-transfer" theme={theme} onPress={() => onWithdraw(Number(amount))} loading={busy} />
        <Muted theme={theme}>{t("earnings.sampleAccount", { digits: state.profile.bankAccountLastFour })}</Muted>
      </Panel>

      <ActionButton label={t("earnings.exportCsv")} icon="file-download-outline" variant="outline" theme={theme} onPress={() => onExport(csvStatement)} />
      <Muted theme={theme}>{t("earnings.csvNotice")}</Muted>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>{t("earnings.transactions")}</Text>
        {state.transactions.length ? state.transactions.slice(0, 20).map((transaction) => (
          <View key={transaction.id} style={{ borderTopWidth: 1, borderColor: theme.border, paddingTop: 10, flexDirection: "row", gap: 10, alignItems: "center" }}>
            <MaterialCommunityIcons
              name={transaction.kind === "withdrawal" ? "bank-transfer" : transaction.kind === "incentive" ? "gift-outline" : "car-outline"}
              size={22}
              color={transaction.kind === "withdrawal" ? theme.warning : theme.success}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{transaction.kind === "ride_earning" ? t("earnings.transaction.ride") : transaction.kind === "withdrawal" ? t("earnings.transaction.payout") : t("earnings.transaction.incentive")}</Text>
              <Muted theme={theme}>{formatDateTime(transaction.createdAt)}</Muted>
            </View>
            <View style={{ alignItems: "flex-end", gap: 3 }}>
              <Text style={{ color: transaction.amount < 0 ? theme.error : theme.text, fontFamily: fontFamily.bold }}>
                {transaction.amount < 0 ? "−" : "+"}{formatCurrency(Math.abs(transaction.amount))}
              </Text>
              <Badge label={t(`common.status.${transaction.status === "rejected" ? "cancelled" : transaction.status}`)} theme={theme} tone={transaction.status === "paid" ? "success" : "warning"} />
            </View>
            {transaction.kind === "withdrawal" && transaction.status === "processing" ? (
              <ActionButton label={t("earnings.settle")} compact variant="outline" theme={theme} onPress={() => onSettle(transaction.id)} loading={busy} />
            ) : null}
          </View>
        )) : <Muted theme={theme}>{t("earnings.noTransactions")}</Muted>}
      </Panel>
      <Text style={{ color: theme.muted, textAlign: "center", fontFamily: fontFamily.regular, fontSize: 11 }}>
        {t("earnings.disclosure")}
      </Text>
    </Screen>
  );
}

function BreakdownRow({ label, value, theme, negative = false, strong = false, formatCurrency }: { label: string; value: number; theme: ThemeTokens; negative?: boolean; strong?: boolean; formatCurrency: (value: number) => string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
      <Text style={{ color: theme.muted, fontFamily: strong ? fontFamily.bold : fontFamily.regular, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: negative ? theme.error : theme.text, fontFamily: fontFamily.bold, fontSize: 13 }}>{negative ? "−" : ""}{formatCurrency(Math.abs(value))}</Text>
    </View>
  );
}
