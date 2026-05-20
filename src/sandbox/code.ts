import addOnSandboxSdk from "add-on-sdk-document-sandbox";
import { editor } from "express-document-sdk";
import { DocumentSandboxApi } from "../models/DocumentSandboxApi";

// Get the document sandbox runtime.
const { runtime } = addOnSandboxSdk.instance;

function start(): void {
  // APIs to be exposed to the UI runtime
  const sandboxApi: DocumentSandboxApi = {
    insertQRCode: async (uint8Array: Uint8Array) => {
      // Create a Blob from the Uint8Array
      const blob = new Blob([uint8Array], { type: "image/png" });
      // Load the bitmap image from the Blob
      const bitmapImage = await editor.loadBitmapImage(blob);

      // Queue an async edit to create the image container
      editor.queueAsyncEdit(() => {
        // Create image container from bitmap
        const mediaContainer = editor.createImageContainer(bitmapImage, {
          initialSize: { width: 256, height: 256 }
        });

        // Add to the current insertion parent
        const insertionParent = editor.context.insertionParent;
        if (insertionParent) {
          insertionParent.children.append(mediaContainer);
        }
      });
    },
  };

  // Expose `sandboxApi` to the UI runtime.
  runtime.exposeApi(sandboxApi);
}

start();
