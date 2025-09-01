
"use client";

import * as React from "react";
import QRCode from "react-qr-code";
import Barcode from "react-barcode";
import type { Asset } from "@/types";

interface AssetLabelProps {
  asset: Asset;
  logo?: { src: string; width: number; height: number; } | null;
  customText?: string;
  codeType?: "qrcode" | "barcode";
  labelWidth?: number;
  labelHeight?: number;
}

export const AssetLabel = React.forwardRef<HTMLDivElement, AssetLabelProps>(
  (
    {
      asset,
      logo = null,
      customText = "PATRIMÔNIO",
      codeType = "qrcode",
      labelWidth = 50,
      labelHeight = 20,
    },
    ref
  ) => {
    const codeValue = asset.patrimonio || asset.id || "";
    const summary = (asset.descricao || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 3)
      .join(" ");

    const mmToPx = (mm: number) => Math.round(mm * 3.78);

    const containerStyle: React.CSSProperties = {
      width: `${labelWidth}mm`,
      height: `${labelHeight}mm`,
      padding: '2px',
      boxSizing: 'border-box',
      backgroundColor: '#fff',
      color: '#000',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
      alignItems: 'center',
      fontFamily: 'Roboto, sans-serif',
      overflow: 'hidden',
    };
    
    const headerStyle: React.CSSProperties = {
      fontSize: '8px',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      textAlign: 'center',
      width: '100%',
      flexShrink: 0,
    };
    
    const codeContainerStyle: React.CSSProperties = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexGrow: 0,
      marginBottom: '2px',
      width: '100%',
    };

    const maxLogoHeightMm = 10;
    const maxLogoWidthMm = 20; 
    let logoWidthPx = 0;
    let logoHeightPx = 0;
    if (logo && logo.width && logo.height) {
        const aspectRatio = logo.width / logo.height;
        let h = mmToPx(maxLogoHeightMm);
        let w = h * aspectRatio;
        if (w > mmToPx(maxLogoWidthMm)) {
            w = mmToPx(maxLogoWidthMm);
            h = w / aspectRatio;
        }
        logoWidthPx = w;
        logoHeightPx = h;
    }

    const logoStyle: React.CSSProperties = {
      width: logo ? `${logoWidthPx}px` : 'auto',
      height: logo ? `${logoHeightPx}px` : 'auto',
      objectFit: 'contain',
      marginRight: '5px',
      flexShrink: 0,
    };

    const codeSizePx = mmToPx(12);
    
    const footerStyle: React.CSSProperties = {
      width: '100%',
      textAlign: 'center',
      flexShrink: 0,
      padding: '1px 2px',
      overflow: 'hidden',
    };

    const footerTextStyle: React.CSSProperties = {
      fontSize: '10px',
      fontFamily: 'Roboto, monospace',
      fontWeight: 'bold',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      maxWidth: '100%',
    };


    return (
      <div ref={ref} style={containerStyle}>
        <div style={headerStyle}>{customText}</div>

        <div style={codeContainerStyle}>
          {logo && <img src={logo.src} alt="Logo" style={logoStyle} />}
          <div>
            {codeType === 'qrcode' ? (
              <QRCode
                value={codeValue}
                size={codeSizePx}
                level="H"
                fgColor="#000"
                bgColor="#FFF"
                style={{ width: codeSizePx, height: codeSizePx }}
              />
            ) : (
              <Barcode
                value={codeValue}
                renderer="svg"
                height={codeSizePx}
                width={1.5}
                margin={0}
                displayValue={false}
              />
            )}
          </div>
        </div>

        <div style={footerStyle}>
          <div style={footerTextStyle}>
            {codeValue + '-' + summary}
          </div>
        </div>
      </div>
    );
  }
);
AssetLabel.displayName = 'AssetLabel';
