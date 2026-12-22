// src/services/network.service.ts
import { BaseService } from "./base.service";

/** شبكة الأعضاء (WSA Elite، WSA Network ...) — الاسم واللوجو */
export interface Network {
  id: number;
  name: string;
  logo: string | null;
  active?: boolean;
}

interface NetworksResponse {
  data: Network[];
  result: string;
  message: string;
  status: number;
}

class NetworkService extends BaseService {
  protected readonly serviceName = "NetworkService";

  /** 📥 الشبكات المفعّلة — public، بتتستخدم في التسجيل والفلاتر */
  async getActiveNetworks(): Promise<Network[]> {
    const response = await this.request<NetworksResponse>("fetching networks", (http) =>
      http.get<NetworksResponse>("/fetch-networks"),
    );
    return response.data ?? [];
  }
}

export const networkService = new NetworkService();
