/* ============================
       Data (can be fetched from API)
       ============================ */
const RECIPES = [
  {
    id: "carbonara",
    title: "Spaghetti Carbonara",
    cuisine: "italian",
    time: 25,
    serves: 2,
    difficulty: "Medium",
    img: "https://www.twopeasandtheirpod.com/wp-content/uploads/2023/01/Spaghetti-Carbonara168766.jpg",
    desc: "A classic Italian pasta dish with creamy sauce and crispy pancetta.",
    ingredients: [
      "200g Spaghetti",
      "100g Pancetta",
      "2 Eggs",
      "50g Parmesan",
      "Salt & Pepper",
    ],
    steps: [
      "Boil pasta until al dente.",
      "Cook pancetta until crispy.",
      "Whisk eggs with Parmesan.",
      "Mix everything together off heat.",
      "Serve hot with black pepper.",
    ],
  },
  {
    id: "greek-salad",
    title: "Greek Salad",
    cuisine: "mediterranean",
    time: 12,
    serves: 2,
    difficulty: "Easy",
    img: "https://www.cookingclassy.com/wp-content/uploads/2018/02/greek-salad-1.jpg",
    desc: "A refreshing Mediterranean salad with veggies, olives, and feta cheese.",
    ingredients: [
      "Tomatoes",
      "Cucumber",
      "Red Onion",
      "Olives",
      "Feta Cheese",
      "Olive Oil",
      "Lemon",
    ],
    steps: [
      "Chop vegetables evenly.",
      "Add olives and feta cubes.",
      "Drizzle olive oil & lemon juice.",
      "Season with salt & oregano.",
      "Mix gently & serve fresh.",
    ],
  },
  {
    id: "brownies",
    title: "Chocolate Brownies",
    cuisine: "dessert",
    time: 35,
    serves: 8,
    difficulty: "Easy",
    img: "https://www.recipetineats.com/wp-content/uploads/2020/03/Brownies_0-SQ.jpg",
    desc: "Rich, fudgy brownies that melt in your mouth.",
    ingredients: [
      "200g Dark Chocolate",
      "150g Butter",
      "3 Eggs",
      "200g Sugar",
      "100g Flour",
    ],
    steps: [
      "Melt chocolate and butter.",
      "Whisk eggs with sugar.",
      "Mix in chocolate mixture.",
      "Fold in flour gently.",
      "Bake at 180°C for 25 mins.",
    ],
  },
  {
    id: "paneer",
    title: "Paneer Butter Masala",
    cuisine: "indian",
    time: 40,
    serves: 3,
    difficulty: "Medium",
    img: "https://www.vegrecipesofindia.com/wp-content/uploads/2020/01/paneer-butter-masala-4.jpg",
    desc: "A rich and creamy North Indian curry made with paneer, butter, and aromatic spices.",
    ingredients: [
      "200g Paneer",
      "2 Onions",
      "3 Tomatoes",
      "Garlic & Ginger",
      "Butter & Cream",
      "Spices",
    ],
    steps: [
      "Sauté onions, garlic and ginger in butter.",
      "Add tomatoes and spices, cook until soft.",
      "Blend into a smooth gravy.",
      "Add paneer cubes and simmer with cream.",
      "Serve hot with naan or rice.",
    ],
  },
  {
    id: "tacos",
    title: "Mexican Tacos",
    cuisine: "mexican",
    time: 20,
    serves: 4,
    difficulty: "Easy",
    img: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=2b7a2f2d4002e02d2c4843d6e9f8f2b7",
    desc: "Soft tortillas filled with seasoned meat, veggies, and toppings.",
    ingredients: [
      "Tortillas",
      "Beef/Chicken",
      "Onion & Tomato",
      "Cheese",
      "Salsa",
      "Cilantro",
    ],
    steps: [
      "Cook seasoned meat.",
      "Warm tortillas.",
      "Assemble with veggies & cheese.",
      "Add salsa or guacamole.",
      "Serve hot.",
    ],
  },
  {
    id: "sushi",
    title: "Sushi Rolls",
    cuisine: "japanese",
    time: 45,
    serves: 2,
    difficulty: "Hard",
    img: "https://images.unsplash.com/photo-1553621042-f6e147245754?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=f14e0217d7ee6b5fe1b09d7d9e8b9b2f",
    desc: "Japanese rice rolls with fish, veggies, and seaweed.",
    ingredients: [
      "Sushi Rice",
      "Nori Sheets",
      "Fish or Veggies",
      "Soy Sauce",
      "Wasabi",
    ],
    steps: [
      "Cook sushi rice.",
      "Spread rice on nori.",
      "Add filling & roll tightly.",
      "Cut into pieces.",
      "Serve with soy sauce.",
    ],
  },
];

/* ============================
       Utilities
       ============================ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const debounce = (fn, ms = 220) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};

/* Local storage helpers */
const LS = {
  key: "recipes_state_v1",
  read() {
    try {
      return JSON.parse(localStorage.getItem(this.key) || "{}");
    } catch (e) {
      return {};
    }
  },
  write(obj) {
    localStorage.setItem(this.key, JSON.stringify(obj || {}));
  },
};

