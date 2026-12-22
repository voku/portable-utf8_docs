export interface LibraryStats {
  downloads: number | null;
  stars: number | null;
  forks: number | null;
  watchers: number | null;
  openIssues: number | null;
  version: string | null;
}

export interface CodeExample {
  id: string;
  name: string;
  method: string;
  input: string;
  description: string;
  phpCode: string;
  nativePhpCode: string;
  nativeOutput: string | number;
  portableOutput: string | number;
  explanation: string;
}

export interface ApiMethod {
  name: string;
  signature: string;
  description: string;
  category: 'clean' | 'measure' | 'transform' | 'inspect';
  example: string;
}
