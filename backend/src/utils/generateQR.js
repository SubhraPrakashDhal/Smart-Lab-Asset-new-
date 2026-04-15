import QRCode from "qrcode";

export const generateQR = async (assetId) => {

    const qrData = `http://localhost:5000/asset/${assetId}`;

    const qrImage = await QRCode.toDataURL(qrData);

    return qrImage;
};