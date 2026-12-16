// src/services/contact.service.ts
import { BaseService } from "./base.service";

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

class ContactService extends BaseService {
  protected readonly serviceName = "ContactService";

  /** إرسال رسالة تواصل — POST /api/contact */
  sendMessage(data: ContactFormData): Promise<ContactFormData> {
    return this.request("sending contact message", (http) =>
      http.post<ContactFormData>("/contact", data),
    );
  }
}

export const contactService = new ContactService();
