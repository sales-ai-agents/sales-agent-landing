import { agent, client } from "@/components/landing/demo-scenarios/lines";
import type { DemoScenario } from "@/components/landing/demo-scenarios/types";

export const COLD_CALL_SCENARIO: DemoScenario = {
  id: "service",
  audioSrc: "/audio/demo-4.mp3",
  chat: [
    agent(0, {
      uk: "Алло?",
      ru: "Алло?",
      en: "Hello?",
    }),
    client(0.8, {
      uk: "Алло, да.",
      ru: "Алло, да.",
      en: "Hello, yeah.",
    }),
    agent(4.8, {
      uk: "Добрий день. Я AI-асистент Богдана. Телефоную з короткою пропозицією щодо автоматизації бізнес-процесів. Заявки, дзвінки, рутина. Як до вас звертатися?",
      ru: "Добрый день. Я AI-ассистент Богдана. Звоню с коротким предложением по автоматизации бизнес-процессов. Заявки, звонки, рутина. Как к вам обращаться?",
      en: "Good afternoon. I'm Bohdan's AI assistant. I'm calling with a brief offer on business process automation. Enquiries, calls, routine tasks. What should I call you?",
    }),
    client(19.7, {
      uk: "До мене можна Олександр.",
      ru: "Ко мне можно Александр.",
      en: "You can call me Oleksandr.",
    }),
    agent(25.9, {
      uk: "Олександр, добрий день. Я рада, що ми вже знайомі. Я телефоную з пропозицією щодо автоматизації бізнес-процесів у вашій компанії «Афродита». Чи маєте ви вже якісь проблеми з обробкою заявок чи іншими бізнес-процесами?",
      ru: "Александр, добрый день. Я рада, что мы уже знакомы. Я звоню с предложением по автоматизации бизнес-процессов в вашей компании «Афродита». Есть ли у вас уже какие-то проблемы с обработкой заявок или другими бизнес-процессами?",
      en: "Good afternoon, Oleksandr. Nice to meet you. I'm calling with an offer to automate business processes at your company, “Aphrodite”. Do you have any problems at the moment with handling enquiries or other business processes?",
    }),
    client(42.5, {
      uk: "Ні, зараз у нас все налаштовано.",
      ru: "Нет, сейчас у нас всё налажено.",
      en: "No, at the moment we've got everything set up.",
    }),
    agent(47.7, {
      uk: "Зрозуміло. Чи є у вас плани на майбутнє щодо розвитку бізнес-процесів або автоматизації існуючих процесів?",
      ru: "Понятно. Есть ли у вас планы на будущее по развитию бизнес-процессов или автоматизации существующих процессов?",
      en: "I see. Do you have any future plans for developing your business processes or automating existing ones?",
    }),
    client(57.5, {
      uk: "Да, є.",
      ru: "Да, есть.",
      en: "Yeah, we do.",
    }),
    agent(58.4, {
      uk: "Дуже добре. Чи вважаєте ви, що автоматизація бізнес-процесів у вашій компанії «Афродита» зможе допомогти вам досягти своїх цілей?",
      ru: "Очень хорошо. Считаете ли вы, что автоматизация бизнес-процессов в вашей компании «Афродита» сможет помочь вам достичь своих целей?",
      en: "Very good. Do you think automating business processes at your company, “Aphrodite”, could help you achieve your goals?",
    }),
    client(72.8, {
      uk: "Так, я б хотів спробувати впровадити ШІ у свій бізнес. Підкажіть, ви цим займаєтесь?",
      ru: "Да, я бы хотел попробовать внедрить ИИ в свой бизнес. Подскажите, вы этим занимаетесь?",
      en: "Yes, I'd like to try bringing AI into my business. Tell me, is that what you do?",
    }),
    agent(79.4, {
      uk: "Дуже добре. Я AI-асистент Богдана, і ми спеціалізуємось саме на автоматизації бізнес-процесів у різних компаніях.",
      ru: "Очень хорошо. Я AI-ассистент Богдана, и мы специализируемся именно на автоматизации бизнес-процессов в разных компаниях.",
      en: "Very good. I'm Bohdan's AI assistant, and automating business processes for all kinds of companies is exactly what we specialise in.",
    }),
    agent(93.1, {
      uk: "Чи вважаєте ви, що коротка зустріч зі спеціалістом зможе допомогти вам краще зрозуміти можливості автоматизації для вашої компанії?",
      ru: "Считаете ли вы, что короткая встреча со специалистом сможет помочь вам лучше понять возможности автоматизации для вашей компании?",
      en: "Do you think a short meeting with a specialist could help you better understand what automation could do for your company?",
    }),
    client(103.3, {
      uk: "Да, да, да, давайте спробуємо.",
      ru: "Да, да, да, давайте попробуем.",
      en: "Yeah, yeah, yeah, let's give it a try.",
    }),
    agent(108.6, {
      uk: "Дуже добре. Коли ви мали на увазі зустріч, чи вже маєте ви певну дату чи час у своєму графіку?",
      ru: "Очень хорошо. Когда бы вы хотели встретиться, есть ли у вас уже конкретная дата или время в графике?",
      en: "Very good. When did you have in mind for the meeting? Do you already have a particular date or time in your diary?",
    }),
    client(116.6, {
      uk: "Давайте сьогодні на 18:00.",
      ru: "Давайте сегодня на 18:00.",
      en: "Let's say today at 18:00.",
    }),
    agent(122, {
      uk: "Чудово. Записала зустріч на сьогодні о 18:00. Дякую, гарного дня!",
      ru: "Отлично. Записала встречу на сегодня на 18:00. Спасибо, хорошего дня!",
      en: "Excellent. I've booked the meeting for today at 18:00. Thank you, have a good day!",
    }),
  ],
};
