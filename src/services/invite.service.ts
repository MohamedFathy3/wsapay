// src/services/invite.service.ts
import { BaseService } from "./base.service";

/** POST /api/invite-form — نفس قواعد UserRequest في الباك */
export interface InviteUserData {
  name: string;
  email: string;
  phone?: string;
  permission: string;
}

class InviteService extends BaseService {
  protected readonly serviceName = "InviteService";

  /** ✉️ دعوة مستخدم مفوّض */
  inviteUser(data: InviteUserData): Promise<unknown> {
    const phone = data.phone?.trim();
    const payload = {
      name: data.name.trim(),
      email: data.email.trim(),
      permission: data.permission,
      ...(phone ? { phone } : {}),
    };
    return this.request("inviting user", (http) => http.post("/invite-form", payload));
  }
}

export const inviteService = new InviteService();
