import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, DevSettings, Modal, Pressable, Text, useColorScheme, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import Constants from "expo-constants";
import { useFonts } from "expo-font";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { ActionButton, Panel } from "./components/Ui";
import { IncomingRideModal } from "./components/IncomingRideModal";
import { AuthScreen } from "./screens/AuthScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { DeveloperToolsScreen } from "./screens/DeveloperToolsScreen";
import { EarningsScreen } from "./screens/EarningsScreen";
import { MoreScreen } from "./screens/MoreScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { RideAction, RideScreen } from "./screens/RideScreen";
import {
  createInitialState,
  DriverSimulationService,
} from "./simulation/DriverSimulationService";
import { DeveloperLocalSyncAdapter } from "./simulation/localSyncAdapter";
import {
  DocumentKey,
  DriverProfile,
  DriverSettings,
  DriverState,
  RegistrationStatus,
} from "./simulation/types";
import { darkTheme, fontFamily, lightTheme, ThemeTokens } from "./theme/tokens";

type Tab = "home" | "rides" | "earnings" | "more";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : `Unexpected local simulation error: ${String(error)}`;

export function DriverApp() {
  const systemTheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({
    LassoRoboto: require("../assets/fonts/Roboto-Regular.ttf"),
    LassoRobotoMedium: require("../assets/fonts/Roboto-Medium.ttf"),
    LassoRobotoBold: require("../assets/fonts/Roboto-Bold.ttf"),
  });
  const [state, setState] = useState<DriverState | null>(null);
  const [bootError, setBootError] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<Tab>("home");
  const [showRegistration, setShowRegistration] = useState(false);
  const [showDeveloperTools, setShowDeveloperTools] = useState(false);
  const [openNotificationsPage, setOpenNotificationsPage] = useState(false);
  const [now, setNow] = useState(Date.now());
  const expiryHandled = useRef<string | null>(null);
  const syncAdapter = useRef(new DeveloperLocalSyncAdapter()).current;
  const [syncQueueCount, setSyncQueueCount] = useState(0);

  const loadState = useCallback(async () => {
    setBootError("");
    try {
      const loaded = await DriverSimulationService.load();
      setState(loaded);
    } catch (error) {
      setBootError(getErrorMessage(error));
    }
  }, []);

  useEffect(() => {
    void loadState();
  }, [loadState]);

  useEffect(() => {
    if (__DEV__) {
      DevSettings.addMenuItem("LaSO Driver tools", () => setShowDeveloperTools(true));
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const perform = useCallback(
    async (operation: (current: DriverState) => Promise<DriverState>, successMessage?: string) => {
      if (!state || busy) return;
      setBusy(true);
      setErrorMessage("");
      setNotice("");
      try {
        const updated = await operation(state);
        setState(updated);
        if (successMessage) setNotice(successMessage);
        return updated;
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
      } finally {
        setBusy(false);
      }
    },
    [state, busy],
  );

  const currentRequest = state?.currentRide?.status === "requested" ? state.currentRide : null;
  useEffect(() => {
    if (!currentRequest) {
      expiryHandled.current = null;
      return;
    }
    if (busy) return;
    const remaining = currentRequest.expiresAt - now;
    if (remaining <= 0 && expiryHandled.current !== currentRequest.id) {
      expiryHandled.current = currentRequest.id;
      void perform((current) => DriverSimulationService.expireRide(current));
    }
  }, [currentRequest?.id, currentRequest?.expiresAt, now, busy, perform]);

  const themePreference = state?.settings.themePreference ?? (state?.settings.darkMode ? "dark" : "light");
  const isDark = themePreference === "system" ? systemTheme === "dark" : themePreference === "dark";
  const theme: ThemeTokens = isDark ? darkTheme : lightTheme;
  const unreadCount = state?.notifications.filter((item) => !item.read).length ?? 0;

  const recoverStorage = () => {
    Alert.alert(
      "Reset local demo data?",
      "This deletes only the Driver App's saved demo profile, rides, and transactions on this device.",
      [
        { text: "Keep data", style: "cancel" },
        {
          text: "Reset demo data",
          style: "destructive",
          onPress: () => {
            void DriverSimulationService.reset()
              .then((fresh) => {
                setState(fresh);
                setBootError("");
              })
              .catch((error) => setBootError(getErrorMessage(error)));
          },
        },
      ],
    );
  };

  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, backgroundColor: lightTheme.background, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: lightTheme.text }}>Loading LaSO Driver…</Text>
      </View>
    );
  }

  if (fontError) {
    return (
      <View style={{ flex: 1, backgroundColor: lightTheme.background, padding: 24, justifyContent: "center", gap: 12 }}>
        <StatusBar style="dark" />
        <Text accessibilityRole="alert" style={{ color: lightTheme.error, fontWeight: "700" }}>Could not load bundled typography: {getErrorMessage(fontError)}</Text>
      </View>
    );
  }

  if (bootError) {
    return (
      <View style={{ flex: 1, backgroundColor: lightTheme.background, padding: 22, justifyContent: "center", gap: 14 }}>
        <StatusBar style="dark" />
        <Panel theme={lightTheme}>
          <Text style={{ color: lightTheme.error, fontSize: 17, fontWeight: "700" }}>Could not load saved demo data</Text>
          <Text accessibilityRole="alert" style={{ color: lightTheme.text, lineHeight: 21 }}>{bootError}</Text>
          <ActionButton label="Try loading again" icon="refresh" theme={lightTheme} onPress={() => void loadState()} />
          <ActionButton label="Reset local demo data" icon="delete-outline" variant="outline" theme={lightTheme} onPress={recoverStorage} />
        </Panel>
      </View>
    );
  }

  if (!state) return null;

  const runRideAction = (action: RideAction, value?: string | number) => {
    const actions: Record<RideAction, (current: DriverState) => Promise<DriverState>> = {
      accept: (current) => DriverSimulationService.acceptRide(current),
      reject: (current) => DriverSimulationService.rejectRide(current),
      arrive: (current) => DriverSimulationService.markArrived(current),
      start: (current) => DriverSimulationService.startTrip(current, String(value ?? "")),
      complete: (current) => DriverSimulationService.completeTrip(current),
      payment: (current) => DriverSimulationService.confirmPayment(current),
      rate: (current) => DriverSimulationService.ratePassenger(current, Number(value)),
      cancel: (current) => DriverSimulationService.cancelRide(current, String(value ?? "")),
      "no-show": (current) => DriverSimulationService.markNoShow(current),
      message: (current) => DriverSimulationService.sendPassengerMessage(current, String(value ?? "")),
    };
    const messages: Record<RideAction, string> = {
      accept: "Ride accepted locally.",
      reject: "Demo request rejected.",
      arrive: "Arrival recorded in the simulation.",
      start: "OTP verified; demo trip started.",
      complete: "Demo route completed.",
      payment: "Simulated payment added to your wallet.",
      rate: "Passenger rating saved locally.",
      cancel: "Demo ride cancelled.",
      "no-show": "No-show recorded locally.",
      message: "Message preview saved locally; nothing was sent.",
    };
    void perform(actions[action], messages[action]);
  };

  const openRequest = () => {
    void perform((current) => DriverSimulationService.requestRide(current), "A deterministic demo ride request is ready.");
  };

  const submitRegistration = async (
    updates: Partial<Pick<DriverProfile, "name" | "city" | "vehicleCategory" | "vehicleModel" | "registrationNumber">>,
    previews: DriverProfile["documents"],
  ) => {
    const updated = await perform(async (current) => {
      let next = await DriverSimulationService.updateProfile(current, updates);
      for (const key of Object.keys(previews) as DocumentKey[]) {
        next = await DriverSimulationService.setDocumentPreview(next, key, previews[key]);
      }
      return DriverSimulationService.submitRegistration(next);
    }, "Sample registration submitted for local review.");
    if (updated) setShowRegistration(false);
  };

  const onToggleDocument = (key: DocumentKey, present: boolean) => {
    void perform((current) => DriverSimulationService.setDocumentPreview(current, key, present));
  };

  const onVerification = (status: Extract<RegistrationStatus, "approved" | "rejected">) => {
    void perform((current) => DriverSimulationService.simulateVerification(current, status), `Demo registration ${status}.`);
  };

  const openNotifications = () => {
    setTab("more");
    setOpenNotificationsPage(true);
    setErrorMessage("");
    setNotice("");
    if (unreadCount) void perform((current) => DriverSimulationService.markNotificationsRead(current));
  };

  const exportEarningsCsv = async (contents: string) => {
    setErrorMessage("");
    setNotice("");
    try {
      const directory = FileSystem.documentDirectory;
      if (!directory) throw new Error("The app's local document directory is unavailable.");
      const filename = `lasso-driver-earnings-${new Date().toISOString().slice(0, 10)}.csv`;
      const uri = `${directory}${filename}`;
      await FileSystem.writeAsStringAsync(uri, contents, { encoding: FileSystem.EncodingType.UTF8 });
      if (!(await Sharing.isAvailableAsync())) {
        throw new Error(`The CSV was created at ${uri}, but the system share sheet is unavailable.`);
      }
      await Sharing.shareAsync(uri, {
        mimeType: "text/csv",
        dialogTitle: "Save or share demo earnings CSV",
        UTI: "public.comma-separated-values-text",
      });
      setNotice(`Demo earnings CSV created: ${filename}`);
    } catch (error) {
      setErrorMessage(`Could not export the local earnings CSV: ${getErrorMessage(error)}`);
    }
  };

  const handleQueueSync = () => {
    if (!__DEV__) return;
    if (!state.currentRide) {
      setErrorMessage("There is no current ride to serialize.");
      return;
    }
    try {
      syncAdapter.enqueue(state.currentRide);
      setSyncQueueCount(syncAdapter.getQueuedEvents().length);
      setNotice("Compatible ride event added to the in-memory developer preview. No connection was made.");
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  };

  const onUpdateSettings = (updates: Partial<DriverSettings>) => {
    void perform((current) => DriverSimulationService.updateSettings(current, updates));
  };

  const onUpdateProfile = (updates: Partial<Pick<DriverProfile, "name" | "city" | "vehicleCategory" | "vehicleModel" | "registrationNumber">>) => {
    void perform((current) => DriverSimulationService.updateProfile(current, updates), "Local profile saved.");
  };

  const content = showRegistration ? (
    <OnboardingScreen
      theme={theme}
      profile={state.profile}
      loading={busy}
      onBack={() => setShowRegistration(false)}
      onSubmit={(updates, previews) => void submitRegistration(updates, previews)}
      onToggleDocument={onToggleDocument}
      onReview={onVerification}
    />
  ) : !state.sessionActive ? (
    <AuthScreen
      theme={theme}
      loading={busy}
      error={errorMessage}
      onVerify={(phone, otp) => void perform((current) => DriverSimulationService.login(current, phone, otp), "Demo session started.")}
    />
  ) : tab === "home" ? (
    <DashboardScreen
      state={state}
      theme={theme}
      busy={busy}
      unreadCount={unreadCount}
      onToggleOnline={(value) => void perform((current) => DriverSimulationService.setOnline(current, value), value ? "You are online in the local demo." : "You are offline.")}
      onRequestRide={openRequest}
      onOpenRides={() => setTab("rides")}
      onOpenNotifications={openNotifications}
      onOpenRegistration={() => setShowRegistration(true)}
    />
  ) : tab === "rides" ? (
    <RideScreen
      state={state}
      theme={theme}
      busy={busy}
      now={now}
      onAction={runRideAction}
      onRequest={openRequest}
      onSchedule={() => void perform((current) => DriverSimulationService.scheduleRide(current), "Demo ride scheduled locally.")}
      onDispatch={(id) => void perform((current) => DriverSimulationService.dispatchScheduledRide(current, id), "Scheduled demo ride dispatched.")}
    />
  ) : tab === "earnings" ? (
    <EarningsScreen
      state={state}
      theme={theme}
      busy={busy}
      onWithdraw={(amount) => void perform((current) => DriverSimulationService.requestWithdrawal(current, amount), "Demo payout request saved.")}
      onSettle={(id) => void perform((current) => DriverSimulationService.settleWithdrawal(current, id), "Demo payout marked settled locally.")}
      onExport={exportEarningsCsv}
    />
  ) : (
    <MoreScreen
      state={state}
      theme={theme}
      busy={busy}
      openNotifications={openNotificationsPage}
      appVersion={Constants.expoConfig?.version ?? "1.0.0"}
      onLogout={() => void perform((current) => DriverSimulationService.logout(current), "You have been logged out.")}
      onOpenRegistration={() => setShowRegistration(true)}
      onUpdateProfile={onUpdateProfile}
      onUpdateSettings={onUpdateSettings}
      onReadNotifications={() => void perform((current) => DriverSimulationService.markNotificationsRead(current))}
      onSupport={(category, message) => void perform((current) => DriverSimulationService.addSupportTicket(current, category, message), "Your message was saved on this device and was not sent.")}
      onSafety={() => void perform((current) => DriverSimulationService.addSafetyDemo(current), "Your safety note was saved on this device. No emergency services were contacted.")}
    />
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={{ flex: 1 }}>{content}</View>
      {errorMessage || notice ? (
        <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          <Text
            accessibilityRole={errorMessage ? "alert" : "text"}
            style={{
              color: errorMessage ? theme.error : theme.success,
              backgroundColor: theme.surface,
              padding: 10,
              borderRadius: 10,
              fontSize: 12,
              fontWeight: "600",
            }}
          >
            {errorMessage || notice}
          </Text>
        </View>
      ) : null}
      {state.sessionActive && !showRegistration ? (
        <View style={{ flexDirection: "row", backgroundColor: theme.surface, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 7, paddingBottom: 9 }}>
          {([
            ["home", "Home", "home-variant-outline"],
            ["rides", "Rides", "car-clock"],
            ["earnings", "Earnings", "chart-line"],
            ["more", "More", "dots-horizontal-circle-outline"],
          ] as const).map(([key, label, icon]) => (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: tab === key }}
              onPress={() => {
                setTab(key);
                setOpenNotificationsPage(false);
                setErrorMessage("");
                setNotice("");
              }}
              style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 3, minHeight: 48 }}
            >
              <MaterialCommunityIcons
                name={icon}
                size={21}
                color={tab === key ? theme.selection.foreground : theme.muted}
              />
              <Text
                style={{
                  color: tab === key ? theme.selection.foreground : theme.muted,
                  fontFamily: fontFamily.medium,
                  fontSize: 10,
                }}
              >
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <IncomingRideModal
        ride={currentRequest}
        theme={theme}
        remainingSeconds={currentRequest ? Math.max(0, Math.ceil((currentRequest.expiresAt - now) / 1000)) : 0}
        busy={busy}
        onAccept={() => runRideAction("accept")}
        onReject={() => runRideAction("reject")}
      />
      <Modal
        visible={__DEV__ && showDeveloperTools}
        animationType="slide"
        onRequestClose={() => setShowDeveloperTools(false)}
      >
        <DeveloperToolsScreen
          state={state}
          theme={theme}
          busy={busy}
          syncQueueCount={syncQueueCount}
          onClose={() => setShowDeveloperTools(false)}
          onUpdateSettings={onUpdateSettings}
          onQueueSync={handleQueueSync}
        />
      </Modal>
    </View>
  );
}

declare const __DEV__: boolean;
