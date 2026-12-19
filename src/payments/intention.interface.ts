import { PaymentStatus } from "./entities/payment.entity.js";

export interface Intention {
  intention_order_id: number;
  id: string;
  intention_detail: {
    amount: number;
    items: IntentionItem[];
    currency: string;
  };
  client_secret: string;
  special_reference: string;
  confirmed: boolean;
  status: PaymentStatus;
  created: string;
}
export interface IntentionItem {
  name: string;
  amount: number;
  description: string;
  quantity: number;
  image: string | null;
}