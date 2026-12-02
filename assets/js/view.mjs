export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderReceipt(block) {
  const receipt = el("section", "receipt");
  receipt.lang = "de-CH";
  const header = el("header", "receipt-header");
  header.append(el("p", "receipt-merchant", block.merchant), el("h2", "", "Kaufbeleg"));
  const details = el("dl", "receipt-details");
  details.append(el("dt", "", "Kaufdatum"), el("dd", "", block.purchasedAt),
    el("dt", "", "Bestellnummer"), el("dd", "", block.orderNumber));

  const table = el("table", "receipt-items");
  table.setAttribute("aria-label", "Gekaufte Artikel");
  const headings = table.createTHead().insertRow();
  for (const label of ["Artikel", "Menge", "Einzelpreis", "Betrag"]) {
    const heading = el("th", "", label);
    heading.scope = "col";
    headings.append(heading);
  }

  const francs = new Intl.NumberFormat("de-CH", { style: "currency", currency: "CHF" });
  const formatPrice = cents => francs.format(cents / 100);
  const body = table.createTBody();
  let totalCents = 0;
  for (const item of block.items) {
    const row = body.insertRow();
    const name = el("th", "", item.name);
    name.scope = "row";
    const lineCents = item.quantity * item.unitPriceCents;
    totalCents += lineCents;
    const unitPrice = formatPrice(item.unitPriceCents) + (item.unit === "kg" ? "/kg" : "");
    row.append(name, el("td", "receipt-quantity", `${item.quantity} ${item.unit}`),
      el("td", "receipt-unit-price", unitPrice), el("td", "receipt-amount", formatPrice(lineCents)));
  }

  const total = el("p", "receipt-total");
  total.append(el("span", "", "Total inkl. MwSt."), el("strong", "", formatPrice(totalCents)));
  receipt.append(header, details, table, total, el("p", "receipt-payment", "Bezahlt mit TWINT"),
    el("footer", "receipt-note", "Spielbeleg · Enigmatik"));
  return receipt;
}

export function renderBlocks(blocks = []) {
  const fragment = document.createDocumentFragment();
  for (const block of blocks) {
    let node;
    switch (block.type) {
      case "receipt": node = renderReceipt(block); break;
      case "text": node = el("p", "", block.text); break;
      case "code":
        node = el("pre");
        node.append(el("code", "", block.text)); // Never interpret the HTML puzzle as markup.
        break;
      case "quote": node = el("blockquote", "", block.text); break;
      case "email": {
        node = el("section", "mail-reader");
        node.lang = "de-CH";
        node.setAttribute("aria-label", "Geöffnete E-Mail");
        const bar = el("div", "mail-folder");
        const icon = el("span", "", "✉");
        icon.setAttribute("aria-hidden", "true");
        bar.append(icon, "Posteingang");

        const header = el("header", "mail-heading");
        const subject = el("h2", "", block.subject);
        subject.prepend(el("span", "sr-only", "Betreff: "));
        const addresses = el("dl", "mail-addresses");
        addresses.append(el("dt", "", "Von"), el("dd", "", block.from),
          el("dt", "", "An"), el("dd", "", block.to));
        header.append(subject, addresses);

        const body = el("div", "mail-body");
        for (const paragraph of block.paragraphs) body.append(el("p", "", paragraph));
        const signature = el("footer", "mail-signature");
        for (const line of block.signature) signature.append(el("p", "", line));
        body.append(signature);
        node.append(bar, header, body);
        break;
      }
      case "chat": {
        node = el("figure", "chat-evidence");
        node.lang = "de-CH";
        node.setAttribute("aria-label", `WhatsApp-Chat auf dem Handy von ${block.owner}`);
        const chat = el("div", "whatsapp-chat");
        const header = el("div", "chat-header");
        const avatar = el("span", "chat-avatar", block.contact.charAt(0));
        avatar.setAttribute("aria-hidden", "true");
        const contact = el("div", "chat-contact");
        contact.append(el("p", "chat-contact-name", block.contact), el("p", "chat-app", `WhatsApp · Handy von ${block.owner}`));
        header.append(avatar, contact);
        const messages = el("ol", "chat-messages");
        messages.setAttribute("aria-label", "Nachrichten in zeitlicher Reihenfolge");
        for (const message of block.messages) {
          const bubble = el("li", `chat-message${message.sender === block.owner ? " chat-message-outgoing" : ""}`);
          const time = el("time", "chat-time", message.time);
          time.dateTime = message.time;
          bubble.append(el("p", "chat-sender", message.sender), el("p", "chat-text", message.text), time);
          messages.append(bubble);
        }
        chat.append(header, messages, el("p", "chat-excerpt-end", "Ende des Auszugs"));
        node.append(chat, el("figcaption", "", `Chatauszug · Die Nachrichten von ${block.owner} sind grün.`));
        break;
      }
      case "table": {
        node = el("div", "table-wrap");
        const table = el("table");
        const head = el("thead");
        const headerRow = el("tr");
        for (const heading of block.headers) {
          const th = el("th", "", heading);
          th.scope = "col";
          headerRow.append(th);
        }
        head.append(headerRow);
        const body = el("tbody");
        for (const row of block.rows) {
          const tr = el("tr");
          for (const cell of row) tr.append(el("td", "", cell));
          body.append(tr);
        }
        table.append(head, body);
        node.append(table);
        break;
      }
      case "image": {
        node = el("figure", "story-image");
        const img = el("img");
        img.src = block.src;
        img.alt = block.alt;
        img.loading = "lazy";
        img.addEventListener("error", () => {
          img.hidden = true;
          node.prepend(el("p", "media-error", `Image indisponible : ${block.alt}`));
        }, { once: true });
        node.append(img);
        if (block.caption) node.append(el("figcaption", "", block.caption));
        break;
      }
      case "audio": {
        const incoming = block.presentation === "voice-message";
        node = el("section", incoming ? "whatsapp-chat voice-thread" : "audio-card");
        let message = node;
        if (incoming) {
          const header = el("header", "chat-header chat-contact-name", "WhatsApp");
          message = el("div", "chat-message voice-bubble");
          node.append(header, message);
        } else {
          node.append(el("p", "eyebrow", "Enregistrement retrouvé"));
        }
        message.append(el("h2", "", block.title));
        const audio = el("audio");
        audio.controls = true;
        audio.preload = "metadata";
        audio.src = block.src;
        audio.setAttribute("aria-label", block.title);
        const fallback = el("p", "media-error", "Impossible de lire cet enregistrement ici.");
        fallback.hidden = true;
        fallback.setAttribute("role", "status");
        audio.addEventListener("error", () => { fallback.hidden = false; });
        const download = el("a", "audio-download", "Télécharger l’audio");
        download.href = block.src;
        download.download = "";
        message.append(audio, fallback, download);
        if (block.transcript) {
          const transcript = el("details", "transcript");
          transcript.append(el("summary", "", "Lire la transcription"), el("p", "", block.transcript));
          message.append(transcript);
        }
        break;
      }
      default: throw new Error(`Type de contenu inconnu : ${block.type}`);
    }
    fragment.append(node);
  }
  return fragment;
}
