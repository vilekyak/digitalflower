export type BackgroundTemplate =
  | {
      id: string;
      name: string;
      kind: "gradient";
      style: React.CSSProperties;
    }
  | {
      id: string;
      name: string;
      kind: "image";
      imageUrl: string; // local /assets/*.png path
    };
