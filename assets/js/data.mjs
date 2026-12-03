// Keep these identifiers stable once the physical cards have been printed.
export const stories = [
  {
    id: "mail-suspicieux", title: "Un mail suspicieux", titleDe: "Eine verdächtige E-Mail", passwords: ["1435", "b", "c", "134"],
    content: [
      {
        type: "email",
        from: "Geschäftsführer – Kosm-Ethik",
        to: "Justine Reichenbach",
        subject: "Einladung zu einem Gespräch",
        paragraphs: [
          "Sehr geehrte Frau Reichenbach,",
          "ich möchte Sie bitten, morgen um 10:00 Uhr in mein Büro zu kommen.",
          "Ihr Artikel über unsere neue Anti-Aging-Creme hat für grosse Probleme gesorgt. Sie haben veröffentlicht, dass die Creme gefährliche genetische Mutationen verursachen kann. Ausserdem haben Sie Ihre Tests an Mäusen erwähnt.",
          "Ich bin mit Ihrem Vorgehen nicht einverstanden. Ihre Veröffentlichung schadet unserem Unternehmen und gefährdet unsere Gewinne. Wir müssen dringend darüber sprechen.",
          "Bitte seien Sie pünktlich.",
          "Mit freundlichen Grüssen",
        ],
        signature: ["Geschäftsführer", "Kosm-Ethik"],
      },
    ],
  },
  {
    id: "message-audio", title: "Un message vocal", titleDe: "Eine Sprachnachricht", passwords: ["clavier", "b", "a", "Met-Lys-Val-Pro"],
    content: [
      { type: "audio", presentation: "voice-message", title: "Message vocal reçu", src: "assets/audio/message-vocal-recu.m4a" },
    ],
  },
  {
    id: "conversation-justine",
    title: "Une conversation incriminante ?",
    titleDe: "Ein belastender Chat?",
    passwords: ["Justine12", "b", "c", "8888"],
    content: [
      { type: "text", text: "Extrait d’une conversation WhatsApp entre Justine et son copain, retrouvé sur le téléphone de Justine." },
      {
        type: "chat", contact: "Ihr Freund", owner: "Justine",
        messages: [
          { sender: "Justine", time: "21:14", text: "Ich hab vorhin deinen Pulli abgeholt. Der roch nach einem Parfum, das ich sehr gut kenne." },
          { sender: "Ihr Freund", time: "21:14", text: "Welches Parfum?" },
          { sender: "Justine", time: "21:15", text: "Das von meiner besten Freundin. Das würd ich überall wiedererkennen." },
          { sender: "Ihr Freund", time: "21:16", text: "Wir sind uns heute nur kurz über den Weg gelaufen. Das war alles." },
          { sender: "Justine", time: "21:16", text: "Nur kurz? Dein Pulli riecht immer noch nach ihrem Parfum. Betrügst du mich mit ihr?" },
          { sender: "Ihr Freund", time: "21:17", text: "Nein, Justine. Es ist nicht so, wie du denkst. Lass mich das erklären." },
          { sender: "Justine", time: "21:18", text: "Sie ist meine beste Freundin … Ich hab euch beiden vertraut." },
          { sender: "Ihr Freund", time: "21:19", text: "Können wir uns treffen und drüber reden?" },
          { sender: "Justine", time: "21:20", text: "Heute Abend nicht. Ich muss erst mal nachdenken." },
        ],
      },
    ],
  },
  {
    id: "article-revelateur", title: "L'article révélateur", titleDe: "Der aufschlussreiche Artikel", passwords: ["ananas", "c", "b", "1111"],
    content: [
      {
        type: "image", src: "assets/images/article-revelateur.png",
        alt: "Une du Courrier National : « Kosm-ethik pas si éthique ? ». L’encadré « Une disparition qui inquiète » relate la disparition de Justine Reichenbach après la publication de ses résultats sur la crème Cicatri-Plus.",
      },
    ],
  },
  { id: "declaration", title: "Une déclaration", titleDe: "Eine Aussage", passwords: ["cle", "b", "a", "c", "15"], content: [] },
  {
    id: "liste-achats", title: "Liste d'achats", titleDe: "Einkaufsliste", passwords: ["cache", "b", "50"],
    content: [
      {
        type: "receipt", merchant: "galaxus.ch", purchasedAt: "24.11.2026, 18:42 Uhr", orderNumber: "261124-0642",
        items: [
          { name: "Seil", quantity: 1, unit: "Stk.", unitPriceCents: 1490 },
          { name: "Chloroform", quantity: 1, unit: "Stk.", unitPriceCents: 2450 },
          { name: "Pizza Margherita, tiefgekühlt", quantity: 2, unit: "Stk.", unitPriceCents: 540 },
          { name: "Fingerring aus Edelstahl", quantity: 1, unit: "Stk.", unitPriceCents: 3990 },
          { name: "Pouletfleisch, tiefgekühlt", quantity: 25, unit: "kg", unitPriceCents: 980 },
        ],
      },
    ],
  },
];
