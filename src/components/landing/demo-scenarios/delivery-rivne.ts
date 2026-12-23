import { agent, client } from "@/components/landing/demo-scenarios/lines";
import type { DemoLineText, DemoScenario } from "@/components/landing/demo-scenarios/types";

const MASKED_PHONE = "096 ••• •• ••";

const MASKED_PHONE_TEXT: DemoLineText = {
  uk: MASKED_PHONE,
  ru: MASKED_PHONE,
  en: MASKED_PHONE,
};

export const DELIVERY_RIVNE_SCENARIO: DemoScenario = {
  id: "delivery",
  audioSrc: "/audio/demo-1.ogg",
  chat: [
    agent(1.3, {
      uk: "Доброго дня, це Влад з доставки. Ви робили замовлення. Підкажіть, будь ласка, вашу адресу.",
      ru: "Добрый день, это Влад из доставки. Вы делали заказ. Подскажите, пожалуйста, ваш адрес.",
      en: "Hello, this is Vlad from the delivery service. You placed an order. Could you tell me your address, please?",
    }),
    client(7.6, {
      uk: "Доброго дня. Місто Рівне, вулиця Івана Франка, 11.",
      ru: "Добрый день. Город Ровно, улица Ивана Франко, 11.",
      en: "Hello. The city's Rivne, Ivana Franka Street, 11.",
    }),
    agent(16.7, {
      uk: "Ага, зрозуміло. Місто Рівне, вулиця Івана Франка, 11. Квартира є?",
      ru: "Ага, понятно. Город Ровно, улица Ивана Франко, 11. Квартира есть?",
      en: "Uh-huh, got it. Rivne, Ivana Franka Street, 11. Is there a flat number?",
    }),
    client(26, {
      uk: "Квартира 11.",
      ru: "Квартира 11.",
      en: "Flat 11.",
    }),
    agent(29.8, {
      uk: "Добре. Квартира 11, ім'я отримувача, будь ласка.",
      ru: "Хорошо. Квартира 11, имя получателя, пожалуйста.",
      en: "OK. Flat 11. The recipient's name, please.",
    }),
    client(34.1, {
      uk: "Вікторія. Вікторія, ви мене чуєте?",
      ru: "Виктория. Виктория, вы меня слышите?",
      en: "Viktoriia. Viktoriia, can you hear me?",
    }),
    agent(47, {
      uk: "Так, я вас чую, мене чути.",
      ru: "Да, я вас слышу, меня слышно.",
      en: "Yes, I can hear you, and you can hear me.",
    }),
    client(50.3, {
      uk: "Так, вас чути. Ім'я Вікторія.",
      ru: "Да, вас слышно. Имя Виктория.",
      en: "Yes, I can hear you. The name's Viktoriia.",
    }),
    agent(56, {
      uk: "Так, добре, Вікторія. Телефонний номер продиктуйте, будь ласка.",
      ru: "Так, хорошо, Виктория. Продиктуйте, пожалуйста, номер телефона.",
      en: "Right, OK, Viktoriia. Could you give me your phone number, please?",
    }),
    client(60.2, MASKED_PHONE_TEXT),
    agent(64.4, {
      uk: "Так, почекайте, будь ласка, продиктуйте.",
      ru: "Так, подождите, пожалуйста, продиктуйте.",
      en: "Right, hold on, please, read it out.",
    }),
    client(72.9, {
      uk: "Прошу, повторіть, будь ласка, вас погано чути.",
      ru: "Простите, повторите, пожалуйста, вас плохо слышно.",
      en: "Pardon? Could you repeat that, please? I can't hear you very well.",
    }),
    agent(78.8, {
      uk: "Звісно, повільно повторюю. Номер телефону починається з 096. Далі, будь ласка.",
      ru: "Конечно, медленно повторяю. Номер телефона начинается с 096. Дальше, пожалуйста.",
      en: "Of course, I'll repeat it slowly. The phone number starts with 096. Go on, please.",
    }),
    client(84.7, MASKED_PHONE_TEXT),
    agent(89.5, {
      uk: `Отже, номер у вас ${MASKED_PHONE}. Це 10 цифр. Правильно я записав?`,
      ru: `Итак, ваш номер ${MASKED_PHONE}. Это 10 цифр. Я правильно записал?`,
      en: `So your number is ${MASKED_PHONE}. That's 10 digits. Have I got that right?`,
    }),
    client(102.7, {
      uk: "Так.",
      ru: "Да.",
      en: "Yes.",
    }),
    agent(106.4, {
      uk: "Добре, тепер уточню. Доставка додому чи самовивіз?",
      ru: "Хорошо, теперь уточню. Доставка домой или самовывоз?",
      en: "OK, now let me check. Home delivery, or will you collect it yourself?",
    }),
    client(110.5, {
      uk: "Додому.",
      ru: "Домой.",
      en: "Home delivery.",
    }),
    agent(115, {
      uk: "Зрозуміло, доставка додому. В який проміжок часу зручно прийняти кур'єра? Перша половина дня з 9:00 до 13:00, чи друга з 14:00 до 18:00?",
      ru: "Понятно, доставка домой. В какой промежуток времени удобно принять курьера? Первая половина дня с 9:00 до 13:00 или вторая с 14:00 до 18:00?",
      en: "Understood, home delivery. What time slot suits you for the courier? The morning, from 9:00 to 13:00, or the afternoon, from 14:00 to 18:00?",
    }),
    client(128.1, {
      uk: "Друга половина дня.",
      ru: "Вторая половина дня.",
      en: "The afternoon.",
    }),
    agent(129.2, {
      uk: `Так, значить, підсумую. Доставка додому у Рівному, вулиця Івана Франка, будинок 11. Квартира 11, отримувач Вікторія, телефон ${MASKED_PHONE}, час доставки — друга половина дня з 14:00 до 18:00. Все вірно? І який товар замовляли?`,
      ru: `Так, значит, подытожу. Доставка домой в Ровно, улица Ивана Франко, дом 11. Квартира 11, получатель Виктория, телефон ${MASKED_PHONE}, время доставки — вторая половина дня с 14:00 до 18:00. Всё верно? И какой товар заказывали?`,
      en: `Right, so let me summarise. Home delivery in Rivne, Ivana Franka Street, number 11. Flat 11, recipient Viktoriia, phone ${MASKED_PHONE}, delivery time: the afternoon, from 14:00 to 18:00. Is that all correct? And what did you order?`,
    }),
    client(153.1, {
      uk: "Так, все вірно. Замовляла телефон.",
      ru: "Да, всё верно. Заказывала телефон.",
      en: "Yes, that's all correct. I ordered a phone.",
    }),
    agent(161.1, {
      uk: "Добре, дякую за підтвердження. Оформлю ваше замовлення на телефон з доставкою додому за адресою: Рівне, вулиця Івана Франка, 11, квартира 11, отримувач Вікторія, друга половина дня.",
      ru: "Хорошо, спасибо за подтверждение. Оформлю ваш заказ на телефон с доставкой домой по адресу: Ровно, улица Ивана Франко, 11, квартира 11, получатель Виктория, вторая половина дня.",
      en: "OK, thanks for confirming. I'll put through your order for the phone with home delivery to: Rivne, Ivana Franka Street, 11, flat 11, recipient Viktoriia, in the afternoon.",
    }),
    agent(179.6, {
      uk: "Кур'єр зателефонує за 30 хвилин до приїзду. Гарного дня!",
      ru: "Курьер позвонит за 30 минут до приезда. Хорошего дня!",
      en: "The courier will ring you 30 minutes before arriving. Have a good day!",
    }),
    client(183.2, {
      uk: "До побачення.",
      ru: "До свидания.",
      en: "Goodbye.",
    }),
  ],
};
