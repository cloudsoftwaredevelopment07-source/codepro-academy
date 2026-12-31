declare module "jsonld-signatures" {
  export type DocumentLoader = (url: string) => Promise<{
    contextUrl?: string | null;
    document: unknown;
    documentUrl: string;
  }>;

  export interface ProofPurpose {
    readonly name: string;
  }

  export const purposes: {
    AssertionProofPurpose: new () => ProofPurpose;
  };

  export function sign(
    document: Record<string, unknown>,
    options: {
      suite: unknown;
      purpose: ProofPurpose;
      documentLoader: DocumentLoader;
    },
  ): Promise<Record<string, unknown>>;

  export function verify(
    document: Record<string, unknown>,
    options: {
      suite: unknown;
      purpose: ProofPurpose;
      documentLoader: DocumentLoader;
    },
  ): Promise<{ verified: boolean; error?: { message?: string } }>;

  const jsigs: {
    purposes: typeof purposes;
    sign: typeof sign;
    verify: typeof verify;
  };

  export default jsigs;
}

declare module "@digitalbazaar/eddsa-rdfc-2022-cryptosuite" {
  export const cryptosuite: unknown;
}

declare module "@digitalbazaar/data-integrity" {
  export class DataIntegrityProof {
    constructor(options: { signer?: unknown; cryptosuite: unknown; date?: string });
  }
}

declare module "@digitalbazaar/ed25519-multikey" {
  export interface MultikeyPair {
    id?: string;
    controller?: string;
    publicKeyMultibase: string;
    secretKeyMultibase?: string;
    signer: () => unknown;
    verifier: () => unknown;
    export: (options?: {
      publicKey?: boolean;
      secretKey?: boolean;
      includeContext?: boolean;
    }) => Promise<Record<string, unknown>>;
  }

  export function generate(options?: {
    id?: string;
    controller?: string;
    seed?: Uint8Array;
  }): Promise<MultikeyPair>;

  export function from(options: Record<string, unknown>): Promise<MultikeyPair>;
}
