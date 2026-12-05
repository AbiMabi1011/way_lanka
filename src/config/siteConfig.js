export const siteConfig = {
  brandName: 'WayLanka',
  tagline: 'Explore Sri Lanka',
  email: import.meta.env.VITE_CONTACT_EMAIL || 'hello@waylanka.lk',
  phoneDisplay: import.meta.env.VITE_PHONE_DISPLAY || '+94 11 000 0000',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '94770000000',
  officeAddress: import.meta.env.VITE_OFFICE_ADDRESS || 'Colombo, Sri Lanka',
  web3FormsKey: import.meta.env.VITE_WEB3FORMS_KEY || '',
  socials: {
    instagram: import.meta.env.VITE_INSTAGRAM_URL || 'https://instagram.com',
    facebook: import.meta.env.VITE_FACEBOOK_URL || 'https://facebook.com',
    youtube: import.meta.env.VITE_YOUTUBE_URL || 'https://youtube.com',
    website: import.meta.env.VITE_WEBSITE_URL || 'https://waylanka.lk',
  },
};

export function buildWhatsAppUrl(message) {
  const cleanNumber = siteConfig.whatsappNumber.replace(/[^\d]/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}
