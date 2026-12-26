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



// Load published designs into their selected website collection.
if (enquiryClient) {
  const collectionGrids = Array.from(document.querySelectorAll("#style-catalog > .style-grid"));
  const originalGallery = document.querySelector(".gallery-section .gallery");
  const collectionFor = (category, title) => {
    const value = String(category || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const name = String(title || "").toLowerCase();
    if (value.includes("our original creations") || value.includes("made with love")) return originalGallery;
    if (value.includes("little outfits") || value.includes("kidswear") || /\b(kids?|children)\b/.test(name)) return collectionGrids[2];
    if (value.includes("latest mannequin") || value.includes("our latest collection")) return collectionGrids[1];
    if (value.includes("explore our designs") || value.includes("designer frocks") || value.includes("frocks gowns")) return collectionGrids[0];
    return collectionGrids[0];
  };

  enquiryClient.from("gallery_items")
    .select("id,title,image_url,category,description")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
    .then(({ data, error }) => {
      if (error) { console.error("Could not load studio designs:", error); return; }
      document.querySelectorAll("#style-catalog .owner-gallery-card, .gallery-section .owner-gallery-original").forEach((card) => card.remove());
      const seenTitles = [new Set(), new Set(), new Set(), new Set()];
      (data || []).forEach((item) => {
        if (!item.image_url) return;
        const title = String(item.title || "Studio design").trim();
        const target = collectionFor(item.category, title);
        if (!target) return;
        const collectionIndex = target === originalGallery ? 3 : collectionGrids.indexOf(target);
        const titleKey = title.toLowerCase().replace(/\s+/g, " ");
        if (seenTitles[collectionIndex].has(titleKey)) return;
        seenTitles[collectionIndex].add(titleKey);

        if (target === originalGallery) {
          const img = document.createElement("img");
          img.className = "owner-gallery-original";
          img.src = item.image_url;
          img.alt = title;
          img.loading = "lazy";
          img.decoding = "async";
          target.appendChild(img);
          return;
        }

        const card = document.createElement("article");
        card.className = "style-card owner-gallery-card";
        const img = document.createElement("img");
        img.src = item.image_url;
        img.alt = title;
        img.loading = "lazy";
        img.decoding = "async";
        const details = document.createElement("div");
        const heading = document.createElement("h3");
        heading.textContent = title;
        details.appendChild(heading);
        if (item.description) {
          const description = document.createElement("p");
          description.textContent = item.description;
          details.appendChild(description);
        }
        const enquiryLink = document.createElement("a");
        enquiryLink.href = "#contact";
        enquiryLink.textContent = "Enquire about this style ↗";
        details.appendChild(enquiryLink);
        card.append(img, details);
        target.appendChild(card);
      });
    });
}


// Site-wide dress photo viewer with arrows, keyboard controls and mobile swipe.
(() => {
  const viewer = document.createElement("div");
  viewer.className = "photo-viewer";
  viewer.hidden = true;
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.setAttribute("aria-label", "Fashionista Studio photo viewer");
  viewer.innerHTML = '<button class="photo-viewer-close" type="button" aria-label="Close image">×</button><button class="photo-viewer-zoom" type="button" aria-label="Zoom image">＋</button><button class="photo-viewer-prev" type="button" aria-label="Previous image">‹</button><img class="photo-viewer-image" alt=""><button class="photo-viewer-next" type="button" aria-label="Next image">›</button><p class="photo-viewer-hint">Use arrows or swipe to browse · Tap + to zoom</p><span class="photo-viewer-count" aria-live="polite"></span>';
  document.body.appendChild(viewer);

  const preview = viewer.querySelector(".photo-viewer-image");
  const closeButton = viewer.querySelector(".photo-viewer-close");
  const zoomButton = viewer.querySelector(".photo-viewer-zoom");
  const prevButton = viewer.querySelector(".photo-viewer-prev");
  const nextButton = viewer.querySelector(".photo-viewer-next");
  const count = viewer.querySelector(".photo-viewer-count");
  let previousFocus = null;
  let currentIndex = 0;
  let zoomed = false;
  let touchStartX = 0;
  let touchStartY = 0;

  function images() {
    return Array.from(document.querySelectorAll("#main-content img")).filter((img) => {
      if (!img.getAttribute("src") || img.closest(".image-unavailable")) return false;
      return !(img.complete && img.naturalWidth === 0);
    });
  }

  function setZoom(enabled) {
    zoomed = enabled;
    preview.classList.toggle("is-zoomed", zoomed);
    zoomButton.textContent = zoomed ? "−" : "＋";
    zoomButton.setAttribute("aria-label", zoomed ? "Zoom out" : "Zoom image");
  }

  function showImage(index) {
    const all = images();
    if (!all.length) return;
    currentIndex = (index + all.length) % all.length;
    const image = all[currentIndex];
    preview.src = image.currentSrc || image.src;
    preview.alt = image.alt || "Fashionista Studio dress design";
    count.textContent = (currentIndex + 1) + " / " + all.length;
    setZoom(false);
  }

  function closeViewer() {
    viewer.hidden = true;
    document.body.classList.remove("photo-viewer-open");
    preview.removeAttribute("src");
    setZoom(false);
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }

  function openViewer(image) {
    const all = images();
    currentIndex = all.indexOf(image);
    if (currentIndex < 0) return;
    previousFocus = image;
    showImage(currentIndex);
    viewer.hidden = false;
    document.body.classList.add("photo-viewer-open");
    closeButton.focus();
  }

  // Delegation also supports gallery photos loaded later from the admin dashboard.
  document.addEventListener("click", (event) => {
    const image = event.target.closest("#main-content img");
    if (!image || viewer.contains(image)) return;
    event.preventDefault();
    openViewer(image);
  });

  document.addEventListener("keydown", (event) => {
    if (viewer.hidden) {
      const image = event.target.closest && event.target.closest("#main-content img");
      if (image && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        openViewer(image);
      }
      return;
    }
    if (event.key === "Escape") closeViewer();
    if (event.key === "ArrowLeft") { event.preventDefault(); showImage(currentIndex - 1); }
    if (event.key === "ArrowRight") { event.preventDefault(); showImage(currentIndex + 1); }
    if (event.key === "Tab") {
      const controls = [closeButton, zoomButton, prevButton, nextButton];
      const index = controls.indexOf(document.activeElement);
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        controls[controls.length - 1].focus();
      } else if (!event.shiftKey && index === controls.length - 1) {
        event.preventDefault();
        controls[0].focus();
      }
    }
  });

  document.querySelectorAll("#main-content img").forEach((image) => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", (image.alt || "Dress photo") + " — open photo viewer");
  });

  const main = document.getElementById("main-content");
  if (main && "MutationObserver" in window) {
    new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (!(node instanceof Element)) return;
        const addedImages = node.matches("img") ? [node] : Array.from(node.querySelectorAll("img"));
        addedImages.forEach((image) => {
          image.tabIndex = 0;
          image.setAttribute("role", "button");
          image.setAttribute("aria-label", (image.alt || "Dress photo") + " — open photo viewer");
        });
      }));
    }).observe(main, { childList: true, subtree: true });
  }

  closeButton.addEventListener("click", closeViewer);
  zoomButton.addEventListener("click", () => setZoom(!zoomed));
  preview.addEventListener("click", () => setZoom(!zoomed));
  prevButton.addEventListener("click", () => showImage(currentIndex - 1));
  nextButton.addEventListener("click", () => showImage(currentIndex + 1));
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) closeViewer();
  });
  viewer.addEventListener("touchstart", (event) => {
    if (event.touches.length !== 1) return;
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  }, { passive: true });
  viewer.addEventListener("touchend", (event) => {
    if (event.changedTouches.length !== 1 || zoomed) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    const deltaY = event.changedTouches[0].clientY - touchStartY;
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      showImage(currentIndex + (deltaX < 0 ? 1 : -1));
    }
  }, { passive: true });
})();