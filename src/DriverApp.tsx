import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, DevSettings, Modal, Pressable, useColorScheme, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import Constants from "expo-constants";
import { useFonts } from "expo-font";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { ActionButton, Panel } from "./components/Ui";
import { LocalizedText as Text } from "./components/LocalizedText";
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
import { LanguageCode, LocalizationProvider, translate, translateError } from "./localization";

type Tab = "home" | "rides" | "earnings" | "more";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : `Unexpected local simulation error: ${String(error)}`;

export function DriverApp() {
  const systemTheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({
    LassoRoboto: require("../assets/fonts/Roboto-Regular.ttf"),
    LassoRobotoMedium: require("../assets/fonts/Roboto-Medium.ttf"),
    LassoRobotoBold: require("../assets/fonts/Roboto-Bold.ttf"),
    LassoNotoSerifTibetan: require("../assets/fonts/NotoSerifTibetan.ttf"),
  });
  const [state, setState] = useState<DriverState | null>(null);
  const language: LanguageCode = state?.settings.language ?? "en";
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
        setErrorMessage(translateError(language, getErrorMessage(error)));
      } finally {
        setBusy(false);
      }
    },
    [state, busy, language],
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
      translate(language, "app.resetTitle"),
      translate(language, "app.resetMessage"),
      [
        { text: translate(language, "app.keepData"), style: "cancel" },
        {
          text: translate(language, "app.resetData"),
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
        <Text style={{ color: lightTheme.text }}>{translate(language, "common.loading")}</Text>
      </View>
    );
  }

  if (fontError) {
    return (
      <View style={{ flex: 1, backgroundColor: lightTheme.background, padding: 24, justifyContent: "center", gap: 12 }}>
        <StatusBar style="dark" />
        <Text accessibilityRole="alert" style={{ color: lightTheme.error, fontWeight: "700" }}>{translate(language, "app.loadingTypography")} {getErrorMessage(fontError)}</Text>
      </View>
    );
  }

  if (bootError) {
    return (
      <View style={{ flex: 1, backgroundColor: lightTheme.background, padding: 22, justifyContent: "center", gap: 14 }}>
        <StatusBar style="dark" />
        <Panel theme={lightTheme}>
          <Text style={{ color: lightTheme.error, fontSize: 17, fontWeight: "700" }}>{translate(language, "app.loadDataFailed")}</Text>
          <Text accessibilityRole="alert" style={{ color: lightTheme.text, lineHeight: 21 }}>{bootError}</Text>
          <ActionButton label={translate(language, "common.retry")} icon="refresh" theme={lightTheme} onPress={() => void loadState()} />
          <ActionButton label={translate(language, "app.resetData")} icon="delete-outline" variant="outline" theme={lightTheme} onPress={recoverStorage} />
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
      accept: translate(language, "app.rideAccepted"),
      reject: translate(language, "app.rideRejected"),
      arrive: translate(language, "app.arrivalRecorded"),
      start: translate(language, "app.tripStarted"),
      complete: translate(language, "app.tripCompleted"),
      payment: translate(language, "app.paymentRecorded"),
      rate: translate(language, "app.ratingSaved"),
      cancel: translate(language, "app.rideCancelled"),
      "no-show": translate(language, "app.noShowRecorded"),
      message: translate(language, "app.messagePreviewSaved"),
    };
    void perform(actions[action], messages[action]);
  };

  const openRequest = () => {
    void perform((current) => DriverSimulationService.requestRide(current), translate(language, "app.requestReady"));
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
    }, translate(language, "app.registrationSubmitted"));
    if (updated) setShowRegistration(false);
  };

  const onToggleDocument = (key: DocumentKey, present: boolean) => {
    void perform((current) => DriverSimulationService.setDocumentPreview(current, key, present));
  };

  const onVerification = (status: Extract<RegistrationStatus, "approved" | "rejected">) => {
    const localizedStatus = translate(language, status === "approved" ? "common.status.approved" : "common.status.changesRequested");
    void perform((current) => DriverSimulationService.simulateVerification(current, status), translate(language, "app.registrationStatus", { status: localizedStatus }));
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
      if (!directory) throw new Error(translate(language, "app.exportUnavailable"));
      const filename = `lasso-driver-earnings-${new Date().toISOString().slice(0, 10)}.csv`;
      const uri = `${directory}${filename}`;
      await FileSystem.writeAsStringAsync(uri, contents, { encoding: FileSystem.EncodingType.UTF8 });
      if (!(await Sharing.isAvailableAsync())) {
        throw new Error(translate(language, "app.shareUnavailable"));
      }
      await Sharing.shareAsync(uri, {
        mimeType: "text/csv",
        dialogTitle: translate(language, "earnings.exportCsv"),
        UTI: "public.comma-separated-values-text",
      });
      setNotice(translate(language, "app.exportSuccess", { filename }));
    } catch (error) {
      setErrorMessage(`${translate(language, "app.exportError")} ${getErrorMessage(error)}`);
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
      setNotice(`${translate(language, "developer.previewEvent")}: ${translate(language, "developer.previewQueue", { count: syncQueueCount + 1 })}`);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  };

  const onUpdateSettings = (updates: Partial<DriverSettings>) => {
    void perform((current) => DriverSimulationService.updateSettings(current, updates));
  };

  const onUpdateProfile = (updates: Partial<Pick<DriverProfile, "name" | "city" | "vehicleCategory" | "vehicleModel" | "registrationNumber">>) => {
    void perform((current) => DriverSimulationService.updateProfile(current, updates), translate(language, "app.profileSaved"));
  };

  const content = showRegistration ? (
    <OnboardingScreen
      theme={theme}
      profile={state.profile}
      loading={busy}
      onBack={() => setShowRegistration(false)}
      onSubmit={(updates, previews) => void submitRegistration(updates, previews)}
      onToggleDocument={onToggleDocument}
    />
  ) : !state.sessionActive ? (
    <AuthScreen
      theme={theme}
      loading={busy}
      error={errorMessage}
      onVerify={(phone, otp) => void perform((current) => DriverSimulationService.login(current, phone, otp), translate(language, "app.loginSuccess"))}
    />
  ) : tab === "home" ? (
    <DashboardScreen
      state={state}
      theme={theme}
      busy={busy}
      unreadCount={unreadCount}
      onToggleOnline={(value) => void perform((current) => DriverSimulationService.setOnline(current, value), translate(language, value ? "app.online" : "app.offline"))}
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
      onSchedule={() => void perform((current) => DriverSimulationService.scheduleRide(current), translate(language, "app.rideScheduled"))}
      onDispatch={(id) => void perform((current) => DriverSimulationService.dispatchScheduledRide(current, id), translate(language, "app.rideDispatched"))}
    />
  ) : tab === "earnings" ? (
    <EarningsScreen
      state={state}
      theme={theme}
      busy={busy}
      onWithdraw={(amount) => void perform((current) => DriverSimulationService.requestWithdrawal(current, amount), translate(language, "app.payoutRequested"))}
      onSettle={(id) => void perform((current) => DriverSimulationService.settleWithdrawal(current, id), translate(language, "app.payoutSettled"))}
      onExport={exportEarningsCsv}
    />
  ) : (
    <MoreScreen
      state={state}
      theme={theme}
      busy={busy}
      openNotifications={openNotificationsPage}
      appVersion={Constants.expoConfig?.version ?? "1.0.0"}
      onLogout={() => void perform((current) => DriverSimulationService.logout(current), translate(language, "app.logoutSuccess"))}
      onOpenRegistration={() => setShowRegistration(true)}
      onUpdateProfile={onUpdateProfile}
      onUpdateSettings={onUpdateSettings}
      onReadNotifications={() => void perform((current) => DriverSimulationService.markNotificationsRead(current))}
      onSupport={(category, message) => void perform((current) => DriverSimulationService.addSupportTicket(current, category, message), translate(language, "app.supportSaved"))}
      onSafety={() => void perform((current) => DriverSimulationService.addSafetyDemo(current), translate(language, "app.safetySaved"))}
    />
  );

  return (
    <LocalizationProvider language={language}>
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
            ["home", translate(language, "tabs.home"), "home-variant-outline"],
            ["rides", translate(language, "tabs.rides"), "car-clock"],
            ["earnings", translate(language, "tabs.earnings"), "chart-line"],
            ["more", translate(language, "tabs.more"), "dots-horizontal-circle-outline"],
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
          onReview={onVerification}
        />
      </Modal>
    </View>
    </LocalizationProvider>
  );
}

declare const __DEV__: boolean;
