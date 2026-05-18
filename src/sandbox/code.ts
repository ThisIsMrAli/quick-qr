import addOnSandboxSdk from "add-on-sdk-document-sandbox";
import { editor } from "express-document-sdk";
import { DocumentSandboxApi } from "../models/DocumentSandboxApi";

// Get the document sandbox runtime.
const { runtime } = addOnSandboxSdk.instance;

function start(): void {
    // APIs to be exposed to the UI runtime
    // i.e., to the `App.tsx` file of this add-on.
    const sandboxApi: DocumentSandboxApi = {
        insertQRCode: async (blob: Blob) => {
            // Load the bitmap image (async operation)
            const bitmapImage = await editor.loadBitmapImage(blob);

            // Queue the edit since we awaited an async operation
            editor.queueAsyncEdit(() => {
                // Create image container from the bitmap
                const mediaContainer = editor.createImageContainer(bitmapImage);

                // Set initial position
                mediaContainer.translation = { x: 50, y: 50 };

                // Add to document
                const insertionParent = editor.context.insertionParent;
                insertionParent.children.append(mediaContainer);
            });
        }
    };

    // Expose `sandboxApi` to the UI runtime.
    runtime.exposeApi(sandboxApi);
}

start();
