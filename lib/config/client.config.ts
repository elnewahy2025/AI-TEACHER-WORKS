export type ClientConfig = {
  clientName: string;
  logoUrl: string;
  locale: "ar";
  colors: {
    ink: string;
    paper: string;
    teal: string;
    gold: string;
    muted: string;
    line: string;
  };
  enabledModules: string[];
  defaultSpendingCapMicros: number;
};

export const clientConfig: ClientConfig = {
  clientName: "مركز المعلم الذكي",
  logoUrl: "",
  locale: "ar",
  colors: {
    ink: "#0F1B33",
    paper: "#F3EEE3",
    teal: "#0F766E",
    gold: "#E0A93B",
    muted: "#586178",
    line: "#E4DCCB",
  },
  enabledModules: ["lessons", "templates", "plans", "images", "videos", "games", "exams"],
  defaultSpendingCapMicros: 20_000_000,
};
