import type { FaqItem } from "@/types/support";

export const customerFaqs: FaqItem[] = [
  {
    id: "1",
    question: "How do I send a parcel?",
    answer:
      "Tap 'Send a parcel' on the home screen. Choose the pickup and drop-off, say who to meet at each, and describe the parcel. You see the price first, then pay on Paystack's page. We look for a rider as soon as it's paid.",
  },
  {
    id: "2",
    question: "How is the price worked out?",
    answer:
      "It depends on the distance between the two places. Express costs more. The price you confirm doesn't change afterwards.",
  },
  {
    id: "3",
    question: "What is the delivery code for?",
    answer:
      "The rider needs it to finish the delivery. Share it with the person receiving the parcel, and ask them to give it to the rider only once they have the parcel.",
  },
  {
    id: "4",
    question: "Can I cancel?",
    answer:
      "Yes. Until the rider picks up the parcel, you get all your money back. Open the delivery and tap 'Cancel this delivery'. After pickup it can't be cancelled in the app.",
  },
  {
    id: "5",
    question: "What if the rider cancels?",
    answer:
      "You don't have to do anything. We look for another rider straight away, and you don't pay again.",
  },
  {
    id: "7",
    question: "When do I get my money back?",
    answer:
      "If you cancel before pickup, or no rider is free within 30 minutes, we send back everything you paid. Your bank can take a few working days to show it.",
  },
  {
    id: "6",
    question: "Where is my parcel?",
    answer:
      "Open the delivery from the home screen. Once a rider accepts, you see them on the map and can call or message them.",
  },
];
