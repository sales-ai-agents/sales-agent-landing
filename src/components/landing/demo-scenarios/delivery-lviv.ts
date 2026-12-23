import { agent, client } from "@/components/landing/demo-scenarios/lines";
import type { DemoScenario } from "@/components/landing/demo-scenarios/types";

export const DELIVERY_LVIV_SCENARIO: DemoScenario = {
  id: "warehouse",
  audioSrc: "/audio/demo-3.ogg",
  chat: [
    agent(0.3, {
      uk: "Доброго дня, це Софія з доставки. Ви робили замовлення. Підкажіть, будь ласка, вашу адресу.",
      ru: "Добрый день, это София из доставки. Вы делали заказ. Подскажите, пожалуйста, ваш адрес.",
      en: "Hello, this is Sofiia from the delivery service. You placed an order. Could you tell me your address, please?",
    }),
    client(7.6, {
      uk: "Доброго дня, місто Львів, вулиця Кобилянської, 16.",
      ru: "Добрый день, город Львов, улица Кобылянской, 16.",
      en: "Hello, the city's Lviv, Kobylianska Street, 16.",
    }),
    agent(14.9, {
      uk: "Так, місто Львів і вулиця Кобилянської, 16. Добре, а квартира є?",
      ru: "Так, город Львов и улица Кобылянской, 16. Хорошо, а квартира есть?",
      en: "Right, Lviv, and Kobylianska Street, 16. OK, and is there a flat number?",
    }),
    client(20.4, {
      uk: "Квартира 34.",
      ru: "Квартира 34.",
      en: "Flat 34.",
    }),
    agent(24, {
      uk: "Зрозуміло, квартира 34. Хто буде отримувачем?",
      ru: "Понятно, квартира 34. Кто будет получателем?",
      en: "Got it, flat 34. Who will be receiving it?",
    }),
    client(27.9, {
      uk: "Буду я. Звати Дем'ян.",
      ru: "Я буду. Зовут Демьян.",
      en: "It'll be me. The name's Demian.",
    }),
    agent(32.2, {
      uk: "Добре, отримувач Дем'ян. А номер телефону, будь ласка? Називайте цифри по одній.",
      ru: "Хорошо, получатель Демьян. А номер телефона, пожалуйста? Называйте цифры по одной.",
      en: "OK, the recipient is Demian. And your phone number, please? Say the digits one at a time.",
    }),
    client(38.3, {
      uk: "Візьміть номер, з якого я телефоную.",
      ru: "Возьмите номер, с которого я звоню.",
      en: "Use the number I'm calling from.",
    }),
    agent(42.8, {
      uk: "Окей, візьму номер, з якого ви телефонуєте. І останнє питання: перша половина дня, з 9 до 13, чи друга, з 14 до 18 — вам зручніше для прийому кур'єра?",
      ru: "Окей, возьму номер, с которого вы звоните. И последний вопрос: первая половина дня, с 9 до 13, или вторая, с 14 до 18 — когда вам удобнее принять курьера?",
      en: "OK, I'll use the number you're calling from. And one last question: the morning, from 9:00 to 13:00, or the afternoon, from 14:00 to 18:00 — which suits you better for the courier?",
    }),
    client(53.8, {
      uk: "Друга половина дня.",
      ru: "Вторая половина дня.",
      en: "The afternoon.",
    }),
    agent(55.3, {
      uk: "Отже, замовлення на доставку додому у Львові, вулиця Кобилянської, 16, квартира 34. Отримувач Дем'ян, телефон взятий з номера дзвінка. Кур'єр приїде у другу половину дня, з 14 до 18. Все вірно?",
      ru: "Итак, заказ на доставку домой во Львове, улица Кобылянской, 16, квартира 34. Получатель Демьян, телефон взят из номера звонка. Курьер приедет во второй половине дня, с 14 до 18. Всё верно?",
      en: "So, that's a home delivery order in Lviv, Kobylianska Street, 16, flat 34. The recipient is Demian, and the phone number is taken from this call. The courier will come in the afternoon, from 14:00 to 18:00. Is that all correct?",
    }),
    client(74.5, {
      uk: "Так, супер.",
      ru: "Да, супер.",
      en: "Yes, great.",
    }),
    agent(75.2, {
      uk: "Дякую, що підтвердили. Якщо будуть ще питання, звертайтеся. Гарного дня!",
      ru: "Спасибо, что подтвердили. Если будут ещё вопросы, обращайтесь. Хорошего дня!",
      en: "Thanks for confirming. If you have any more questions, just get in touch. Have a good day!",
    }),
  ],
};
