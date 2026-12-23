import { agent, client } from "@/components/landing/demo-scenarios/lines";
import type { DemoScenario } from "@/components/landing/demo-scenarios/types";

export const LOGISTICS_SCENARIO: DemoScenario = {
  id: "logistics",
  audioSrc: "/audio/demo-5.ogg",
  chat: [
    agent(0.2, {
      uk: "Доброго дня. Це Віталія з відділу логістики. Чим можу допомогти?",
      ru: "Добрый день. Это Виталия из отдела логистики. Чем могу помочь?",
      en: "Hello. This is Vitaliia from the logistics department. How can I help?",
    }),
    client(5.6, {
      uk: "Доброго дня. Хочу зробити замовлення. Мені потрібно відправити посилку зі Львова до Івано-Франківська.",
      ru: "Добрый день. Хочу сделать заказ. Мне нужно отправить посылку из Львова в Ивано-Франковск.",
      en: "Hello. I'd like to place an order. I need to send a parcel from Lviv to Ivano-Frankivsk.",
    }),
    agent(19.1, {
      uk: "Зрозуміло, вам потрібно відправити посилку зі Львова до Івано-Франківська, так? Добре, давайте я допоможу з оформленням. Що саме будете відправляти?",
      ru: "Понятно, вам нужно отправить посылку из Львова в Ивано-Франковск, так? Хорошо, давайте я помогу с оформлением. Что именно будете отправлять?",
      en: "I see, you need to send a parcel from Lviv to Ivano-Frankivsk, right? OK, let me help you arrange it. What exactly will you be sending?",
    }),
    client(28.6, {
      uk: "А це будуть книжки.",
      ru: "А это будут книги.",
      en: "Well, it'll be books.",
    }),
    agent(34, {
      uk: "Книжки? Добре. А яка орієнтовна вага посилки?",
      ru: "Книги? Хорошо. А какой примерный вес посылки?",
      en: "Books? Fine. And roughly how much does the parcel weigh?",
    }),
    client(38.3, {
      uk: "Приблизно 3 кілограми.",
      ru: "Примерно 3 килограмма.",
      en: "About 3 kilograms.",
    }),
    agent(49.9, {
      uk: "Так, 3 кілограми. Зрозуміло. Коли вам зручно, щоб ми забрали посилку? Можна зараз або на найближчий робочий день?",
      ru: "Так, 3 килограмма. Понятно. Когда вам удобно, чтобы мы забрали посылку? Можно сейчас или на ближайший рабочий день?",
      en: "Right, 3 kilograms. Got it. When would suit you for us to collect the parcel? Would now work, or the next working day?",
    }),
    client(57.2, {
      uk: "Можна сьогодні.",
      ru: "Можно сегодня.",
      en: "Today is fine.",
    }),
    agent(60.5, {
      uk: "Ага, сьогодні. Добре. Тепер, будь ласка, скажіть ім'я відправника.",
      ru: "Ага, сегодня. Хорошо. Теперь, пожалуйста, скажите имя отправителя.",
      en: "Uh-huh, today. Good. Now, please tell me the sender's name.",
    }),
    client(66.5, {
      uk: "Віталія.",
      ru: "Виталия.",
      en: "Vitaliia.",
    }),
    agent(83.3, {
      uk: "Так, я вас чую. Мене чути?",
      ru: "Да, я вас слышу. Меня слышно?",
      en: "Yes, I can hear you. Can you hear me?",
    }),
    client(85.8, {
      uk: "Так.",
      ru: "Да.",
      en: "Yes.",
    }),
    agent(89, {
      uk: "Гаразд, чекаю на ім'я відправника.",
      ru: "Хорошо, жду имя отправителя.",
      en: "All right, I'm waiting for the sender's name.",
    }),
    client(92.1, {
      uk: "Віталія.",
      ru: "Виталия.",
      en: "Vitaliia.",
    }),
    agent(95.4, {
      uk: "Дякую, Віталія. Тепер, будь ласка, скажіть номер телефону відправника. Продиктуйте, будь ласка, по одній цифрі.",
      ru: "Спасибо, Виталия. Теперь, пожалуйста, скажите номер телефона отправителя. Продиктуйте, пожалуйста, по одной цифре.",
      en: "Thank you, Vitaliia. Now, please tell me the sender's phone number. Please read it out one digit at a time.",
    }),
    client(104, {
      uk: "Номер той, з якого телефоную.",
      ru: "Номер тот, с которого звоню.",
      en: "It's the number I'm calling from.",
    }),
    agent(109.2, {
      uk: "Добре, записала, що номер телефону той, з якого ви зараз дзвоните. Підсумую, будь ласка. Посилка: книжки, вага приблизно 3 кг, забір сьогодні зі Львова. Доставка до Івано-Франківська. Відправник — Віталія, номер телефону ваш?",
      ru: "Хорошо, записала, что номер телефона тот, с которого вы сейчас звоните. Давайте подытожу. Посылка: книги, вес примерно 3 кг, забор сегодня из Львова. Доставка в Ивано-Франковск. Отправитель — Виталия, номер телефона ваш?",
      en: "OK, I've noted that the phone number is the one you're calling from now. Let me summarise. Parcel: books, weight about 3 kg, collection today from Lviv. Delivery to Ivano-Frankivsk. Sender: Vitaliia, and the phone number is yours?",
    }),
    agent(123.8, {
      uk: "Орієнтовна ціна доставки буде близько 150 гривень. Термін — один день. Упаковка: бажано міцна коробка, кур'єр забирає посилку з вашої адреси.",
      ru: "Ориентировочная стоимость доставки — около 150 гривен. Срок — один день. Упаковка: желательно прочная коробка, курьер забирает посылку с вашего адреса.",
      en: "The estimated delivery cost will be around 150 hryvnias. Delivery time: one day. Packaging: ideally a sturdy box; the courier collects the parcel from your address.",
    }),
    agent(134, {
      uk: "Оплата: при отриманні або онлайн?",
      ru: "Оплата: при получении или онлайн?",
      en: "Payment: on delivery or online?",
    }),
    client(139.3, {
      uk: "Оплата онлайн.",
      ru: "Оплата онлайн.",
      en: "Online payment.",
    }),
    agent(140.2, {
      uk: "Окей, оплата онлайн. Зрозуміло. Якщо все вірно, я можу оформити замовлення і надіслати вам посилання для оплати. Чи все так?",
      ru: "Окей, оплата онлайн. Понятно. Если всё верно, я могу оформить заказ и отправить вам ссылку для оплаты. Всё так?",
      en: "OK, online payment. Got it. If everything's correct, I can place the order and send you a payment link. Is that all correct?",
    }),
    client(151.9, {
      uk: "Так, все правильно.",
      ru: "Да, всё правильно.",
      en: "Yes, that's right.",
    }),
    agent(157.8, {
      uk: "Вибачте, сталася технічна накладка з відправленням посилання. Але я вже оформляю ваше замовлення і зараз надішлю посилання на оплату на ваш номер. Чекайте, будь ласка, якщо є ще питання, я на зв'язку.",
      ru: "Извините, произошла техническая накладка с отправкой ссылки. Но я уже оформляю ваш заказ и сейчас отправлю ссылку на оплату на ваш номер. Ожидайте, пожалуйста, если есть ещё вопросы — я на связи.",
      en: "Sorry, there was a technical hitch sending the link. But I'm already placing your order and will send the payment link to your number shortly. Please look out for it, and if you have any more questions, I'm here.",
    }),
    client(170.9, {
      uk: "Добре, дякую.",
      ru: "Хорошо, спасибо.",
      en: "All right, thank you.",
    }),
    agent(173.6, {
      uk: "Дякую вам. Звертайтеся, якщо що. Рада була допомогти. Гарного дня!",
      ru: "Спасибо вам. Обращайтесь, если что. Рада была помочь. Хорошего дня!",
      en: "Thank you. Get in touch if you need anything. Glad I could help. Have a good day!",
    }),
  ],
};