/* ============================
       Renderer & Interactions
       ============================ */
(function App() {
  const grid = $("#grid");
  const tpl = $("#cardTpl");
  const cuisineSelect = $("#cuisine");
  const searchInput = $("#search");
  const sortSelect = $("#sort");
  const modalBackdrop = $("#modalBackdrop");
  const modalClose = $("#modalClose");
  const modalImg = $("#modalImg");
  const modalTitle = $("#modalTitle");
  const modalDesc = $("#modalDesc");
  const modalIngredients = $("#modalIngredients");
  const modalSteps = $("#modalSteps");
  const modalStars = $("#modalStars");
  const modalFavorite = $("#modalFavorite");

  // state from LS: { favorites: {id: true}, ratings: {id: number} }
  const state = Object.assign({ favorites: {}, ratings: {} }, LS.read());

  // Create card element from recipe object
  function createCard(recipe, idx) {
    const node = tpl.content.cloneNode(true);
    const card = node.querySelector(".card");
    card.dataset.id = recipe.id;
    card.dataset.cuisine = recipe.cuisine;

    const img = node.querySelector("img");
    img.src = recipe.img;
    img.alt = recipe.title;

    node.querySelector(".recipe-title").textContent = recipe.title;
    node.querySelector(".desc").textContent = recipe.desc;
    node.querySelector(".time").textContent = recipe.time;
    node.querySelector(".cuisine").textContent = recipe.cuisine;
    node.querySelector(".servings").textContent = `${recipe.serves} servings`;
    node.querySelector(".difficulty").textContent = recipe.difficulty;

    // stars
    const starsWrap = node.querySelector(".stars");
    for (let i = 1; i <= 5; i++) {
      const s = document.createElement("span");
      s.tabIndex = 0;
      s.dataset.value = i;
      s.innerText = "★";
      s.setAttribute("role", "button");
      s.setAttribute("aria-label", `Rate ${i} star${i > 1 ? "s" : ""}`);
      if ((state.ratings[recipe.id] || 0) >= i) s.classList.add("active");
      starsWrap.appendChild(s);
    }

    // fav
    const favBtn = node.querySelector(".btn-fav");
    favBtn.setAttribute("aria-pressed", !!state.favorites[recipe.id]);
    favBtn.innerText = state.favorites[recipe.id] ? "❤" : "♡";
    if (state.favorites[recipe.id]) favBtn.classList.add("active");

    // open
    const open = node.querySelector('[data-action="open"]');
    open.dataset.id = recipe.id;

    return node;
  }

  // render all
  function render(recipes) {
    grid.innerHTML = "";
    const frag = document.createDocumentFragment();
    recipes.forEach((r, i) => frag.appendChild(createCard(r, i)));
    grid.appendChild(frag);
    observeLazyImages();
  }

  // apply filters & sort
  function queryAndRender() {
    const q = (searchInput.value || "").toLowerCase().trim();
    const cuisine = cuisineSelect.value;
    const sortBy = sortSelect.value;

    let res = RECIPES.filter((r) => {
      const matchCuisine = cuisine === "all" || r.cuisine === cuisine;
      const text = (
        r.title +
        " " +
        r.desc +
        " " +
        r.ingredients.join(" ")
      ).toLowerCase();
      const matchQuery = !q || text.includes(q);
      return matchCuisine && matchQuery;
    });

    if (sortBy === "rating") {
      res.sort(
        (a, b) =>
          (state.ratings[b.id] || 0) - (state.ratings[a.id] || 0) ||
          a.title.localeCompare(b.title)
      );
    } else if (sortBy === "time") {
      res.sort((a, b) => a.time - b.time);
    } // featured default order

    render(res);
  }

  // Debounced version
  const debouncedQuery = debounce(queryAndRender, 180);

  // Event delegation: star clicks, fav, open view
  document.body.addEventListener("click", (e) => {
    const star = e.target.closest(".stars span");
    if (star) {
      const card = e.target.closest(".card");
      const recipeId = card.dataset.id;
      const value = Number(star.dataset.value);
      setRating(recipeId, value);
      return;
    }

    const fav = e.target.closest(".btn-fav");
    if (fav) {
      const card = e.target.closest(".card");
      const recipeId = card.dataset.id;
      toggleFavorite(recipeId, fav);
      return;
    }

    const open = e.target.closest('[data-action="open"]');
    if (open) {
      const recipeId = open.dataset.id;
      openModal(recipeId);
      return;
    }
  });

  // keyboard support for star rating (enter/space)
  document.body.addEventListener("keydown", (e) => {
    if (
      (e.key === "Enter" || e.key === " ") &&
      e.target.closest(".stars span")
    ) {
      e.preventDefault();
      e.target.click();
    }
    // ESC to close modal
    if (e.key === "Escape" && modalBackdrop.style.display === "flex") {
      closeModal();
    }
  });

  // star hover effect (visual)
  document.body.addEventListener("mouseover", (e) => {
    const s = e.target.closest(".stars span");
    if (!s) return;
    const wrap = s.parentElement;
    const value = Number(s.dataset.value);
    wrap
      .querySelectorAll("span")
      .forEach((sp) =>
        sp.classList.toggle("active", Number(sp.dataset.value) <= value)
      );
  });
  document.body.addEventListener("mouseout", (e) => {
    const wrap = e.target.closest(".stars");
    if (!wrap) return;
    // restore from state
    const card = wrap.closest(".card");
    const id = card.dataset.id;
    const rating = state.ratings[id] || 0;
    wrap
      .querySelectorAll("span")
      .forEach((sp) =>
        sp.classList.toggle("active", Number(sp.dataset.value) <= rating)
      );
  });

  function setRating(id, value) {
    state.ratings[id] = value;
    LS.write(state);
    // update DOM: every card with that id
    $$(`.card[data-id="${id}"] .stars`).forEach((wrap) => {
      wrap
        .querySelectorAll("span")
        .forEach((sp) =>
          sp.classList.toggle("active", Number(sp.dataset.value) <= value)
        );
    });
    // if modal open for same id, update modal stars
    if (modalBackdrop.dataset.current === id)
      populateModalStars(id, modalStars, "#modal");
  }

  function toggleFavorite(id, btnElement) {
    const isFav = !!state.favorites[id];
    if (isFav) delete state.favorites[id];
    else state.favorites[id] = true;
    LS.write(state);

    // update DOM
    $$(`.card[data-id="${id}"] .btn-fav`).forEach((btn) => {
      btn.classList.toggle("active", !!state.favorites[id]);
      btn.innerText = state.favorites[id] ? "❤" : "♡";
      btn.setAttribute("aria-pressed", !!state.favorites[id]);
    });

    if (modalBackdrop.dataset.current === id) {
      modalFavorite.textContent = state.favorites[id]
        ? "Saved"
        : "Save Favorite";
    }
  }

  // Modal logic
  function openModal(id) {
    const recipe = RECIPES.find((r) => r.id === id);
    if (!recipe) return;
    modalBackdrop.style.display = "flex";
    modalBackdrop.setAttribute("aria-hidden", "false");
    modalBackdrop.dataset.current = id;

    modalImg.src = recipe.img;
    modalImg.alt = recipe.title;
    modalTitle.textContent = recipe.title;
    modalDesc.textContent = recipe.desc;

    modalIngredients.innerHTML = "";
    recipe.ingredients.forEach((ing) => {
      const li = document.createElement("li");
      li.textContent = ing;
      modalIngredients.appendChild(li);
    });

    modalSteps.innerHTML = "";
    recipe.steps.forEach((st) => {
      const li = document.createElement("li");
      li.textContent = st;
      modalSteps.appendChild(li);
    });

    modalFavorite.textContent = state.favorites[id] ? "Saved" : "Save Favorite";
    populateModalStars(id, modalStars, "#modal");

    // focus trap: move focus to close button
    setTimeout(() => modalClose.focus(), 50);
  }
  function closeModal() {
    modalBackdrop.style.display = "none";
    modalBackdrop.setAttribute("aria-hidden", "true");
    modalBackdrop.dataset.current = "";
  }

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  modalFavorite.addEventListener("click", () => {
    const id = modalBackdrop.dataset.current;
    toggleFavorite(id, null);
  });

  function populateModalStars(id, container) {
    container.innerHTML = "";
    const current = state.ratings[id] || 0;
    for (let i = 1; i <= 5; i++) {
      const s = document.createElement("span");
      s.innerText = "★";
      s.dataset.value = i;
      s.tabIndex = 0;
      s.setAttribute("role", "button");
      s.setAttribute("aria-label", `Rate ${i} stars`);
      if (i <= current) s.classList.add("active");
      s.addEventListener("click", () => setRating(id, i));
      s.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setRating(id, i);
        }
      });
      container.appendChild(s);
    }
  }

  // Lazy load via IntersectionObserver (images)
  function observeLazyImages() {
    const imgs = $$('img[loading="lazy"]', grid);
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const img = entry.target;
              // ensure it's loaded (images already have src set)
              img.dataset.loaded = "1";
              obs.unobserve(img);
            }
          });
        },
        { rootMargin: "120px" }
      );
      imgs.forEach((img) => io.observe(img));
    } else {
      // fallback: mark immediate
      imgs.forEach((i) => (i.dataset.loaded = "1"));
    }
  }

  // initial render
  queryAndRender();

  // wire up controls
  searchInput.addEventListener("input", debouncedQuery);
  cuisineSelect.addEventListener("change", queryAndRender);
  sortSelect.addEventListener("change", queryAndRender);

  // keyboard accessibility: focus first card when pressing Tab on search? optional
})();

// Save state on unload (already updated during interactions)
window.addEventListener("beforeunload", () => {
  // ensure saved
  // LS.write(state) // state is closed over in module; not needed
});
