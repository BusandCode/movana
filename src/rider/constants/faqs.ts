import type { FaqItem } from "@/types/support";

export const riderFaqs: FaqItem[] = [
  {
    id: "1",
    question: "How do I accept a delivery?",
    answer:
      "When you're online, available deliveries will appear on your dashboard. Tap 'Accept' on any delivery to accept it. You'll then be able to navigate to the pickup location.",
  },
  {
    id: "2",
    question: "How do I go online?",
    answer:
      "Once your documents are approved, tap the switch on your dashboard and allow location access. After that you'll be told about new deliveries.",
  },
  {
    id: "3",
    question: "How do I get paid?",
    answer:
      "Your earnings are added to your balance as soon as a delivery is confirmed with the customer's code. On the Earnings page, tap 'Withdraw' to send it to your bank. There is no fee.",
  },
  {
    id: "4",
    question: "What if I can't complete a delivery?",
    answer:
      "Reject the offer if you haven't accepted it. If you have, open the delivery and tap 'I can't complete this delivery'. Before pickup it goes to another rider. Either way, it lowers your success rate.",
  },
  {
    id: "5",
    question: "How is my success rate calculated?",
    answer:
      "It's the share of your accepted deliveries that you completed. Cancelled and failed deliveries lower it.",
  },
  {
    id: "6",
    question: "What documents do I need?",
    answer:
      "On a bicycle, only your National ID. For any other vehicle, your Driver's License, Vehicle Registration and National ID. Upload them in the Documents section of your profile.",
  },
];
