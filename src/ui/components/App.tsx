// To support: system="express" scale="medium" color="light"
// import these spectrum web components modules:
import "@spectrum-web-components/theme/express/scale-medium.js";
import "@spectrum-web-components/theme/express/theme-light.js";

import { Button } from "@swc-react/button";
import { Textfield } from "@swc-react/textfield";
import { Theme } from "@swc-react/theme";
import React, { useEffect, useRef, useState } from "react";
import QRCodeStyling from "qr-code-styling";
import { AddOnSDKAPI } from "https://new.express.adobe.com/static/add-on-sdk/sdk.js";
import { DocumentSandboxApi } from "../../models/DocumentSandboxApi";
import "./App.css";

// One QR instance at module level — updated via qrCode.update() on each URL change.
const qrCode = new QRCodeStyling({
  width: 256,
  height: 256,
  type: "canvas",
  data: "https://example.com",
  dotsOptions: { color: "#000000", type: "rounded" },
  backgroundOptions: { color: "#ffffff" },
  cornersSquareOptions: { type: "extra-rounded" },
});

const QRPreview: React.FC<{
  url: string;
  onCanvas: (canvas: HTMLCanvasElement) => void;
}> = ({ url, onCanvas }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !url) return;

    qrCode.update({ data: url });
    containerRef.current.innerHTML = "";
    qrCode.append(containerRef.current);

    const canvas = containerRef.current.querySelector("canvas");
    if (canvas) {
      canvas.style.maxWidth = "100%";
      canvas.style.height = "auto";
      onCanvas(canvas as HTMLCanvasElement);
    }
  }, [url, onCanvas]);

  return <div ref={containerRef} className="qr-preview-host" />;
};

const App = ({
  addOnUISdk,
  sandboxProxy,
}: {
  addOnUISdk: AddOnSDKAPI;
  sandboxProxy: DocumentSandboxApi;
}) => {
  const [url, setUrl] = useState("https://example.com");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isInserting, setIsInserting] = useState(false);

  async function handleInsert() {
    if (!canvasRef.current) return;
    setIsInserting(true);
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob(resolve, "image/png")
      );
      if (!blob) return;

      const uint8Array = new Uint8Array(await blob.arrayBuffer());
      await sandboxProxy.insertQRCode(uint8Array);
    } finally {
      setIsInserting(false);
    }
  }

  return (
    <Theme system="express" scale="medium" color="light">
      <div style={{ padding: "16px" }}>
        <div style={{ marginBottom: "16px" }}>
          <label
            htmlFor="url-input"
            style={{ display: "block", marginBottom: "8px", fontSize: "14px" }}
          >
            URL or text to encode
          </label>
          <Textfield
            id="url-input"
            value={url}
            placeholder="https://example.com"
            onInput={(e: React.FormEvent<any>) =>
              setUrl((e.target as HTMLInputElement).value)
            }
            style={{ width: "100%" }}
          />
        </div>
        <div className="qr-preview-box">
          <QRPreview url={url} onCanvas={(c) => (canvasRef.current = c)} />
        </div>
        <Button
          size="m"
          onClick={handleInsert}
          disabled={isInserting}
          style={{ width: "100%" }}
        >
          {isInserting ? "Inserting…" : "Insert QR Code"}
        </Button>
      </div>
    </Theme>
  );
};

export default App;
