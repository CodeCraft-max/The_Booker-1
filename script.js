// ============================================================
// THE BOOKER — catalog data
// ============================================================
const BOOKS = [
  { title: "Moby-Dick", author: "Herman Melville", genre: "Fiction", call: "813.3 MEL",
    desc: "A sea captain, a whale, and every reason not to go looking for either." , image: "./assets/moby-dick.jpg"},
  { title: "Pride and Prejudice", author: "Jane Austen", genre: "Fiction", call: "823.7 AUS",
    desc: "Two people who dislike each other, mostly correctly, sort it out." , image: "./assets/pride-and-prejudice.webp"},
  { title: "Frankenstein", author: "Mary Shelley", genre: "Fiction", call: "823.7 SHE",
    desc: "A student builds a person and skips straight past the instructions." , image: "./assets/frankenstein.jpg"},
  { title: "The Odyssey", author: "Homer", genre: "Poetry", call: "883 HOM",
    desc: "One man's ten-year commute home, narrated at length." , image: "./assets/odyssey-cover.jpg"},
  { title: "Dracula", author: "Bram Stoker", genre: "Mystery", call: "823.8 STO",
    desc: "A property closing goes badly for absolutely everyone involved." , image: "./assets/dracula.jpg"},
  { title: "Jane Eyre", author: "Charlotte Brontë", genre: "Fiction", call: "823.8 BRO",
    desc: "A governess, a secret, and a house that should be condemned." , image: "./assets/jane-eyre.jpg"},
  { title: "Alice's Adventures in Wonderland", author: "Lewis Carroll", genre: "Fiction", call: "823.8 CAR",
    desc: "A girl falls down a hole and negotiates with the local wildlife." , image: "./assets/alice.jpg"},
  { title: "Meditations", author: "Marcus Aurelius", genre: "Philosophy", call: "180 AUR",
    desc: "An emperor's private notes to himself. Still holds up." , image: "./assets/meditations.jpg"},
  { title: "On the Origin of Species", author: "Charles Darwin", genre: "Science", call: "576.8 DAR",
    desc: "A patient explanation of why the finches all look a little different." , image: "./assets/origin-of-species.jpg"},
  { title: "A Tale of Two Cities", author: "Charles Dickens", genre: "History", call: "823.8 DIC",
    desc: "Two capitals, one revolution, and an opening line that still works." , image: "./assets/a-tale-of-two-cities.jpg"},
  { title: "War and Peace", author: "Leo Tolstoy", genre: "Fiction", call: "891.7 TOL",
    desc: "Everyone in Russia, all at once, over a very long winter." , image: "./assets/war-and-peace.jpg"},
  { title: "A Study in Scarlet", author: "Arthur Conan Doyle", genre: "Mystery", call: "823.8 DOY",
    desc: "A detective explains himself, at length, and is usually right." , image: "./assets/study-in-scarlet.jpg"},
];

const GENRE_CLASS = {
  Fiction: "fiction", Poetry: "poetry", Philosophy: "philosophy",
  Science: "science", Mystery: "mystery", History: "history",
};

const STAMP_MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

function randomDueStamp() {
  const month = STAMP_MONTHS[Math.floor(Math.random() * 12)];
  const day = 1 + Math.floor(Math.random() * 27);
  return `DUE ${month} ${day}`;
}

// ============================================================
// RENDER CATALOG
// ============================================================
const cardsEl = document.getElementById("indexCards");
const countEl = document.getElementById("catalogCount");
const noResultsEl = document.getElementById("noResults");

let activeFilter = "all";
let activeQuery = "";

function renderCards() {
  const filtered = BOOKS.filter(b => {
    const matchesGenre = activeFilter === "all" || b.genre === activeFilter;
    const q = activeQuery.trim().toLowerCase();
    const matchesQuery = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    return matchesGenre && matchesQuery;
  });

  cardsEl.innerHTML = "";
  filtered.forEach((book, i) => {
    const card = document.createElement("article");
    card.className = "index-card";
    card.innerHTML = `
      <span class="ic-due-stamp" data-role="stamp"></span>
      <span class="ic-call">${book.call}</span>
      <span class="ic-spine" style="background:var(--c-${GENRE_CLASS[book.genre]})"></span>
      <h3 class="ic-title">${book.title}</h3>
      <p class="ic-author">${book.author}</p>
      <p class="ic-desc">${book.desc}</p>
      <div class="ic-footer">
        <span class="ic-genre">${book.genre}</span>
        <div class="ic-actions">
          <button class="ic-360" type="button" data-role="view360">View 360° cover</button>
          <button class="ic-checkout" type="button" data-role="checkout">Check out</button>
        </div>
      </div>
    `;
    const btn = card.querySelector('[data-role="checkout"]');
    const stamp = card.querySelector('[data-role="stamp"]');
    btn.addEventListener("click", () => {
      btn.textContent = "Checked out";
      btn.disabled = true;
      stamp.textContent = randomDueStamp();
      stamp.classList.add("show");
    });

    const view360Btn = card.querySelector('[data-role="view360"]');
    if (view360Btn) {
      view360Btn.addEventListener("click", () => openBookViewer(book));
    }

    cardsEl.appendChild(card);
  });

  countEl.textContent = `${filtered.length} of ${BOOKS.length} cards showing`;
  noResultsEl.hidden = filtered.length !== 0;
  cardsEl.style.display = filtered.length === 0 ? "none" : "grid";
}

