import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "id.ziylabs.momoland",
  appName: "Momo Land",
  webDir: "dist",
  android: {
    allowMixedContent: false,
  },
};

export default config;
