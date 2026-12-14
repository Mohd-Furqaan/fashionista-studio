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

// Public enquiry form and owner-managed design gallery use Supabase.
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

    if (name.length < 2 || name.length > 100 || phone.length < 7 || phone.length > 25 || interest.length > 120 || details.length > 3000) {
      if (formNote) formNote.textContent = "Please check your details: name (2–100 characters), phone (7–25 characters), and message (up to 3,000 characters).";
      return;
    }

    if (!name || !phone || !interest) {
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



 // Append designs published by the owner in the admin dashboard.
if (enquiryClient) {
  const publicGallery = document.querySelector(".gallery");
  if (publicGallery) {
    enquiryClient.from("gallery_items").select("id,title,image_url")
      .eq("is_published", true).order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { console.error("Could not load studio designs:", error); return; }
        (data || []).forEach((item) => {
          if (!item.image_url) return;
          const img = document.createElement("img");
          img.className = "owner-gallery-photo";
          img.src = item.image_url;
          img.alt = item.title || "Fashionista Studio original design";
          img.loading = "lazy"; img.decoding = "async";
          publicGallery.appendChild(img);
        });
      });
  }
}


// Accessible full-screen viewer for every image in the original studio gallery,
// including photos loaded later from the owner admin dashboard.
(() => {
  const gallery = document.querySelector(".gallery");
  if (!gallery) return;

  const viewer = document.createElement("div");
  viewer.className = "photo-viewer";
  viewer.hidden = true;
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.setAttribute("aria-label", "Dress photo viewer");
  viewer.innerHTML = `
    <button class="photo-viewer-close" type="button" aria-label="Close image">×</button>
    <button class="photo-viewer-zoom" type="button" aria-label="Zoom image">＋</button>
    <img class="photo-viewer-image" alt="">
    <p class="photo-viewer-hint">Tap the image or use + to zoom · Pinch to zoom on mobile</p>
  `;
  document.body.appendChild(viewer);

  const preview = viewer.querySelector(".photo-viewer-image");
  const closeButton = viewer.querySelector(".photo-viewer-close");
  const zoomButton = viewer.querySelector(".photo-viewer-zoom");
  let previousFocus = null;
  let zoomed = false;

  function setZoom(next) {
    zoomed = next;
    preview.classList.toggle("is-zoomed", zoomed);
    zoomButton.textContent = zoomed ? "−" : "＋";
    zoomButton.setAttribute("aria-label", zoomed ? "Zoom out" : "Zoom image");
  }

  function closeViewer() {
    viewer.hidden = true;
    document.body.classList.remove("photo-viewer-open");
    preview.removeAttribute("src");
    setZoom(false);
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }

  gallery.addEventListener("click", (event) => {
    const image = event.target.closest("img");
    if (!image || !gallery.contains(image)) return;
    event.preventDefault();
    previousFocus = image;
    preview.src = image.currentSrc || image.src;
    preview.alt = image.alt || "Fashionista Studio dress design";
    viewer.hidden = false;
    document.body.classList.add("photo-viewer-open");
    setZoom(false);
    closeButton.focus();
  });

  closeButton.addEventListener("click", closeViewer);
  zoomButton.addEventListener("click", () => setZoom(!zoomed));
  preview.addEventListener("click", () => setZoom(!zoomed));
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) closeViewer();
  });
  document.addEventListener("keydown", (event) => {
    if (viewer.hidden) return;
    if (event.key === "Escape") closeViewer();
    if (event.key === "Tab") {
      event.preventDefault();
      (document.activeElement === closeButton ? zoomButton : closeButton).focus();
    }
  });
})();
