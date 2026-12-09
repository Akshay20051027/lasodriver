import React from "react";
import { Text, View } from "react-native";
import { ActionButton, Heading, Muted, Panel, Screen } from "../components/Ui";
import { spacing, ThemeTokens } from "../theme/tokens";
import { DriverSettings, DriverState, SimulationScenario } from "../simulation/types";

const latencyOptions = [0, 220, 700];
const scenarios: SimulationScenario[] = ["normal", "no_requests", "service_error"];

export function DeveloperToolsScreen({
  state,
  theme,
  busy,
  syncQueueCount,
  onClose,
  onUpdateSettings,
  onQueueSync,
}: {
  state: DriverState;
  theme: ThemeTokens;
  busy: boolean;
  syncQueueCount: number;
  onClose: () => void;
  onUpdateSettings: (updates: Partial<DriverSettings>) => void;
  onQueueSync: () => void;
}) {
  return (
    <Screen theme={theme} contentStyle={{ paddingTop: spacing.md, paddingBottom: spacing.xl }}>
      <Heading
        title="Developer tools"
        subtitle="Available in development builds only"
        theme={theme}
        action={
          <ActionButton
            label="Close"
            icon="close"
            variant="outline"
            compact
            theme={theme}
            onPress={onClose}
          />
        }
      />
      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontWeight: "600" }}>Response delay</Text>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          {latencyOptions.map((latency) => (
            <View key={latency} style={{ flex: 1 }}>
              <ActionButton
                label={`${latency} ms`}
                compact
                variant={state.settings.latencyMs === latency ? "primary" : "outline"}
                theme={theme}
                onPress={() => onUpdateSettings({ latencyMs: latency })}
                loading={busy}
              />
            </View>
          ))}
        </View>
        <Text style={{ color: theme.text, fontWeight: "600" }}>Request scenario</Text>
        {scenarios.map((scenario) => (
          <ActionButton
            key={scenario}
            label={
              scenario === "normal"
                ? "Normal requests"
                : scenario === "no_requests"
                  ? "No requests available"
                  : "Show an error"
            }
            compact
            variant={state.settings.scenario === scenario ? "primary" : "outline"}
            theme={theme}
            onPress={() => onUpdateSettings({ scenario })}
            loading={busy}
          />
        ))}
        <ActionButton
          label="Preview ride event"
          icon="code-json"
          variant="outline"
          theme={theme}
          onPress={onQueueSync}
          disabled={busy || !state.currentRide}
        />
        <Muted theme={theme}>Events in preview: {syncQueueCount}</Muted>
      </Panel>
    </Screen>
  );
}
