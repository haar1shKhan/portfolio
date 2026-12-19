// WhatsApp deep link. An empty message opens a blank chat (the "Hire Me" button).
export const whatsappLink = (site, message = site?.whatsappMessage) =>
  message ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}` : `https://wa.me/${site?.whatsapp}`;
