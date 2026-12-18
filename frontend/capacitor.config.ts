import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.akitoolkit.app",
  appName: "AkiToolkit",
  webDir: "dist",
  bundledWebRuntime: false,
  server: {
    // For local dev with a live backend, uncomment and set your machine URL:
    // url: "http://10.0.2.2:5173",
    // cleartext: true
  }
};

export default config;
