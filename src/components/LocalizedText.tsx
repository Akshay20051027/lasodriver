import React from "react";
import {
  Text as NativeText,
  TextInput as NativeTextInput,
  TextInputProps,
  TextProps,
} from "react-native";
import { useLocalization } from "../localization";

const tibetanTextStyle = {
  fontFamily: "LassoNotoSerifTibetan",
  includeFontPadding: false,
} as const;

export function LocalizedText({ style, ...props }: TextProps) {
  const { language } = useLocalization();
  return (
    <NativeText
      {...props}
      style={[style, language === "dz" ? tibetanTextStyle : undefined]}
    />
  );
}

export function LocalizedTextInput({ style, ...props }: TextInputProps) {
  const { language } = useLocalization();
  return (
    <NativeTextInput
      {...props}
      style={[style, language === "dz" ? tibetanTextStyle : undefined]}
    />
  );
}
