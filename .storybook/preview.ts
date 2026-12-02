import type { Preview } from "@storybook/nextjs-vite";
import "../src/app/globals.css";

// The customer app is phone-first, so every story opens in a phone-sized frame.
const preview: Preview = {
  parameters: {
    layout: "centered",
    viewport: { defaultViewport: "mobile1" },
    backgrounds: { default: "app", values: [{ name: "app", value: "#F5F5F7" }] },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
  },
};

export default preview;
