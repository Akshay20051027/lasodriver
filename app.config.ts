import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "LaSO Driver",
  slug: "lasso-driver",
  version: "1.0.0",
  scheme: "lasso-driver",
  orientation: "portrait",
  icon: "./assets/icons/driver-icon.png",
  assetBundlePatterns: ["assets/**/*"],
  ios: {
    bundleIdentifier: "com.laso.driver",
    supportsTablet: true,
  },
  android: {
    package: "com.laso.driver",
    versionCode: 1,
    blockedPermissions: [
      "android.permission.ACCESS_COARSE_LOCATION",
      "android.permission.ACCESS_FINE_LOCATION",
      "android.permission.POST_NOTIFICATIONS",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.VIBRATE",
    ],
    adaptiveIcon: {
      foregroundImage: "./assets/icons/driver-adaptive-icon.png",
      backgroundColor: "#0B2B57",
    },
  },
  plugins: [
    "expo-font",
    "expo-asset",
    "./plugins/withReleaseSigning",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#0B2B57",
        image: "./assets/icons/driver-splash-icon.png",
        imageWidth: 180,
        resizeMode: "contain",
      },
    ],
    [
      "expo-build-properties",
      {
        android: {
          compileSdkVersion: 35,
          targetSdkVersion: 35,
          minSdkVersion: 24,
          buildToolsVersion: "35.0.0",
          kotlinVersion: "2.0.21",
          enableProguardInReleaseBuilds: true,
        },
        ios: {
          deploymentTarget: "15.1",
        },
      },
    ],
  ],
  extra: {
    appRole: "driver",
    simulationMode: true,
  },
  updates: {
    enabled: false,
  },
};

export default config;
