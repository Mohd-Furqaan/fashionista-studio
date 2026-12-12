// FASHIONISTA STUDIO — site interactions
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".main-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      menuButton.focus();
    }
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    });
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Add the studio's WhatsApp number here, including country code, without + or spaces.
// Example format for India: 91XXXXXXXXXX
const WHATSAPP_NUMBER = "";

const enquiryForm = document.getElementById("enquiry-form");
const formNote = document.getElementById("form-note");

if (enquiryForm) {
  enquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(enquiryForm);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const interest = String(formData.get("interest") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!WHATSAPP_NUMBER) {
      if (formNote) formNote.textContent = "Your details have not been sent. The studio WhatsApp number still needs to be connected.";
      return;
    }

    const text = [
      "Hello FASHIONISTA STUDIO!",
      "My name is " + name + ".",
      "My phone number: " + phone,
      "I am interested in: " + interest + ".",
      message ? "Message: " + message : ""
    ].filter(Boolean).join("\n");

    const whatsappUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
    const whatsappWindow = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    if (formNote) {
      formNote.textContent = whatsappWindow
        ? "WhatsApp opened with your enquiry. Please review it and press Send."
        : "Your browser may have blocked WhatsApp. Please allow pop-ups and try again.";
    }
  });
}