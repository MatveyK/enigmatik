import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { stories } from "../assets/js/data.mjs";
import { acceptsPassword, normalizeBaseUrl, resolvePage, stationUrl } from "../assets/js/engine.mjs";

const cards = [
  ["mail-suspicieux", "Un mail suspicieux"],
  ["message-audio", "Un message vocal"],
  ["conversation-justine", "Une conversation incriminante ?"],
  ["article-revelateur", "L'article révélateur"],
  ["declaration", "Une déclaration"],
  ["liste-achats", "Liste d'achats"],
];

test("six cards keep their print order, titles and QR destinations", () => {
  assert.deepEqual(stories.map(({ id, title }) => [id, title]), cards);
  for (const story of stories) {
    const url = new URL(stationUrl("https://example.github.io/enigmatik/", story.id));
    assert.equal(url.pathname, "/enigmatik/index.html");
    assert.equal(url.search, `?histoire=${story.id}`);
    assert.deepEqual(resolvePage(url.search, stories), { type: "story", item: story });
  }
});

test("each card accepts the answers listed in the password register", () => {
  const register = readFileSync(new URL("../mots-de-passe.md", import.meta.url), "utf8");
  const rows = register.split("\n").filter(line => /^\|\s*\d+\s*\|/.test(line));
  const registeredCards = rows.map(line => Array.from(line.matchAll(/`([^`]+)`/g), match => match[1]));
  assert.deepEqual(stories.map(({ id, passwords }) => [id, ...passwords]), registeredCards);
});

test("the evidence cards reveal their respective content", () => {
  for (const story of stories) {
    if (story.id === "conversation-justine") {
      assert.equal(story.content.find(({ type }) => type === "chat").messages.length, 9);
    } else if (story.id === "mail-suspicieux") {
      const [email] = story.content;
      assert.equal(email.type, "email");
      assert.equal(email.to, "Justine Reichenbach");
      assert.equal(email.subject, "Einladung zu einem Gespräch");
      assert.match(email.paragraphs.join(" "), /morgen um 10:00 Uhr/);
    } else if (story.id === "message-audio") {
      const [voice] = story.content;
      assert.equal(voice.type, "audio");
      assert.equal(voice.presentation, "voice-message");
      assert.ok(statSync(new URL(`../${voice.src}`, import.meta.url)).size > 0);
    } else if (story.id === "article-revelateur") {
      const [article] = story.content;
      assert.equal(article.type, "image");
      assert.match(article.alt, /Une disparition qui inquiète/);
      assert.ok(statSync(new URL(`../${article.src}`, import.meta.url)).size > 0);
    } else if (story.id === "liste-achats") {
      const [receipt] = story.content;
      assert.equal(receipt.type, "receipt");
      assert.equal(receipt.merchant, "galaxus.ch");
      assert.deepEqual(receipt.items.map(({ name, quantity, unit, unitPriceCents }) => [name, quantity, unit, unitPriceCents]), [
        ["Seil", 1, "Stk.", 1490],
        ["Chloroform", 1, "Stk.", 2450],
        ["Pizza Margherita, tiefgekühlt", 2, "Stk.", 540],
        ["Fingerring aus Edelstahl", 1, "Stk.", 3990],
        ["Pouletfleisch, tiefgekühlt", 25, "kg", 980],
      ]);
      assert.equal(receipt.items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0), 33510);
    } else {
      assert.deepEqual(story.content, []);
    }
  }
});

test("multiple answers preserve case, accents, internal spaces and leading zeroes", () => {
  const story = { passwords: ["007", "Étage B", ""] };
  for (const answer of ["007", " 007 ", " Étage B "]) assert.ok(acceptsPassword(story, answer));
  for (const answer of ["", "  ", "7", "étage b", "Etage B", "Étage  B"]) assert.equal(acceptsPassword(story, answer), false);
  assert.equal(acceptsPassword({ passwords: [] }, "TEST"), false);
});

test("home, retired riddles and invalid story links resolve safely", () => {
  assert.equal(resolvePage("", stories).type, "home");
  for (let i = 1; i <= 12; i++) {
    assert.equal(resolvePage(`?enigme=${String(i).padStart(2, "0")}`, stories).type, "missing");
  }
  for (const search of ["?histoire=", "?histoire=absent", "?histoire=message-audio&histoire=declaration", "?enigme=01&histoire=message-audio"]) {
    assert.equal(resolvePage(search, stories).type, "missing");
  }
});

test("QR links support a domain root, repository path and pasted teacher or player URLs", () => {
  const base = "https://example.github.io/enigmatik/";
  for (const suffix of ["", "index.html?histoire=declaration#test", "enseignant.html"]) {
    assert.equal(normalizeBaseUrl(base + suffix), base);
  }
  assert.equal(normalizeBaseUrl("https://example.github.io/enigmatik"), base);
  assert.equal(stationUrl("http://localhost:8000", "message-audio"), "http://localhost:8000/index.html?histoire=message-audio");
  assert.equal(stationUrl("https://example.org/a%20b/", "liste-achats"), "https://example.org/a%20b/index.html?histoire=liste-achats");
  for (const invalid of ["", "example.github.io", "javascript:alert(1)", "file:///tmp/", "https://user:secret@example.org/"]) {
    assert.throws(() => normalizeBaseUrl(invalid));
  }
});
