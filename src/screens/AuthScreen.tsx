import React, { useState } from "react";
import { Image, Text, View } from "react-native";
import { ActionButton, Badge, Field, Muted, Panel, Screen } from "../components/Ui";
import { fontFamily, radius, spacing, ThemeTokens } from "../theme/tokens";
import { DEMO_LOGIN_OTP } from "../simulation/types";

export function AuthScreen({
  theme,
  loading,
  error,
  onVerify,
}: {
  theme: ThemeTokens;
  loading: boolean;
  error: string;
  onVerify: (phone: string, otp: string) => void;
}) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [localError, setLocalError] = useState("");

  const sendDemoCode = () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setLocalError("Enter a 10-digit demo phone number.");
      return;
    }
    setLocalError("");
    setStep("otp");
  };

  return (
    <Screen theme={theme} contentStyle={{ flexGrow: 1, justifyContent: "center", paddingVertical: 28 }}>
      <View style={{ alignItems: "center", gap: 12, marginBottom: 20 }}>
        <Image
          source={require("../../assets/brand/laso-logo.png")}
          resizeMode="contain"
          accessibilityLabel="LaSO logo"
          style={{ width: 184, height: 74 }}
        />
        <Badge label="Driver platform" theme={theme} tone="information" />
      </View>
      <Panel theme={theme} style={{ padding: 22, gap: 15 }}>
        <Text style={{ color: theme.text, fontSize: 24, fontFamily: fontFamily.bold }}>
          {step === "phone" ? "Welcome, driver" : "Verify your number"}
        </Text>
        <Muted theme={theme}>
          {step === "phone"
            ? "Enter your mobile number to continue."
            : `Use the presentation verification code ${DEMO_LOGIN_OTP}. No SMS is sent.`}
        </Muted>
        {step === "phone" ? (
          <>
            <Field
              label="Mobile number"
              theme={theme}
              value={phone}
              onChangeText={(value) => {
                setPhone(value);
                setLocalError("");
              }}
              placeholder="10-digit number"
              keyboardType="phone-pad"
              maxLength={14}
            />
            <View
              style={{
                backgroundColor: `${theme.primary}36`,
                padding: spacing.md,
                borderRadius: radius.sm,
                gap: 4,
              }}
            >
              <Text style={{ fontFamily: fontFamily.bold, color: theme.navy, fontSize: 13 }}>
                PRESENTATION AUTHENTICATION
              </Text>
              <Text style={{ fontFamily: fontFamily.regular, color: theme.navy, fontSize: 12, lineHeight: 18 }}>
                No phone number leaves this device. This verification is local and does not authenticate a real account.
              </Text>
            </View>
            <ActionButton label="Continue" icon="arrow-right" theme={theme} onPress={sendDemoCode} loading={loading} />
          </>
        ) : (
          <>
            <Field
              label="Verification code"
              theme={theme}
              value={otp}
              onChangeText={(value) => {
                setOtp(value.replace(/\D/g, "").slice(0, 4));
                setLocalError("");
              }}
              placeholder="4-digit verification code"
              keyboardType="number-pad"
              maxLength={4}
            />
            <ActionButton
              label="Verify and continue"
              icon="shield-check-outline"
              theme={theme}
              onPress={() => onVerify(phone, otp)}
              loading={loading}
            />
            <ActionButton
              label="Change number"
              variant="outline"
              theme={theme}
              onPress={() => {
                setStep("phone");
                setOtp("");
                setLocalError("");
              }}
            />
          </>
        )}
        {localError || error ? (
          <Text accessibilityRole="alert" style={{ color: theme.error, fontFamily: fontFamily.medium, fontSize: 13 }}>
            {localError || error}
          </Text>
        ) : null}
      </Panel>
      <Text style={{ color: theme.muted, textAlign: "center", marginTop: 16, fontFamily: fontFamily.regular, fontSize: 12 }}>
        LaSO Driver 1.0.0 · Standalone presentation app
      </Text>
    </Screen>
  );
}
