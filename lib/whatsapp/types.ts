
export type WhatsAppMember = {
  id: string;
  full_name: string;
  phone_number: string | null;
  role: string;
  approval_status: string;
};

export type WhatsAppRecipient = WhatsAppMember & {
  whatsappNumber: string;
  whatsappUrl: string;
};
