// Tek yerden düzenlenen ofis bilgileri.
// TODO(kullanıcı): Gerçek WhatsApp numarası ve e-posta gelince değiştir.
// `isPlaceholder: true` olduğu sürece sitede "örnek bilgi" notu görünür ve JSON-LD'ye eklenmez.
export const contact = {
  isPlaceholder: true,
  // Uluslararası format, sadece rakam (wa.me bunu ister)
  whatsapp: '900000000000',
  whatsappDisplay: '+90 000 000 00 00',
  email: 'hello@villora.example',
};

export const brand = {
  name: 'VİLLORA',
  // Arama motorları ve ekran okuyucular için düz yazım
  plainName: 'Villora',
};

export function whatsappLink(message: string) {
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function mailtoLink(subject: string, body = '') {
  const q = new URLSearchParams({ subject, body }).toString().replace(/\+/g, '%20');
  return `mailto:${contact.email}?${q}`;
}
