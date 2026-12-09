import React, { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { LocalizedText as Text } from "../components/LocalizedText";
import { ActionButton, Badge, Field, Heading, Muted, Panel } from "../components/Ui";
import { fontFamily, spacing, ThemeTokens } from "../theme/tokens";
import { DocumentKey, DriverProfile, RegistrationStatus, VehicleCategory } from "../simulation/types";
import { useLocalization } from "../localization";

const documents: DocumentKey[] = [
  "profilePhoto",
  "drivingLicence",
  "aadhaar",
  "pan",
  "vehicleRC",
  "insurance",
  "vehiclePhotos",
];

const categories: VehicleCategory[] = ["Bike", "Auto", "LaSO Mini", "LaSO Sedan"];

const statusDetails: Record<RegistrationStatus, { key: "common.status.inProgress" | "common.status.pending" | "common.status.approved" | "common.status.changesRequested"; tone: "neutral" | "success" | "warning" | "error" }> = {
  in_progress: { key: "common.status.inProgress", tone: "warning" },
  pending: { key: "common.status.pending", tone: "warning" },
  approved: { key: "common.status.approved", tone: "success" },
  rejected: { key: "common.status.changesRequested", tone: "error" },
};

export function OnboardingScreen({
  theme,
  profile,
  loading,
  onBack,
  onSubmit,
  onToggleDocument,
}: {
  theme: ThemeTokens;
  profile: DriverProfile;
  loading: boolean;
  onBack: () => void;
  onSubmit: (updates: Partial<Pick<DriverProfile, "name" | "city" | "vehicleCategory" | "vehicleModel" | "registrationNumber">>, previews: DriverProfile["documents"]) => void;
  onToggleDocument: (key: DocumentKey, present: boolean) => void;
}) {
  const { t, formatNumber, vehicleCategory: localizeVehicleCategory } = useLocalization();
  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);
  const [vehicleCategory, setVehicleCategory] = useState(profile.vehicleCategory);
  const [vehicleModel, setVehicleModel] = useState(profile.vehicleModel);
  const [registrationNumber, setRegistrationNumber] = useState(profile.registrationNumber);
  const [previews, setPreviews] = useState(profile.documents);
  const completeCount = useMemo(() => Object.values(previews).filter(Boolean).length, [previews]);
  const status = statusDetails[profile.registrationStatus];

  const togglePreview = (key: DocumentKey) => {
    const updated = { ...previews, [key]: !previews[key] };
    setPreviews(updated);
    onToggleDocument(key, updated[key]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: 36, gap: spacing.md }}
      keyboardShouldPersistTaps="handled"
    >
      <Heading
        title={t("onboarding.title")}
        subtitle={t("onboarding.subtitle")}
        theme={theme}
        action={<ActionButton label={t("common.back")} icon="arrow-left" variant="outline" compact theme={theme} onPress={onBack} />}
      />
      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 14 }}>{t("onboarding.noPermissions")}</Text>
        <Muted theme={theme}>{t("onboarding.offlineNotice")}</Muted>
      </Panel>
      <Panel theme={theme}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>{t("onboarding.progress")}</Text>
          <Badge label={t(status.key)} theme={theme} tone={status.tone} />
        </View>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 25 }}>
          {t("onboarding.previewCount", { count: formatNumber(completeCount) })}
        </Text>
        <View style={{ height: 8, backgroundColor: theme.border, borderRadius: 10, overflow: "hidden" }}>
          <View style={{ width: `${(completeCount / 7) * 100}%`, height: "100%", backgroundColor: theme.success }} />
        </View>
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>{t("onboarding.personalDetails")}</Text>
        <Muted theme={theme}>{t("onboarding.phoneEnding", { digits: profile.phoneSuffix })}</Muted>
        <Field label={t("onboarding.driverName")} value={name} onChangeText={setName} theme={theme} placeholder={t("onboarding.driverName")} />
        <Field label={t("onboarding.city")} value={city} onChangeText={setCity} theme={theme} placeholder={t("onboarding.city")} />
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>{t("onboarding.identityVehicle")}</Text>
        <Muted theme={theme}>{t("onboarding.noRealDocuments")}</Muted>
        {documents.map((key) => (
          <View
            key={key}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              paddingVertical: 9,
              borderTopWidth: 1,
              borderTopColor: theme.border,
            }}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{t(`onboarding.document.${key}`)}</Text>
              {previews[key] ? (
                <Text style={{ color: theme.success, fontFamily: fontFamily.bold, fontSize: 11 }}>
                  {t("onboarding.previewAttached", { label: t(`onboarding.document.${key}`) })}
                </Text>
              ) : (
                <Text style={{ color: theme.muted, fontFamily: fontFamily.regular, fontSize: 11 }}>{t("onboarding.noPreview")}</Text>
              )}
            </View>
            <ActionButton
              label={previews[key] ? t("onboarding.removePreview") : t("onboarding.addPreview")}
              compact
              variant={previews[key] ? "outline" : "dark"}
              theme={theme}
              onPress={() => togglePreview(key)}
            />
          </View>
        ))}
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>{t("onboarding.vehicleDetails")}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {categories.map((category) => (
            <ActionButton
              key={category}
              label={localizeVehicleCategory(category)}
              compact
              variant={vehicleCategory === category ? "primary" : "outline"}
              theme={theme}
              onPress={() => setVehicleCategory(category)}
            />
          ))}
        </View>
        <Field label={t("onboarding.vehicleModel")} value={vehicleModel} onChangeText={setVehicleModel} theme={theme} placeholder={t("onboarding.vehicleModel")} />
        <Field label={t("onboarding.registrationNumber")} value={registrationNumber} onChangeText={setRegistrationNumber} theme={theme} placeholder="RJ-14-XXXX" />
        <View style={{ backgroundColor: theme.background, borderRadius: 12, padding: 13, gap: 4 }}>
          <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{t("onboarding.bankDetails")}</Text>
          <Text style={{ color: theme.muted, fontFamily: fontFamily.regular, fontSize: 12 }}>
            {t("onboarding.accountEnding", { digits: profile.bankAccountLastFour })}
          </Text>
        </View>
        <ActionButton
          label={t(profile.registrationStatus === "rejected" ? "onboarding.resubmit" : "onboarding.submit")}
          icon="file-send-outline"
          theme={theme}
          onPress={() =>
            onSubmit(
              { name, city, vehicleCategory, vehicleModel, registrationNumber },
              previews,
            )
          }
          loading={loading}
        />
        {profile.registrationStatus === "rejected" && profile.verificationReason ? (
          <Text style={{ color: theme.error, fontFamily: fontFamily.medium, fontSize: 12 }}>
            {profile.verificationReason}
          </Text>
        ) : null}
      </Panel>
      <Text style={{ color: theme.muted, textAlign: "center", fontFamily: fontFamily.regular, fontSize: 11 }}>
        {t("onboarding.disclosure")}
      </Text>
    </ScrollView>
  );
}
