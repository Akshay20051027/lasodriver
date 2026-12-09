import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  ActionButton,
  Badge,
  Field,
  Heading,
  Muted,
  Panel,
  Screen,
} from "../components/Ui";
import { fontFamily, radius, spacing, ThemeTokens } from "../theme/tokens";
import {
  DriverProfile,
  DriverSettings,
  DriverState,
  VehicleCategory,
} from "../simulation/types";

type MorePage =
  | "menu"
  | "profile"
  | "vehicle"
  | "notifications"
  | "settings"
  | "support"
  | "safety";
type NavigationPage = Exclude<MorePage, "menu">;
type AccountMenuRow = {
  title: string;
  description: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  page?: NavigationPage;
  action?: () => void;
  badge?: string;
};

const supportCategories = ["Ride issue", "Payout question", "Profile and documents", "Safety"];
const vehicleCategories: VehicleCategory[] = ["Bike", "Auto", "LaSO Mini", "LaSO Sedan"];

const copy = {
  English: {
    title: "Account & settings",
    subtitle: "Manage your driver account",
    account: "Account",
    preferences: "Preferences & support",
    session: "Session",
    driverProfile: "Driver profile",
    profileDescription: "Personal information and performance",
    vehicleDetails: "Vehicle details",
    vehicleDescription: "Vehicle type and registration",
    documents: "Documents & verification",
    documentsDescription: "View registration status and documents",
    notifications: "Notifications",
    notificationsDescription: "Ride and account updates",
    preferencesItem: "Preferences",
    preferencesDescription: "Appearance and language",
    support: "Help & support",
    supportDescription: "Get help with a ride or account",
    safety: "Safety centre",
    safetyDescription: "Safety information and assistance",
    logout: "Log out",
    logoutDescription: "End your driver session",
    logoutTitle: "Log out?",
    logoutMessage: "You can sign in again to continue using the driver app.",
    cancel: "Cancel",
    profilePage: "Driver profile",
    vehiclePage: "Vehicle details",
    notificationsPage: "Notifications",
    preferencesPage: "Preferences",
    supportPage: "Help & support",
    safetyPage: "Safety centre",
    back: "Back",
    name: "Full name",
    city: "City",
    save: "Save changes",
    saveProfile: "Profile changes are saved on this device.",
    vehicleType: "Vehicle type",
    model: "Vehicle model",
    registration: "Registration number",
    saveVehicle: "Save vehicle details",
    performance: "Driver performance",
    rating: "Rating",
    completedRides: "Completed rides",
    acceptanceRate: "Acceptance rate",
    cancellationRate: "Cancellation rate",
    registrationStatus: "Registration status",
    phoneEnding: "Phone ending",
    unread: "unread",
    markRead: "Mark all as read",
    noNotifications: "You’re all caught up.",
    storedOnDevice: "Updates are stored on this device.",
    appearance: "Appearance",
    themeSaved: "Your appearance preference is saved on this device.",
    system: "System",
    light: "Light",
    dark: "Dark",
    language: "Language",
    english: "English",
    hindi: "हिन्दी",
    supportNotice: "Requests are saved on this device and are not sent to a support team.",
    issueDetails: "How can we help?",
    issuePlaceholder: "Describe the issue",
    supportCategories: ["Ride issue", "Payout question", "Profile and documents", "Safety"],
    saveRequest: "Save request",
    supportHistory: "Saved requests",
    noSupport: "No saved requests.",
    safetyNotice:
      "This safety action does not call emergency services or share your location. In an emergency, contact local emergency services directly.",
    safetyAction: "Record safety action",
    settingsNotice: "Preferences are applied immediately and retained on this device.",
    statusApproved: "Approved",
    statusPending: "Under review",
    statusRejected: "Changes requested",
    statusProgress: "In progress",
    documentsAction: "Open documents and verification",
    footer: "LaSO Driver · Version",
  },
  Hindi: {
    title: "खाता और सेटिंग",
    subtitle: "अपने ड्राइवर खाते को प्रबंधित करें",
    account: "खाता",
    preferences: "पसंद और सहायता",
    session: "सत्र",
    driverProfile: "ड्राइवर प्रोफ़ाइल",
    profileDescription: "व्यक्तिगत जानकारी और प्रदर्शन",
    vehicleDetails: "वाहन का विवरण",
    vehicleDescription: "वाहन का प्रकार और पंजीकरण",
    documents: "दस्तावेज़ और सत्यापन",
    documentsDescription: "पंजीकरण स्थिति और दस्तावेज़ देखें",
    notifications: "सूचनाएँ",
    notificationsDescription: "यात्रा और खाते से जुड़े अपडेट",
    preferencesItem: "पसंद",
    preferencesDescription: "दिखावट और भाषा",
    support: "सहायता और समर्थन",
    supportDescription: "यात्रा या खाते के लिए सहायता पाएँ",
    safety: "सुरक्षा केंद्र",
    safetyDescription: "सुरक्षा जानकारी और सहायता",
    logout: "लॉग आउट",
    logoutDescription: "ड्राइवर सत्र समाप्त करें",
    logoutTitle: "लॉग आउट करें?",
    logoutMessage: "ड्राइवर ऐप का उपयोग जारी रखने के लिए आप फिर से साइन इन कर सकते हैं।",
    cancel: "रद्द करें",
    profilePage: "ड्राइवर प्रोफ़ाइल",
    vehiclePage: "वाहन का विवरण",
    notificationsPage: "सूचनाएँ",
    preferencesPage: "पसंद",
    supportPage: "सहायता और समर्थन",
    safetyPage: "सुरक्षा केंद्र",
    back: "वापस",
    name: "पूरा नाम",
    city: "शहर",
    save: "बदलाव सहेजें",
    saveProfile: "प्रोफ़ाइल में बदलाव इस डिवाइस पर सहेजे जाते हैं।",
    vehicleType: "वाहन का प्रकार",
    model: "वाहन मॉडल",
    registration: "पंजीकरण संख्या",
    saveVehicle: "वाहन का विवरण सहेजें",
    performance: "ड्राइवर प्रदर्शन",
    rating: "रेटिंग",
    completedRides: "पूरी की गई यात्राएँ",
    acceptanceRate: "स्वीकृति दर",
    cancellationRate: "रद्द करने की दर",
    registrationStatus: "पंजीकरण स्थिति",
    phoneEnding: "फ़ोन के अंतिम अंक",
    unread: "अपठित",
    markRead: "सभी को पढ़ा हुआ चिह्नित करें",
    noNotifications: "आपने सभी अपडेट देख लिए हैं।",
    storedOnDevice: "अपडेट इस डिवाइस पर सहेजे जाते हैं।",
    appearance: "दिखावट",
    themeSaved: "दिखावट की पसंद इस डिवाइस पर सहेजी जाती है।",
    system: "सिस्टम",
    light: "लाइट",
    dark: "डार्क",
    language: "भाषा",
    english: "English",
    hindi: "हिन्दी",
    supportNotice: "अनुरोध इस डिवाइस पर सहेजे जाते हैं और सहायता टीम को नहीं भेजे जाते।",
    issueDetails: "हम आपकी कैसे सहायता कर सकते हैं?",
    issuePlaceholder: "समस्या का विवरण दें",
    supportCategories: ["यात्रा से जुड़ी समस्या", "भुगतान संबंधी प्रश्न", "प्रोफ़ाइल और दस्तावेज़", "सुरक्षा"],
    saveRequest: "अनुरोध सहेजें",
    supportHistory: "सहेजे गए अनुरोध",
    noSupport: "कोई सहेजा हुआ अनुरोध नहीं।",
    safetyNotice:
      "यह सुरक्षा कार्रवाई आपातकालीन सेवाओं को कॉल नहीं करती और न ही आपकी लोकेशन साझा करती है। आपात स्थिति में स्थानीय आपातकालीन सेवा से सीधे संपर्क करें।",
    safetyAction: "सुरक्षा कार्रवाई दर्ज करें",
    settingsNotice: "पसंद तुरंत लागू होती हैं और इस डिवाइस पर सहेजी जाती हैं।",
    statusApproved: "स्वीकृत",
    statusPending: "समीक्षा जारी",
    statusRejected: "बदलाव आवश्यक",
    statusProgress: "प्रगति में",
    documentsAction: "दस्तावेज़ और सत्यापन खोलें",
    footer: "LaSO Driver · संस्करण",
  },
} as const;

