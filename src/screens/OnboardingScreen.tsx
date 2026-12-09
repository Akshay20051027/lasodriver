import React, { useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { ActionButton, Badge, Field, Heading, Muted, Panel } from "../components/Ui";
import { fontFamily, spacing, ThemeTokens } from "../theme/tokens";
import { DocumentKey, DriverProfile, RegistrationStatus, VehicleCategory } from "../simulation/types";

const documents: Array<{ key: DocumentKey; label: string; sample: string }> = [
  { key: "profilePhoto", label: "Profile photograph", sample: "Demo portrait preview" },
  { key: "drivingLicence", label: "Driving licence", sample: "DL-DEMO ·••0426" },
  { key: "aadhaar", label: "Aadhaar", sample: "XXXX · XXXX · 1234" },
  { key: "pan", label: "PAN", sample: "DEMO · A0000A" },
  { key: "vehicleRC", label: "Vehicle registration certificate", sample: "RC-DEMO · RJ14" },
  { key: "insurance", label: "Vehicle insurance", sample: "POLICY-DEMO · 2026" },
  { key: "vehiclePhotos", label: "Vehicle photographs", sample: "Vehicle preview · 3 sample views" },
];

const categories: VehicleCategory[] = ["Bike", "Auto", "LaSO Mini", "LaSO Sedan"];

const statusDetails: Record<RegistrationStatus, { label: string; tone: "neutral" | "success" | "warning" | "error" }> = {
  in_progress: { label: "In progress", tone: "warning" },
  pending: { label: "Awaiting demo review", tone: "warning" },
  approved: { label: "Approved demo profile", tone: "success" },
  rejected: { label: "Changes requested", tone: "error" },
};

export function OnboardingScreen({
  theme,
  profile,
  loading,
  onBack,
  onSubmit,
  onToggleDocument,
  onReview,
}: {
  theme: ThemeTokens;
  profile: DriverProfile;
  loading: boolean;
  onBack: () => void;
  onSubmit: (updates: Partial<Pick<DriverProfile, "name" | "city" | "vehicleCategory" | "vehicleModel" | "registrationNumber">>, previews: DriverProfile["documents"]) => void;
  onToggleDocument: (key: DocumentKey, present: boolean) => void;
  onReview: (status: Extract<RegistrationStatus, "approved" | "rejected">) => void;
}) {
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
        title="Driver onboarding"
        subtitle="Complete the sample profile. Nothing is uploaded or verified by a real service."
        theme={theme}
        action={<ActionButton label="Back" icon="arrow-left" variant="outline" compact theme={theme} onPress={onBack} />}
      />
      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 14 }}>No device permissions needed</Text>
        <Muted theme={theme}>This offline demo does not access location, contacts, camera, SMS, or push notifications. The map and document previews are illustrative.</Muted>
      </Panel>
      <Panel theme={theme}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 16 }}>Onboarding progress</Text>
          <Badge label={status.label} theme={theme} tone={status.tone} />
        </View>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 25 }}>
          {completeCount}/7 <Text style={{ color: theme.muted, fontFamily: fontFamily.medium, fontSize: 14 }}>sample previews</Text>
        </Text>
        <View style={{ height: 8, backgroundColor: theme.border, borderRadius: 10, overflow: "hidden" }}>
          <View style={{ width: `${(completeCount / 7) * 100}%`, height: "100%", backgroundColor: theme.success }} />
        </View>
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>Personal details</Text>
        <Muted theme={theme}>Phone ending {profile.phoneSuffix} · Demo profile only</Muted>
        <Field label="Driver name" value={name} onChangeText={setName} theme={theme} placeholder="Driver name" />
        <Field label="City" value={city} onChangeText={setCity} theme={theme} placeholder="Jaipur" />
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>Identity and vehicle sample previews</Text>
        <Muted theme={theme}>Use only built-in sample cards. Do not enter real identity documents.</Muted>
        {documents.map((document) => (
          <View
            key={document.key}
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
              <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>{document.label}</Text>
              {previews[document.key] ? (
                <Text style={{ color: theme.success, fontFamily: fontFamily.bold, fontSize: 11 }}>
                  SAMPLE PREVIEW · {document.sample}
                </Text>
              ) : (
                <Text style={{ color: theme.muted, fontFamily: fontFamily.regular, fontSize: 11 }}>No demo preview attached</Text>
              )}
            </View>
            <ActionButton
              label={previews[document.key] ? "Remove" : "Add sample"}
              compact
              variant={previews[document.key] ? "outline" : "dark"}
              theme={theme}
              onPress={() => togglePreview(document.key)}
            />
          </View>
        ))}
      </Panel>

      <Panel theme={theme}>
        <Text style={{ color: theme.text, fontFamily: fontFamily.bold, fontSize: 17 }}>Vehicle details</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {categories.map((category) => (
            <ActionButton
              key={category}
              label={category}
              compact
              variant={vehicleCategory === category ? "primary" : "outline"}
              theme={theme}
              onPress={() => setVehicleCategory(category)}
            />
          ))}
        </View>
        <Field label="Vehicle model" value={vehicleModel} onChangeText={setVehicleModel} theme={theme} placeholder="Vehicle model" />
        <Field label="Registration number" value={registrationNumber} onChangeText={setRegistrationNumber} theme={theme} placeholder="RJ-14-XXXX" />
        <View style={{ backgroundColor: theme.background, borderRadius: 12, padding: 13, gap: 4 }}>
          <Text style={{ color: theme.text, fontFamily: fontFamily.medium, fontSize: 13 }}>Banking sample</Text>
          <Text style={{ color: theme.muted, fontFamily: fontFamily.regular, fontSize: 12 }}>
            Demo account · ending {profile.bankAccountLastFour} · no bank connection
          </Text>
        </View>
        <ActionButton
          label={profile.registrationStatus === "rejected" ? "Resubmit demo registration" : "Submit for simulated review"}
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
        {profile.registrationStatus === "pending" ? (
          <>
            <Muted theme={theme}>Developer review controls simulate both outcomes.</Muted>
            <ActionButton label="Simulate approval" icon="check-circle-outline" theme={theme} onPress={() => onReview("approved")} loading={loading} />
            <ActionButton label="Simulate rejection" icon="alert-circle-outline" variant="outline" theme={theme} onPress={() => onReview("rejected")} loading={loading} />
          </>
        ) : null}
        {profile.registrationStatus === "rejected" && profile.verificationReason ? (
          <Text style={{ color: theme.error, fontFamily: fontFamily.medium, fontSize: 12 }}>
            {profile.verificationReason}
          </Text>
        ) : null}
      </Panel>
      <Text style={{ color: theme.muted, textAlign: "center", fontFamily: fontFamily.regular, fontSize: 11 }}>
        All document previews are generated demo labels. No real images or identity data are collected.
      </Text>
    </ScrollView>
  );
}
