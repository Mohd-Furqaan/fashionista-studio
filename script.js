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

// Public enquiry form uses Supabase. Gallery photos and videos are static
// files in /assets and are not uploaded to Supabase.
const SUPABASE_URL = "https://mpqmyhayxqgbnrasocoy.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_-6iOENJ7654EEYC_QOUi_Q_Dl5eL5MM";
let enquiryClient = null;

if (window.supabase && typeof window.supabase.createClient === "function") {
  try {
    enquiryClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  } catch (error) {
    console.error("Could not initialise the enquiry service:", error);
  }
}

const enquiryForm = document.getElementById("enquiry-form");
const formNote = document.getElementById("form-note");

if (enquiryForm) {
  enquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(enquiryForm);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const interest = String(formData.get("interest") || "").trim();
    const details = String(formData.get("message") || "").trim();
    const submit = enquiryForm.querySelector('button[type="submit"]');

    if (name.length < 2 || name.length > 100 || phone.length < 7 || phone.length > 25 || interest.length > 120 || details.length > 3000) {\n      if (formNote) formNote.textContent = "Please check your details: name (2–100 characters), phone (7–25 characters), and message (up to 3,000 characters).";\n      return;\n    }\n\n    if (!name || !phone || !interest) {
      if (formNote) formNote.textContent = "Please enter your name, phone number and the service you need.";
      return;
    }

    if (!enquiryClient) {
      if (formNote) formNote.textContent = "The online enquiry service is temporarily unavailable. Please email bintsaba76@gmail.com.";
      return;
    }

    if (submit) {
      submit.disabled = true;
      submit.textContent = "Sending enquiry…";
    }
    if (formNote) formNote.textContent = "Submitting your enquiry securely…";

    try {
      const { error } = await enquiryClient.from("enquiries").insert({
        customer_name: name,
        phone,
        service_interest: interest,
        details: details || null,
        status: "New"
      });

      if (error) throw error;

      enquiryForm.reset();
      if (formNote) formNote.textContent = "Thank you! Your enquiry has been received. Fashionista Studio will contact you soon.";
    } catch (error) {
      console.error("Enquiry submission failed:", error);
      if (formNote) formNote.textContent = "We could not submit your enquiry right now. Please try again or email bintsaba76@gmail.com.";
    } finally {
      if (submit) {
        submit.disabled = false;
        submit.innerHTML = 'Send Enquiry <span>↗</span>';
      }
    }
  });
}