export function MoreScreen({
  state,
  theme,
  busy,
  openNotifications,
  appVersion,
  onLogout,
  onOpenRegistration,
  onUpdateProfile,
  onUpdateSettings,
  onReadNotifications,
  onSupport,
  onSafety,
}: {
  state: DriverState;
  theme: ThemeTokens;
  busy: boolean;
  openNotifications: boolean;
  appVersion: string;
  onLogout: () => void;
  onOpenRegistration: () => void;
  onUpdateProfile: (
    updates: Partial<
      Pick<
        DriverProfile,
        "name" | "city" | "vehicleCategory" | "vehicleModel" | "registrationNumber"
      >
    >,
  ) => void;
  onUpdateSettings: (updates: Partial<DriverSettings>) => void;
  onReadNotifications: () => void;
  onSupport: (category: string, message: string) => void;
  onSafety: () => void;
}) {
  const [page, setPage] = useState<MorePage>(openNotifications ? "notifications" : "menu");
  const [name, setName] = useState(state.profile.name);
  const [city, setCity] = useState(state.profile.city);
  const [vehicleCategory, setVehicleCategory] = useState(state.profile.vehicleCategory);
  const [vehicleModel, setVehicleModel] = useState(state.profile.vehicleModel);
  const [registrationNumber, setRegistrationNumber] = useState(state.profile.registrationNumber);
  const [category, setCategory] = useState(supportCategories[0]);
  const [message, setMessage] = useState("");

  const language = state.settings.language === "Hindi" ? "Hindi" : "English";
  const t = copy[language];
  const back = () => setPage("menu");
  const pageTitle: Partial<Record<MorePage, string>> = {
    profile: t.profilePage,
    vehicle: t.vehiclePage,
    notifications: t.notificationsPage,
    settings: t.preferencesPage,
    support: t.supportPage,
    safety: t.safetyPage,
  };
  const registrationStatus =
    state.profile.registrationStatus === "approved"
      ? t.statusApproved
      : state.profile.registrationStatus === "pending"
        ? t.statusPending
        : state.profile.registrationStatus === "rejected"
          ? t.statusRejected
          : t.statusProgress;

  const confirmLogout = () => {
    Alert.alert(t.logoutTitle, t.logoutMessage, [
      { text: t.cancel, style: "cancel" },
      { text: t.logout, style: "destructive", onPress: onLogout },
    ]);
  };

  if (page !== "menu") {
    return (
      <Screen theme={theme} contentStyle={{ paddingTop: spacing.md, paddingBottom: 116 }}>
        <Heading
          title={pageTitle[page] ?? t.title}
          theme={theme}
          action={
            <ActionButton
              label={t.back}
              icon="arrow-left"
              variant="outline"
              compact
              theme={theme}
              onPress={back}
            />
          }
        />

        {page === "profile" ? (
          <>
            <Panel theme={theme}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: radius.pill,
                    backgroundColor: theme.selection.background,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <MaterialCommunityIcons name="account" size={30} color={theme.selection.foreground} />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 18 }}>
                    {state.profile.name}
                  </Text>
                  <Muted theme={theme}>
                    {t.phoneEnding} {state.profile.phoneSuffix}
                  </Muted>
                </View>
                <Badge
                  label={registrationStatus}
                  theme={theme}
                  tone={state.profile.registrationStatus === "approved" ? "success" : "warning"}
                />
              </View>
              <Muted theme={theme}>{t.saveProfile}</Muted>
              <Field label={t.name} theme={theme} value={name} onChangeText={setName} />
              <Field label={t.city} theme={theme} value={city} onChangeText={setCity} />
              <ActionButton
                label={t.save}
                icon="content-save-outline"
                theme={theme}
                onPress={() => onUpdateProfile({ name, city })}
                loading={busy}
              />
            </Panel>
            <Panel theme={theme}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>
                {t.performance}
              </Text>
              <ProfileRow label={t.rating} value={`★ ${state.profile.rating.toFixed(2)}`} theme={theme} />
              <ProfileRow label={t.completedRides} value={`${state.profile.completedRides}`} theme={theme} />
              <ProfileRow label={t.acceptanceRate} value={`${state.profile.acceptanceRate}%`} theme={theme} />
              <ProfileRow label={t.cancellationRate} value={`${state.profile.cancellationRate}%`} theme={theme} />
              <ProfileRow label={t.registrationStatus} value={registrationStatus} theme={theme} />
            </Panel>
          </>
        ) : null}

        {page === "vehicle" ? (
          <Panel theme={theme}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>
              {t.vehicleType}
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
              {vehicleCategories.map((item) => (
                <OptionChip
                  key={item}
                  label={item}
                  selected={vehicleCategory === item}
                  theme={theme}
                  onPress={() => setVehicleCategory(item)}
                />
              ))}
            </View>
            <Field label={t.model} theme={theme} value={vehicleModel} onChangeText={setVehicleModel} />
            <Field
              label={t.registration}
              theme={theme}
              value={registrationNumber}
              onChangeText={setRegistrationNumber}
            />
            <ActionButton
              label={t.saveVehicle}
              icon="content-save-outline"
              theme={theme}
              onPress={() => onUpdateProfile({ vehicleCategory, vehicleModel, registrationNumber })}
              loading={busy}
            />
          </Panel>
        ) : null}

        {page === "notifications" ? (
          <Panel theme={theme}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>
                {t.notificationsPage}
              </Text>
              <ActionButton
                label={t.markRead}
                compact
                variant="outline"
                theme={theme}
                onPress={onReadNotifications}
                loading={busy}
              />
            </View>
            <Muted theme={theme}>{t.storedOnDevice}</Muted>
            {state.notifications.length ? (
              state.notifications.map((item) => (
                <View
                  key={item.id}
                  style={{
                    borderTopWidth: 1,
                    borderColor: theme.border,
                    paddingVertical: 12,
                    flexDirection: "row",
                    gap: 12,
                  }}
                >
                  <MaterialCommunityIcons
                    name={item.read ? "check-circle-outline" : "bell-badge-outline"}
                    size={22}
                    color={item.read ? theme.muted : theme.primary}
                  />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 14 }}>
                      {item.title}
                    </Text>
                    <Muted theme={theme}>{item.message}</Muted>
                    <Text style={{ color: theme.muted, fontFamily: fontFamily.regular, fontSize: 12 }}>
                      {new Date(item.createdAt).toLocaleString(
                        language === "Hindi" ? "hi-IN" : "en-IN",
                      )}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Muted theme={theme}>{t.noNotifications}</Muted>
            )}
          </Panel>
        ) : null}

        {page === "settings" ? (
          <>
            <Panel theme={theme}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>
                {t.appearance}
              </Text>
              <Muted theme={theme}>{t.themeSaved}</Muted>
              <View style={{ flexDirection: "row", gap: spacing.sm }}>
                {(["system", "light", "dark"] as const).map((preference) => {
                  const selected =
                    (state.settings.themePreference ??
                      (state.settings.darkMode ? "dark" : "light")) === preference;
                  return (
                    <OptionChip
                      key={preference}
                      label={
                        preference === "system"
                          ? t.system
                          : preference === "light"
                            ? t.light
                            : t.dark
                      }
                      selected={selected}
                      theme={theme}
                      onPress={() =>
                        onUpdateSettings({
                          themePreference: preference,
                          darkMode: preference === "dark",
                        })
                      }
                    />
                  );
                })}
              </View>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17, marginTop: 8 }}>
                {t.language}
              </Text>
              <View style={{ flexDirection: "row", gap: spacing.sm }}>
                <OptionChip
                  label={t.english}
                  selected={state.settings.language === "English"}
                  theme={theme}
                  onPress={() => onUpdateSettings({ language: "English" })}
                />
                <OptionChip
                  label={t.hindi}
                  selected={state.settings.language === "Hindi"}
                  theme={theme}
                  onPress={() => onUpdateSettings({ language: "Hindi" })}
                />
              </View>
              <Muted theme={theme}>{t.settingsNotice}</Muted>
            </Panel>
          </>
        ) : null}

        {page === "support" ? (
          <>
            <Panel theme={theme}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>
                {t.supportPage}
              </Text>
              <Muted theme={theme}>{t.supportNotice}</Muted>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
                {supportCategories.map((item, index) => (
                  <OptionChip
                    key={item}
                    label={t.supportCategories[index]}
                    selected={category === item}
                    theme={theme}
                    onPress={() => setCategory(item)}
                  />
                ))}
              </View>
              <Field
                label={t.issueDetails}
                theme={theme}
                value={message}
                onChangeText={setMessage}
                placeholder={t.issuePlaceholder}
                multiline
              />
              <ActionButton
                label={t.saveRequest}
                icon="message-text-outline"
                theme={theme}
                onPress={() => onSupport(category, message)}
                loading={busy}
              />
            </Panel>
            <Panel theme={theme}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>
                {t.supportHistory}
              </Text>
              {state.supportTickets.length ? (
                state.supportTickets.map((ticket) => (
                  <View
                    key={ticket.id}
                    style={{ borderTopWidth: 1, borderColor: theme.border, paddingTop: 12, gap: 4 }}
                  >
                    <Text style={{ color: theme.text, fontFamily: fontFamily.medium }}>
                      {ticket.category} · {ticket.status}
                    </Text>
                    <Muted theme={theme}>{ticket.message}</Muted>
                  </View>
                ))
              ) : (
                <Muted theme={theme}>{t.noSupport}</Muted>
              )}
            </Panel>
          </>
        ) : null}

        {page === "safety" ? (
          <Panel theme={theme}>
            <MaterialCommunityIcons name="shield-alert-outline" size={32} color={theme.warning} />
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 18 }}>
              {t.safetyPage}
            </Text>
            <Muted theme={theme}>{t.safetyNotice}</Muted>
            <ActionButton
              label={t.safetyAction}
              icon="shield-check-outline"
              theme={theme}
              onPress={onSafety}
              loading={busy}
            />
          </Panel>
        ) : null}

      </Screen>
    );
  }
  const unreadCount = state.notifications.filter((item) => !item.read).length;
  const menuSections: Array<{ title: string; rows: AccountMenuRow[] }> = [
    {
      title: t.account,
      rows: [
        {
          title: t.driverProfile,
          description: t.profileDescription,
          icon: "account-outline",
          page: "profile",
        },
        {
          title: t.vehicleDetails,
          description: t.vehicleDescription,
          icon: "car-outline",
          page: "vehicle",
        },
        {
          title: t.documents,
          description: t.documentsDescription,
          icon: "file-document-outline",
          action: onOpenRegistration,
        },
        {
          title: t.notifications,
          description: unreadCount ? `${unreadCount} ${t.unread}` : t.notificationsDescription,
          icon: "bell-outline",
          page: "notifications",
          badge: unreadCount ? String(unreadCount) : undefined,
        },
      ],
    },
    {
      title: t.preferences,
      rows: [
        {
          title: t.preferencesItem,
          description: t.preferencesDescription,
          icon: "tune-variant",
          page: "settings",
        },
        {
          title: t.support,
          description: t.supportDescription,
          icon: "lifebuoy",
          page: "support",
        },
        {
          title: t.safety,
          description: t.safetyDescription,
          icon: "shield-check-outline",
          page: "safety",
        },
      ],
    },
  ];

  return (
    <Screen theme={theme} contentStyle={{ paddingTop: spacing.md, paddingBottom: 116 }}>
      <Heading title={t.title} subtitle={t.subtitle} theme={theme} />

      <Panel theme={theme} style={{ padding: spacing.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: radius.pill,
              backgroundColor: theme.selection.background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MaterialCommunityIcons name="account" size={32} color={theme.selection.foreground} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 18 }}>
              {state.profile.name}
            </Text>
            <Muted theme={theme}>
              {state.profile.city} · ★ {state.profile.rating.toFixed(2)}
            </Muted>
          </View>
          <Badge
            label={registrationStatus}
            theme={theme}
            tone={state.profile.registrationStatus === "approved" ? "success" : "warning"}
          />
        </View>
      </Panel>

      {menuSections.map((section) => (
        <View key={section.title} style={{ gap: spacing.sm }}>
          <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 14 }}>
            {section.title}
          </Text>
          <View
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              borderWidth: 1,
              borderRadius: radius.md,
              paddingHorizontal: spacing.md,
            }}
          >
            {section.rows.map((row, index) => (
              <React.Fragment key={row.title}>
                <AccountRow
                  title={row.title}
                  description={row.description}
                  icon={row.icon}
                  badge={row.badge}
                  theme={theme}
                  onPress={() => {
                    if (row.action) {
                      row.action();
                      return;
                    }
                    if (row.page) {
                      if (row.page === "notifications") onReadNotifications();
                      setPage(row.page);
                    }
                  }}
                />
                {index < section.rows.length - 1 ? (
                  <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: theme.border, marginLeft: 52 }} />
                ) : null}
              </React.Fragment>
            ))}
          </View>
        </View>
      ))}

      <View style={{ gap: spacing.sm }}>
        <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 14 }}>
          {t.session}
        </Text>
        <View
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
          }}
        >
          <AccountRow
            title={t.logout}
            description={t.logoutDescription}
            icon="logout"
            tone="danger"
            theme={theme}
            onPress={confirmLogout}
          />
        </View>
      </View>

      <Text
        style={{
          color: theme.muted,
          textAlign: "center",
          fontFamily: fontFamily.regular,
          fontSize: 12,
          marginTop: spacing.xs,
        }}
      >
        {t.footer} {appVersion}
      </Text>
    </Screen>
  );
}

