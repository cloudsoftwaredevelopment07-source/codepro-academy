declare module "@digitalbazaar/ed25519-multikey" {
  export interface MultikeyKeyPair {
    id: string;
    controller: string;
    type: string;
    publicKeyMultibase: string;
    secretKeyMultibase?: string;
    signer: () => {
      id: string;
      algorithm: string;
      sign: (input: { data: Uint8Array }) => Promise<Uint8Array>;
    };
    verifier: () => {
      id: string;
      algorithm: string;
      verify: (input: { data: Uint8Array; signature: Uint8Array }) => Promise<boolean>;
    };
    export: (opts?: {
      publicKey?: boolean;
      secretKey?: boolean;
      includeContext?: boolean;
    }) => Promise<Record<string, unknown>>;
  }

  export function generate(options?: {
    id?: string;
    controller?: string;
    seed?: Uint8Array;
  }): Promise<MultikeyKeyPair>;

  export function from(key: Record<string, unknown>): Promise<MultikeyKeyPair>;
}

declare module "@digitalbazaar/eddsa-rdfc-2022-cryptosuite" {
  export const cryptosuite: Record<string, unknown>;
}

declare module "@digitalbazaar/data-integrity" {
  export class DataIntegrityProof {
    constructor(options: {
      signer?: ReturnType<import("@digitalbazaar/ed25519-multikey").MultikeyKeyPair["signer"]>;
      cryptosuite: Record<string, unknown>;
      date?: string;
    });
  }
}

declare module "jsonld-signatures" {
  export interface DocumentLoaderResult {
    contextUrl: string | null;
    documentUrl: string;
    document: Record<string, unknown>;
  }

  export type DocumentLoader = (url: string) => Promise<DocumentLoaderResult>;

  export namespace purposes {
    export class AssertionProofPurpose {
      constructor(options?: Record<string, unknown>);
    }
  }

  export function sign(
    document: Record<string, unknown>,
    options: {
      suite: unknown;
      purpose: unknown;
      documentLoader: DocumentLoader;
    },
  ): Promise<Record<string, unknown>>;

  export function verify(
    document: Record<string, unknown>,
    options: {
      suite: unknown;
      purpose: unknown;
      documentLoader: DocumentLoader;
    },
  ): Promise<{
    verified: boolean;
    results?: unknown[];
    error?: unknown;
  }>;
}
