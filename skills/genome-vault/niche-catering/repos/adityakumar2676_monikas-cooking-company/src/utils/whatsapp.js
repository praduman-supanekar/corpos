const WHATSAPP_NUMBER = "918700055807";

export const sendToWhatsApp = (message) => {
    if (!message) return;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
};