// ============================================================
// ALL BOOKS — 360° COVER VIEWER
// ============================================================
let bookModal = null;
let currentBook = null;

function createBookViewer() {
  if (bookModal) return bookModal;

  bookModal = document.createElement("div");
  bookModal.className = "book360-modal";
  bookModal.setAttribute("aria-hidden", "true");
  bookModal.innerHTML = `
    <div class="book360-backdrop" data-role="book360-close"></div>
    <div class="book360-dialog" role="dialog" aria-modal="true" aria-labelledby="book360Title">
      <button class="book360-close" type="button" data-role="book360-close" aria-label="Close 360° cover viewer">×</button>
      <p class="book360-label">THE BOOKER · 360° COVER</p>
      <h2 id="book360Title">Book</h2>
      <p class="book360-author" id="book360Author"></p>

      <div class="book360-stage">
        <div class="book360-book" id="book360Object">
          <div class="book360-face">
            <img id="book360Image" src="" alt="">
          </div>
          <div class="book360-back">
            <span id="book360BackTitle">THE BOOKER</span>
            <small id="book360BackMeta"></small>
            <i>PUBLIC READING ROOM</i>
          </div>
        </div>
      </div>

      <button class="book360-spin" type="button" data-role="book360-spin">↻ Spin 360° again</button>
      <p class="book360-hint">Every cover rotates a complete 360° to reveal the back of the book.</p>
    </div>
  `;

  document.body.appendChild(bookModal);

  bookModal.querySelectorAll('[data-role="book360-close"]').forEach(el => {
    el.addEventListener("click", closeBookViewer);
  });

  bookModal.querySelector('[data-role="book360-spin"]').addEventListener("click", spinBook);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && bookModal?.classList.contains("is-open")) {
      closeBookViewer();
    }
  });

  return bookModal;
}

function spinBook() {
  const book = bookModal.querySelector("#book360Object");
  book.classList.remove("book360-spin-animation");
  void book.offsetWidth;
  book.classList.add("book360-spin-animation");
}

function openBookViewer(book) {
  currentBook = book;
  createBookViewer();

  const image = bookModal.querySelector("#book360Image");
  const title = bookModal.querySelector("#book360Title");
  const author = bookModal.querySelector("#book360Author");
  const backTitle = bookModal.querySelector("#book360BackTitle");
  const backMeta = bookModal.querySelector("#book360BackMeta");

  image.src = book.image;
  image.alt = `${book.title} by ${book.author} — book cover`;
  title.textContent = book.title;
  author.textContent = `by ${book.author}`;
  backTitle.textContent = book.title.toUpperCase();
  backMeta.textContent = `${book.author} · ${book.genre}`;

  bookModal.classList.add("is-open");
  bookModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("book360-viewer-open");

  // Let the image update before starting the animation.
  requestAnimationFrame(() => spinBook());
}

function closeBookViewer() {
  if (!bookModal) return;
  bookModal.classList.remove("is-open");
  bookModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("book360-viewer-open");
  currentBook = null;
}

// drawer tab filtering
const drawerButtons = document.querySelectorAll(".drawer");
drawerButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    drawerButtons.forEach(b => b.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");
    activeFilter = btn.dataset.filter;
    renderCards();
  });
});

// hero search wired to the catalog
const heroSearchForm = document.getElementById("heroSearchForm");
const heroSearchInput = document.getElementById("heroSearch");
heroSearchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  activeQuery = heroSearchInput.value;
  renderCards();
  document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
});
heroSearchInput.addEventListener("input", () => {
  activeQuery = heroSearchInput.value;
  renderCards();
});

renderCards();

// ============================================================
// NAV TOGGLE (mobile)
// ============================================================
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");
navToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});
mainNav.querySelectorAll("a").forEach(a => {
  a.addEventListener("click", () => {
    mainNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

// ============================================================
// JOIN FORM
// ============================================================
const joinForm = document.getElementById("joinForm");
const joinConfirm = document.getElementById("joinConfirm");
joinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("joinName").value.trim();
  joinConfirm.textContent = `Card issued for ${name || "you"} — pick it up at the front desk.`;
  joinForm.reset();
});

// ============================================================
// NEWSLETTER FORM
// ============================================================
const newsletterForm = document.getElementById("newsletterForm");
newsletterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const btn = newsletterForm.querySelector("button");
  const original = btn.textContent;
  btn.textContent = "Subscribed";
  newsletterForm.reset();
  setTimeout(() => { btn.textContent = original; }, 2500);
});

// ============================================================
// FOOTER YEAR
// ============================================================
document.getElementById("year").textContent = new Date().getFullYear();