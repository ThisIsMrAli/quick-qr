// To support: system="express" scale="medium" color="light"
// import these spectrum web components modules:
import "@spectrum-web-components/theme/express/scale-medium.js";
import "@spectrum-web-components/theme/express/theme-light.js";

// To learn more about using "swc-react" visit:
// https://opensource.adobe.com/spectrum-web-components/using-swc-react/
import { Button } from "@swc-react/button";
import { Textfield } from "@swc-react/textfield";
import { Theme } from "@swc-react/theme";
import React, { useEffect, useRef, useState } from "react";
import { DocumentSandboxApi } from "../../models/DocumentSandboxApi";
import "./App.css";

import { AddOnSDKAPI } from "https://new.express.adobe.com/static/add-on-sdk/sdk.js";
import QRCodeStyling from "qr-code-styling";

const QRPreview: React.FC<{ url: string; onCanvas: (canvas: HTMLCanvasElement) => void }> = ({ url, onCanvas }) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current || !url) return;

        const qr = new QRCodeStyling({
            width: 256,
            height: 256,
            type: "canvas",
            data: url,
            dotsOptions: {
                color: "#000000",
                type: "rounded"
            },
            backgroundOptions: {
                color: "#ffffff"
            }
        });

        // Clear previous QR
        containerRef.current.innerHTML = "";
        qr.append(containerRef.current);

        // Pass canvas back to parent
        const canvas = containerRef.current.querySelector("canvas") as HTMLCanvasElement;
        if (canvas) {
            onCanvas(canvas);
        }
    }, [url, onCanvas]);

    return <div ref={containerRef} style={{ display: "flex", justifyContent: "center" }} />;
};

const App = ({ addOnUISdk, sandboxProxy }: { addOnUISdk: AddOnSDKAPI; sandboxProxy: DocumentSandboxApi }) => {
    const [url, setUrl] = useState("https://uxplugins.com");
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    async function handleInsert() {
        if (!canvasRef.current) return;

        // Convert canvas to Blob (browser API available in UI iframe)
        const blob = await new Promise<Blob | null>((resolve) => {
            canvasRef.current!.toBlob((b) => resolve(b), "image/png");
        });

        if (!blob) return;

        // Pass blob to sandbox for insertion
        await sandboxProxy.insertQRCode(blob);
    }

    function handleCanvasChange(canvas: HTMLCanvasElement) {
        canvasRef.current = canvas;
    }

    return (
        <Theme system="express" scale="medium" color="light">
            <div className="container" style={{ padding: "16px" }}>
                <div style={{ marginBottom: "16px" }}>
                    <label htmlFor="url-input" style={{ display: "block", marginBottom: "8px", fontSize: "14px" }}>
                        URL to encode
                    </label>
                    <Textfield
                        id="url-input"
                        value={url}
                        onChange={(e: any) => setUrl(e.target.value)}
                        style={{ width: "100%" }}
                    />
                </div>

                <div style={{ marginBottom: "16px", border: "1px solid #e1e1e1", borderRadius: "8px", padding: "16px" }}>
                    <QRPreview url={url} onCanvas={handleCanvasChange} />
                </div>

                <Button size="m" onClick={handleInsert} style={{ width: "100%" }}>
                    Insert QR Code
                </Button>
            </div>
        </Theme>
    );
};

export default App;