function AccountRow({
  title,
  description,
  icon,
  theme,
  onPress,
  badge,
  tone = "default",
}: {
  title: string;
  description: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  theme: ThemeTokens;
  onPress: () => void;
  badge?: string;
  tone?: "default" | "danger";
}) {
  const foreground = tone === "danger" ? theme.error : theme.text;
  const label = badge ? `${title}, ${badge}` : `${title}. ${description}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 68,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        opacity: pressed ? 0.72 : 1,
      })}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: radius.sm,
          backgroundColor: tone === "danger" ? theme.semantic.error.background : theme.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <MaterialCommunityIcons name={icon} size={21} color={foreground} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ color: foreground, fontFamily: fontFamily.medium, fontSize: 15 }}>
          {title}
        </Text>
        <Text style={{ color: theme.muted, fontFamily: fontFamily.regular, fontSize: 12 }}>
          {description}
        </Text>
      </View>
      {badge ? (
        <Badge label={badge} theme={theme} tone="information" />
      ) : (
        <MaterialCommunityIcons name="chevron-right" size={22} color={theme.muted} />
      )}
    </Pressable>
  );
}

function OptionChip({
  label,
  selected,
  theme,
  onPress,
}: {
  label: string;
  selected: boolean;
  theme: ThemeTokens;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 48,
        borderWidth: 1,
        borderColor: selected ? theme.selection.foreground : theme.border,
        borderRadius: radius.sm,
        backgroundColor: selected ? theme.selection.background : theme.surface,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: spacing.sm,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Text
        style={{
          color: selected ? theme.selection.foreground : theme.text,
          fontFamily: fontFamily.medium,
          fontSize: 14,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function ProfileRow({ label, value, theme }: { label: string; value: string; theme: ThemeTokens }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.md }}>
      <Text style={{ color: theme.muted, fontFamily: fontFamily.regular, fontSize: 13 }}>{label}</Text>
      <Text
        style={{
          color: theme.text,
          fontFamily: fontFamily.medium,
          fontSize: 13,
          flexShrink: 1,
          textAlign: "right",
        }}
      >
        {value}
      </Text>
    </View>
  );
}
