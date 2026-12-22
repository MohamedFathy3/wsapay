// src/services/network.service.ts
import { BaseService } from "./base.service";

/** شبكة الأعضاء (WSA Elite، WSA Network ...). الـ API بيرجّع id و name، واللوجو لو اتضاف بعدين */
export interface Network {
  id: number;
  name: string;
  logo?: string | null;
}

interface NetworksResponse {
  data: Network[];
}

class NetworkService extends BaseService {
  protected readonly serviceName = "NetworkService";

  /** 📥 كل الشبكات — POST /network/index (بنطلب صفحة كبيرة عشان تيجي كلها مرة واحدة) */
  async getNetworks(): Promise<Network[]> {
    const response = await this.postList<NetworksResponse>("fetching networks", "/network/index", {
      orderBy: "name",
      orderByDirection: "asc",
      perPage: 200,
    });
    return (response.data ?? []).filter((network) => network.name);
  }
}

export const networkService = new NetworkService();
