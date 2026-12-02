import QRCode from "qrcode";

export async function qrSvg(value: string, width = 300) {
  return QRCode.toString(value, {
    type: "svg",
    margin: 1,
    width,
    errorCorrectionLevel: "M",
    color: { dark: "#0b0e12", light: "#ffffff" },
  });
}
