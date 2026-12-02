import { stories } from "./data.mjs";
import { acceptsPassword, resolvePage } from "./engine.mjs";
import { readOrRecordOutcome } from "./outcomes.mjs";
import { el, renderBlocks } from "./view.mjs";

const main = document.querySelector("#main");

function header(kicker, title, subtitle, titleLang = "fr") {
  const hero = el("div", "page-heading");
  const heading = el("h1", "", title);
  heading.lang = titleLang;
  hero.append(el("p", "eyebrow", kicker), heading);
  if (subtitle) hero.append(el("p", "lead", subtitle));
  main.append(hero);
  return heading;
}

function renderStory(story) {
  const title = header("L’enquête / Pièce à conviction", story.titleDe, "", "de-CH");
  const article = el("article", "story-content paper");
  if (story.content.length) {
    article.append(renderBlocks(story.content));
  } else {
    article.append(el("p", "", "Le contenu de cette pièce à conviction sera ajouté prochainement."));
  }
  main.append(article);
  title.tabIndex = -1;
  title.focus();
}

function renderLockedStory(story, onRecorded) {
  header("L’enquête / Accès verrouillé", story.titleDe, "Saisissez la réponse trouvée sur votre carte pour découvrir la suite de l’enquête.", "de-CH");
  const form = el("form", "password-card paper");
  form.noValidate = true;
  const warning = el("p", "notice attempt-warning", "Vous n’avez qu’un seul essai pour cette question. Vérifiez votre réponse avant de valider.");
  warning.id = "attempt-warning";
  const field = el("div", "input-field");
  const label = el("label", "", "Votre réponse");
  label.htmlFor = "story-password";
  const input = el("input");
  input.id = label.htmlFor;
  input.type = "text";
  input.required = true;
  input.autocomplete = "off";
  input.autocapitalize = "none";
  input.setAttribute("autocorrect", "off");
  input.spellcheck = false;
  input.setAttribute("aria-describedby", "attempt-warning story-password-help story-password-error");
  const help = el("p", "field-help", "Respectez les majuscules et les minuscules.");
  help.id = "story-password-help";
  field.append(label, input, help);
  const error = el("p", "field-error");
  error.id = "story-password-error";
  error.setAttribute("role", "alert");
  error.hidden = true;
  const submit = el("button", "submit-answer", "Vérifier ma réponse");
  submit.type = "submit";
  form.append(warning, field, error, submit);
  form.addEventListener("input", () => {
    error.hidden = true;
    input.removeAttribute("aria-invalid");
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!input.value.trim()) {
      error.textContent = "Entrez votre réponse pour continuer.";
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }

    submit.disabled = true;
    input.readOnly = true;
    let outcome;
    try {
      outcome = await readOrRecordOutcome(story.id, acceptsPassword(story, input.value) ? "won" : "lost");
    } catch {
      error.textContent = "Impossible d’enregistrer votre réponse. Vérifiez que le stockage du site est autorisé, puis réessayez.";
      error.hidden = false;
      input.readOnly = false;
      submit.disabled = false;
      input.focus();
      return;
    }
    onRecorded(outcome);
  });
  main.append(form);
}

function startStoryPage(story) {
  document.title = `${story.titleDe} — Enigmatik`;
  document.querySelector("title").lang = "de-CH";
  main.classList.add("story-page");

  let channel;
  try {
    channel = new BroadcastChannel("enigmatik-outcomes");
  } catch {
    // Returning to the tab still refreshes its result when messaging is unavailable.
  }

  let displayedState;
  let refreshVersion = 0;
  function display(state) {
    if (state === displayedState) return;
    displayedState = state;
    main.replaceChildren();
    if (state === "ready") {
      renderLockedStory(story, outcome => {
        ++refreshVersion;
        display(outcome);
        channel?.postMessage(story.id);
      });
    } else if (state === "won") {
      renderStory(story);
    } else {
      header("L’enquête / Accès verrouillé", story.titleDe, "", "de-CH");
      const message = el("p", "notice", state === "lost"
        ? "Réponse incorrecte. Vous avez perdu cette question. Vous pouvez poursuivre l’enquête en faisant l’exercice d’une carte d’activité."
        : "Impossible de consulter votre essai. Autorisez le stockage du site dans ce navigateur, puis rechargez la page.");
      message.tabIndex = -1;
      main.append(message);
      message.focus();
    }
  }

  async function refresh() {
    const version = ++refreshVersion;
    let state;
    try {
      state = await readOrRecordOutcome(story.id) ?? "ready";
    } catch {
      state = "unavailable";
    }
    if (version === refreshVersion) display(state);
  }

  channel?.addEventListener("message", event => {
    if (event.data === story.id) refresh();
  });
  window.addEventListener("pageshow", event => { if (event.persisted) refresh(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  refresh();
}

function renderWelcome(missing) {
  main.classList.add("welcome-page");
  const mark = el("div", "scan-mark");
  mark.setAttribute("aria-hidden", "true");
  mark.append(el("span", "", missing ? "?" : "e."));
  main.append(mark);
  if (missing) {
    header("Une piste introuvable", "Cet indice reste introuvable.", "Scannez à nouveau le QR code de votre carte ou demandez à votre enseignant de vérifier le lien.");
  } else {
    header("L’enquête commence ici", "Chaque détail compte.", "Résolvez la question sur votre carte, scannez son QR code, puis saisissez votre réponse pour découvrir une pièce de l’enquête.");
  }
}

const page = resolvePage(window.location.search, stories);
if (page.type === "story") startStoryPage(page.item);
else renderWelcome(page.type === "missing");
