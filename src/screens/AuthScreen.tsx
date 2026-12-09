import React, { useState } from "react";
import { Image, View } from "react-native";
import { LocalizedText as Text } from "../components/LocalizedText";
import { ActionButton, Badge, Field, Muted, Panel, Screen } from "../components/Ui";
import { fontFamily, radius, spacing, ThemeTokens } from "../theme/tokens";
import { DEMO_LOGIN_OTP } from "../simulation/types";
import Constants from "expo-constants";
import { useLocalization } from "../localization";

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
  const { t } = useLocalization();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [localError, setLocalError] = useState("");

  const sendDemoCode = () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setLocalError(t("errors.invalidPhone"));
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
        <Badge label={t("auth.driverPlatform")} theme={theme} tone="information" />
      </View>
      <Panel theme={theme} style={{ padding: 22, gap: 15 }}>
        <Text style={{ color: theme.text, fontSize: 24, fontFamily: fontFamily.bold }}>
          {step === "phone" ? t("auth.welcome") : t("auth.verifyNumber")}
        </Text>
        <Muted theme={theme}>
          {step === "phone"
            ? t("auth.phonePrompt")
            : t("auth.otpPrompt", { code: DEMO_LOGIN_OTP })}
        </Muted>
        {step === "phone" ? (
          <>
            <Field
              label={t("auth.mobileNumber")}
              theme={theme}
              value={phone}
              onChangeText={(value) => {
                setPhone(value);
                setLocalError("");
              }}
              placeholder={t("auth.phonePlaceholder")}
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
                {t("auth.localSignIn")}
              </Text>
              <Text style={{ fontFamily: fontFamily.regular, color: theme.navy, fontSize: 12, lineHeight: 18 }}>
                {t("auth.noPhoneSent")}
              </Text>
            </View>
            <ActionButton label={t("auth.continue")} icon="arrow-right" theme={theme} onPress={sendDemoCode} loading={loading} />
          </>
        ) : (
          <>
            <Field
              label={t("auth.verificationCode")}
              theme={theme}
              value={otp}
              onChangeText={(value) => {
                setOtp(value.replace(/\D/g, "").slice(0, 4));
                setLocalError("");
              }}
              placeholder={t("auth.otpPlaceholder")}
              keyboardType="number-pad"
              maxLength={4}
            />
            <ActionButton
              label={t("auth.verifyContinue")}
              icon="shield-check-outline"
              theme={theme}
              onPress={() => onVerify(phone, otp)}
              loading={loading}
            />
            <ActionButton
              label={t("auth.changeNumber")}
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
        {t("auth.footer", { version: Constants.expoConfig?.version ?? "1.0.0" })}
      </Text>
    </Screen>
  );
}
