/* script.js - عند عزيز
   The script is loaded at the end of <body>, so every element already exists.
   Elements that are not on the current page are null, so we check before using them. */

/* ---------- Select the elements we need ---------- */
const menuButton = document.querySelector("#menu-button");
const menuList = document.querySelector("#menu ul");
const openStatus = document.querySelector("#open-status");
const searchBox = document.querySelector("#search");
const noResults = document.querySelector("#no-results");
const productCards = document.querySelectorAll(".product");
const addButtons = document.querySelectorAll(".add-button");
const clearButton = document.querySelector("#clear-button");
const panierList = document.querySelector("#panier-list");
const panierTotal = document.querySelector("#panier-total");
const panierEmpty = document.querySelector("#panier-empty");
const form = document.querySelector("#contact-form");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const messageInput = document.querySelector("#message");
const successBox = document.querySelector("#form-success");

/* ---------- Feature 1: hamburger menu on phones ---------- */
function toggleMenu() {
  menuList.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", menuList.classList.contains("open"));
}
menuButton.addEventListener("click", toggleMenu);

/* ---------- Feature 2: "open now / closed now" badge ---------- */
// day: 0 = Sunday ... 6 = Saturday. Uses the visitor's device clock.
function isOpenNow(day, hour) {
  if (day === 0) {
    return hour >= 8 && hour < 13;   // Sunday 8am - 1pm
  }
  return hour >= 8 && hour < 22;     // Monday to Saturday 8am - 10pm
}

function showOpenStatus() {
  const now = new Date();
  if (isOpenNow(now.getDay(), now.getHours())) {
    openStatus.textContent = "Nous sommes ouverts - مفتوح توا";
    openStatus.classList.add("open");
  } else {
    openStatus.textContent = "Nous sommes fermés - مسكر توا";
    openStatus.classList.add("closed");
  }
}

if (openStatus !== null) {
  showOpenStatus();
}

/* ---------- Feature 3: product search ---------- */
function filterProducts() {
  const words = searchBox.value.trim().toLowerCase();
  let found = 0;
  for (let i = 0; i < productCards.length; i++) {
    const arabicName = productCards[i].querySelector("h2").textContent;
    const frenchName = productCards[i].querySelector(".fr-name").textContent;
    const text = (arabicName + " " + frenchName).toLowerCase();
    if (text.includes(words)) {
      productCards[i].hidden = false;
      found++;
    } else {
      productCards[i].hidden = true;
    }
  }
  noResults.hidden = found > 0;
}

if (searchBox !== null) {
  searchBox.addEventListener("input", filterProducts);
}

/* ---------- Feature 4: panier (prices in millimes to avoid decimal errors) ---------- */
let panier = [];   // each item: { name: "...", price: 495 }

function formatPrice(millimes) {
  return (millimes / 1000).toFixed(3) + " dt";
}

function showPanier() {
  panierList.textContent = "";
  let total = 0;
  for (let i = 0; i < panier.length; i++) {
    const line = document.createElement("li");
    line.textContent = panier[i].name + " - " + formatPrice(panier[i].price) + " ";
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Retirer";
    removeButton.addEventListener("click", function () {
      removeFromPanier(i);
    });
    line.appendChild(removeButton);
    panierList.appendChild(line);
    total += panier[i].price;
  }
  panierTotal.textContent = formatPrice(total);
  panierEmpty.hidden = panier.length > 0;
}

function addToPanier(event) {
  const name = event.target.getAttribute("data-name");
  const price = Number(event.target.getAttribute("data-price"));  // attributes are text: convert first
  panier.push({ name: name, price: price });
  showPanier();
}

function removeFromPanier(index) {
  panier.splice(index, 1);
  showPanier();
}

function clearPanier() {
  panier = [];
  showPanier();
}

if (panierList !== null) {
  for (let i = 0; i < addButtons.length; i++) {
    addButtons[i].addEventListener("click", addToPanier);
  }
  clearButton.addEventListener("click", clearPanier);
  showPanier();
}

/* ---------- Contact form validation: one small function per rule ---------- */
function showError(input, text) {
  document.querySelector("#" + input.id + "-error").textContent = text;
  input.classList.add("invalid");
}

function clearError(input) {
  document.querySelector("#" + input.id + "-error").textContent = "";
  input.classList.remove("invalid");
}

// Rule 1: required + minimum length
function validateName() {
  const value = nameInput.value.trim();   // read INSIDE the function
  if (value === "") {
    showError(nameInput, "Veuillez saisir votre nom.");
    return false;
  }
  if (value.length < 2) {
    showError(nameInput, "Votre nom doit contenir au moins 2 caractères.");
    return false;
  }
  clearError(nameInput);
  return true;
}

// Rule 2: format (needs "@", then a "." after it, no spaces)
function validateEmail() {
  const value = emailInput.value.trim();
  if (value === "") {
    showError(emailInput, "Veuillez saisir votre e-mail.");
    return false;
  }
  const atPosition = value.indexOf("@");
  const lastDot = value.lastIndexOf(".");
  if (atPosition < 1 || lastDot < atPosition + 2 || lastDot === value.length - 1 || value.includes(" ")) {
    showError(emailInput, "Saisissez un e-mail valide, par exemple nom@exemple.com.");
    return false;
  }
  clearError(emailInput);
  return true;
}

// Rule 3: length range
function validateMessage() {
  const value = messageInput.value.trim();
  if (value.length < 10) {
    showError(messageInput, "Votre message doit contenir au moins 10 caractères.");
    return false;
  }
  if (value.length > 500) {
    showError(messageInput, "Votre message ne doit pas dépasser 500 caractères.");
    return false;
  }
  clearError(messageInput);
  return true;
}

function handleSubmit(event) {
  event.preventDefault();          // stop the page from reloading
  successBox.hidden = true;        // remove an old success message
  const nameOk = validateName();   // call EVERY validator so all errors show at once
  const emailOk = validateEmail();
  const messageOk = validateMessage();
  if (nameOk && emailOk && messageOk) {
    successBox.textContent = "Merci " + nameInput.value.trim() + " ! Vous recevrez nos promotions et événements.";
    successBox.hidden = false;
    form.reset();
  }
}

if (form !== null) {
  form.addEventListener("submit", handleSubmit);
  nameInput.addEventListener("blur", validateName);
  emailInput.addEventListener("blur", validateEmail);
  messageInput.addEventListener("blur", validateMessage);
}
