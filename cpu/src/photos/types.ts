export type PhotoSpec = {
  readonly id: string;
  /** A Wikimedia Commons file title, e.g. "File:Silicon wafer.jpg". */
  readonly file: string;
  readonly alt: string;
  readonly caption: string;
};

export type PhotoMeta = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  author: string;
  license: string;
  licenseUrl: string | null;
  sourceUrl: string;
};
