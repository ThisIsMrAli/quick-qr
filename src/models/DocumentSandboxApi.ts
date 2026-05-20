// This interface declares all the APIs that the document sandbox runtime ( i.e. code.ts ) exposes to the UI/iframe runtime
export interface DocumentSandboxApi {
  insertQRCode(uint8Array: Uint8Array): Promise<void>;
}
