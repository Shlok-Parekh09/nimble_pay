export const demoTopUpBanks = [
  { id: "citi", name: "Citibank", imageWidth: 56, imageHeight: 38 },
  { id: "boa", name: "Bank of America", imageWidth: 80, imageHeight: 36 },
  { id: "usbank", name: "U.S. Bank", imageWidth: 29, imageHeight: 33 },
] as const;

export type DemoTopUpBank = (typeof demoTopUpBanks)[number]["id"];
