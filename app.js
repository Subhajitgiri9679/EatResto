const paths = {
  logo: "M3 16a9 9 0 0 1 18 0H3ZM1 20h22M12 7V4M10 4h4M7 13l2-2",
  home: "M3 10L12 3l9 7v11h-6v-7H9v7H3Z",
  heart: "M12 21C-9 8 6-2 12 7c6-9 21 1 0 14Z",
  chat: "M4 17a9 9 0 1 1 4 3l-6 2Z M8 10h8m-8 4h5",
  orders: "M5 3h14v19l-4-2-3 2-3-2-4 2Z M9 8h6m-6 5h6",
  pin: "M12 22S4 14 4 9a8 8 0 0 1 16 0q0 5-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  cart: "M4 7h16l1 14H3ZM8 9V6a4 4 0 0 1 8 0v3",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6",
  filter: "M3 7h8m4 0h6M3 17h3m4 0h11M11 4v6M7 14v6",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
};
const icon = (n) =>
    '<svg viewBox="0 0 24 24"><path d="' + paths[n] + '"/></svg>',
  $ = (q) => document.querySelector(q),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
// Menu and orders come from the Node server.
let shops = [],
  foods = [],
  orders = [];
let storageKey;
let data = {
    area: "New Town",
    cart: {},
    fav: [],
  },
  page = "home",
  shop = 0,
  category = -1,
  query = "",
  slide = 0,
  sort = 0,
  historyTab = false,
  messages = [],
  previous = "home";
let { cart, fav } = data;
const save = () => (localStorage[storageKey] = JSON.stringify(data)),
  keys = () => Object.keys(cart),
  qty = () => Object.values(cart).reduce((a, b) => a + b, 0),
  total = () => keys().reduce((a, k) => a + foods[k].price * cart[k], 0),
  discount = () => (orders.length ? 0 : Math.round(total() * 0.3));
const photo = (i, c = "thumb") =>
    '<div class="photo ' +
    (i >= 12 ? "market " : i >= 6 ? "extra " : "") +
    c +
    '" style="--x:' +
    (i >= 12 ? ((i % 4) * 100) / 3 : (i % 3) * 50) +
    "%;--y:" +
    (i >= 12 ? Math.floor((i - 12) / 4) * 50 : Math.floor((i % 6) / 3) * 100) +
    '%"></div>',
  cover = (i) =>
    '<div class="cover">' +
    photo(i, "") +
    '<span class="time">' +
    icon("clock") +
    " " +
    shops[i][4] +
    "–" +
    (shops[i][4] + 5) +
    " min</span></div>",
  rating = (i) => '<span class="rating"><i>★</i> ' + shops[i][3] + "</span>",
  heart = (i) =>
    '<button aria-label="Favourite ' +
    shops[i][0] +
    '" aria-pressed="' +
    fav.includes(i) +
    '" class="circle heart ' +
    (fav.includes(i) ? "on" : "") +
    '" onclick="like(' +
    i +
    ')">' +
    icon("heart") +
    "</button>";
// Navigation and shared components
let signedIn = false,
  redirect = null,
  fast = false,
  topRated = false;
function login(next = null) {
  redirect = next;
  $("#login").hidden = false;
  document.body.classList.add("modal");
  $("#login .closeLogin").focus();
}
function closeLogin() {
  $("#login").hidden = true;
  document.body.classList.remove("modal");
  redirect = null;
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLogin();
});
function go(p) {
  if (!signedIn && ["checkout", "orders"].includes(p)) return login(p);

  if (p === "cart" || p === "area") previous = page === p ? "home" : page;
  page = p;
  render();
  scrollTo(0, 0);
}
function home() {
  query = "";
  category = -1;
  fast = topRated = false;
  sort = 0;
  go("home");
}
function menu(i) {
  shop = i;
  go("menu");
}
function like(i) {
  fav.includes(i) ? fav.splice(fav.indexOf(i), 1) : fav.push(i);
  save();
  render();
}
const logo = '<img class="wordmark" src="logo.svg" alt="Eat Resto">';
function header() {
  document.body.classList.toggle("landing", page === "home");
  $("header").innerHTML =
    `<button class="brand row" onclick="home()">${page === "home" ? '<svg viewBox="0 0 24 24"><path d="M4 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M19 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M4 18h9l4-9-1-4h-3M19 18l-2-9M4 12h8l1 6M2 8h7V4H2z"/></svg> Food delivery' : logo}</button>
 <nav>${["home", "heart", "orders", "chat"].map((n, i) => `<button class="${page === n ? "active" : ""}" onclick="${i ? "go('" + n + "')" : "home()"}">${icon(n)}${["Home", "Favourites", "Orders", "Chat"][i]}</button>`).join("")}</nav>
 <button class="account" onclick="${signedIn ? "signOut()" : "login()"}">${signedIn ? "Log out" : "Log in"}</button>
 <button class="pill" onclick="go('cart')" aria-label="Cart">${icon("cart")} Cart ${qty() ? '<span class="count">' + qty() + "</span>" : ""}</button>`;
  $("footer").innerHTML =
    `<div class="row between"><button onclick="home()">${logo}</button><button onclick="go('chat')">Menu help</button><button onclick="go('orders')">My orders</button><button onclick="scrollTo(0,0)">Back to top ↑</button></div><p>© Eat Resto · Kolkata, India · Demo ordering</p>`;
}
// Preserve the original dish indices for stored carts and orders.
function restaurantIds() {
  const first = [6, 1, 0, 12, 8, 2, 3, 7, 4, 5];
  return [
    ...first.filter((i) => shops[i]),
    ...shops.map((_, i) => i).filter((i) => !first.includes(i)),
  ];
}
function cuisineIds() {
  const seen = new Set();
  return restaurantIds().filter((i) => {
    const name = shops[i][1];
    if (seen.has(name)) return false;
    seen.add(name);
    return true;
  });
}
function fromPrice(i) {
  return Math.min(...foods.filter((f) => f.i === i).map((f) => f.price));
}
function discover() {
  return `<section class="discover"><div class="intro"><h1>${logo}</h1><p>Discover the best food in <strong>Kolkata</strong></p>
 <form class="finder row" onsubmit="event.preventDefault();showResults()">
 <button type="button" class="location row" onclick="go('area')">${icon("pin")}<span>${esc(data.area)}, Kolkata</span><b>▾</b></button>
 <div class="row term">${icon("search")}<input aria-label="Search restaurants or dishes" type="search" placeholder="Search for a restaurant, cuisine or dish" value="${esc(query)}" oninput="filterFood(this.value)"></div>
 <button class="find" aria-label="Search">Search</button></form></div></section>
 <section class="explore"><div class="row between"><h2>What's on your mind?</h2><div class="row"><button class="round" aria-label="Previous cuisines" onclick="rotate(-1)">‹</button><button class="round" aria-label="Next cuisines" onclick="rotate(1)">›</button></div></div>
 <div class="cuisines">${cuisineIds()
   .map(
     (i) =>
       `<button class="cat ${category === i ? "chosen" : ""}" aria-pressed="${category === i}" onclick="categoryPick(${i})">${photo(i, "disc")}${shops[i][1]}</button>`,
   )
   .join("")}</div></section>
 <section id="results">${results()}</section>`;
}
function rotate(direction) {
  const strip = $(".cuisines");
  if (strip.scrollWidth > strip.clientWidth + 2) {
    const end = strip.scrollWidth - strip.clientWidth;
    strip.scrollTo({
      left:
        direction > 0 && strip.scrollLeft >= end - 2
          ? 0
          : direction < 0 && strip.scrollLeft <= 2
            ? end
            : strip.scrollLeft + direction * 216,
      behavior: "smooth",
    });
  } else if (direction > 0) strip.append(strip.firstElementChild);
  else strip.prepend(strip.lastElementChild);
}
function showResults() {
  $("#results").scrollIntoView({ behavior: "smooth", block: "start" });
}
function cards() {
  let ids = restaurantIds().filter((i) =>
    page === "heart"
      ? fav.includes(i)
      : (category < 0 || shops[category][1] === shops[i][1]) &&
        (!fast || shops[i][4] <= 25) &&
        (!topRated || shops[i][3] >= 4.7) &&
        shops[i].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (sort)
    ids.sort((a, b) =>
      sort === 3
        ? fromPrice(a) - fromPrice(b)
        : sort === 1
          ? shops[b][3] - shops[a][3]
          : shops[a][4] - shops[b][4],
    );
  return ids.length
    ? `<p class="matchCount" aria-live="polite">${ids.length} restaurant${ids.length === 1 ? "" : "s"}</p><div class="grid">` +
        ids
          .map(
            (i) =>
              `<article class="card"><button onclick="menu(${i})">${cover(i)}<div class="row between"><h3>${shops[i][0]}</h3>${rating(i)}</div><div class="row between details"><p>${shops[i][1]} · ${shops[i][2]}</p><p>From ₹${fromPrice(i)}</p></div></button>${heart(i)}</article>`,
          )
          .join("") +
        "</div>"
    : empty(
        page === "heart"
          ? "Tap a heart to save a restaurant."
          : "No matches. Try another dish.",
      );
}
const empty = (t) =>
  `<div class="empty"><h3>${t}</h3><button class="pill" onclick="home()">Browse restaurants</button></div>`;
function results() {
  return `<div class="resultHead row between"><h2>${query ? "Search results" : category >= 0 ? shops[category][1] + " in " + esc(data.area) : "Top restaurants in " + esc(data.area)}</h2>
 <div class="filters row">
 <button aria-pressed="${fast}" onclick="fast=!fast;refreshResults()">${icon("clock")} Under 30 min</button>
 <button aria-pressed="${topRated}" onclick="topRated=!topRated;refreshResults()">Rating 4.7+</button>
 <select aria-label="Sort restaurants" onchange="sort=+this.value;refreshResults()">${["Sort by", "Top rated", "Fastest", "Lowest price"].map((label, i) => `<option value="${i}" ${sort === i ? "selected" : ""}>${label}</option>`).join("")}</select>
 ${category >= 0 || query || fast || topRated || sort ? '<button class="link" onclick="home()">Clear</button>' : ""}</div></div>${cards()}`;
}
function refreshResults() {
  $("#results").innerHTML = results();
}
function filterFood(v) {
  query = v;
  category = -1;
  document.querySelectorAll(".cat").forEach((b) => {
    b.classList.remove("chosen");
    b.setAttribute("aria-pressed", "false");
  });
  refreshResults();
}
function categoryPick(i) {
  category = category === i ? -1 : i;
  query = "";
  $(".term input").value = "";
  document.querySelectorAll(".cat").forEach((b) => {
    const selected = category >= 0 && b.textContent === shops[category][1];
    b.classList.toggle("chosen", selected);
    b.setAttribute("aria-pressed", selected);
  });
  refreshResults();
  showResults();
}
// Cart controls
function step(k) {
  return cart[k]
    ? `<div class="step"><button aria-label="Remove one" onclick="change(${k},-1)">−</button>${cart[k]}<button aria-label="Add one" onclick="change(${k},1)">+</button></div>`
    : `<button class="add" onclick="change(${k},1)">Add +</button>`;
}
function change(k, n) {
  if (n > 0 && cart[k] >= 99) return alert("Maximum 99 per dish");
  cart[k] = (cart[k] || 0) + n;
  if (!cart[k]) delete cart[k];
  save();
  render();
}
function dish(k) {
  let f = foods[k];
  return `<div class="row bottom">${photo(f.i)}<div class="grow"><h3>${f.name}</h3><p>${shops[f.i][0]}</p><b>₹${f.price * (page === "cart" ? cart[k] : 1)}</b></div>${step(k)}</div>`;
}
const bill = () =>
  `<p class="row between">Subtotal <b>₹${total()}</b></p><p class="row between">Delivery <b>Free</b></p>${discount() ? '<p class="row between">First order discount <b>−₹' + discount() + "</b></p>" : ""}<h3 class="row between">Total <span>₹${total() - discount()}</span></h3>`;
// The street address is only a visual demo. Do not store it.
async function place(e) {
  e.preventDefault();
  const button = e.target.querySelector("button");
  button.disabled = true;
  try {
    orders = await api("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart, area: data.area }),
    });
    data.cart = cart = {};
    save();
    historyTab = false;
    go("orders");
  } catch (error) {
    alert(error.message);
    button.disabled = false;
  }
}
async function delivered(i) {
  try {
    orders = await api("/api/orders/" + orders[i].id + "/delivered", {
      method: "PATCH",
    });
    historyTab = true;
    render();
  } catch (error) {
    alert(error.message);
  }
}
function repeat(i) {
  for (let k in orders[i].items)
    cart[k] = Math.min(99, (cart[k] || 0) + orders[i].items[k]);
  save();
  go("cart");
}
function ask(e) {
  e.preventDefault();
  let v = $("#msg").value.trim();
  if (!v) return;
  let q = v.toLowerCase(),
    a = shops.findIndex((s) =>
      s.some(
        (w) =>
          typeof w === "string" &&
          w.trim() &&
          q.includes(w.toLowerCase().replace(/s$/, "")),
      ),
    );
  let reply =
    a >= 0
      ? shops[a][0] +
        " • " +
        shops[a][4] +
        "–" +
        (shops[a][4] + 5) +
        " min. " +
        foods
          .filter((f) => f.i === a)
          .map((f) => f.name + " ₹" + f.price)
          .join(", ")
      : /cheap|budget|under/.test(q)
        ? "Try idli sambar at Idli House for ₹79 or an egg roll at Park Street Rolls for ₹99."
        : /fast|delivery/.test(q)
          ? "Wok Street, Lassi Lane and Scoop Society offer 15–20 minute delivery. Delivery is free."
          : /veg/.test(q)
            ? "Try a paneer melt, garden veggie pizza or avocado maki."
            : "I can help with our sample menus. Ask about burgers, pizza, dumplings, Indian food, sushi, noodles or delivery.";
  messages.push(v, reply);
  render();
  $(".chat").scrollTop = 99999;
  $("#msg").focus();
}
// Draw the selected page.
function render() {
  header();
  let html = "",
    back = "home",
    title = {
      menu: shops[shop][0],
      area: "Delivery area",
      orders: "Orders",
      chat: "Menu assistant",
      heart: "Favourites",
      cart: "Your cart",
      checkout: "Checkout",
    }[page];
  if (page === "home") html = discover();
  if (page === "heart") html = cards();
  if (page === "menu")
    html = `<div class="card">${cover(shop)}${heart(shop)}</div>${rating(shop)} · ${shops[shop][2]} · Free delivery<h2>Menu</h2>${[0, 1, 2].map((j) => dish(shop * 3 + j)).join("")}${qty() ? '<button id="bar" class="pill wide between" onclick="go(\'cart\')">' + qty() + " in cart · View cart <span>₹" + (total() - discount()) + " →</span></button>" : ""}`;
  if (page === "area") {
    back = previous;
    html = `<form onsubmit="event.preventDefault();data.area=this.elements.area.value.trim()||data.area;save();go(previous)"><label>Neighbourhood in Kolkata</label><input name="area" maxlength="22" required value="${esc(data.area)}"><button class="pill wide">Save area</button></form>`;
  }
  if (page === "cart") {
    back = previous;
    html = qty()
      ? keys().map(dish).join("") +
        "<h2>Bill details</h2>" +
        bill() +
        '<button class="pill wide" onclick="go(\'checkout\')">Checkout →</button>'
      : empty("Your cart is empty");
  }
  if (page === "checkout") {
    back = "cart";
    html = `<form onsubmit="place(event)"><h2>Deliver to ${esc(data.area)}</h2><p>Demo checkout only. Use a sample address. No payment or delivery will be made.</p><label>House and street</label><input placeholder="12 Lake Road" required pattern=".*\\S.*"><h2>Cash on delivery</h2>${bill()}<button class="pill wide">Place demo order</button></form>`;
  }
  if (page === "orders") {
    let items = orders
      .map((o, i) =>
        !!o.done !== historyTab
          ? ""
          : `<section class="bottom"><b>${o.done ? "Delivered" : "Preparing"} · ₹${o.price}</b><p>${new Date(o.time).toLocaleString()} · ${esc(o.area)}</p>${Object.keys(
              o.items,
            )
              .map((k) => "<p>" + o.items[k] + " × " + foods[k].name + "</p>")
              .join(
                "",
              )}<div class="row"><button class="add" onclick="repeat(${i})">Reorder</button>${o.done ? "" : '<button onclick="delivered(' + i + ')">Mark delivered</button>'}</div></section>`,
      )
      .join("");
    html = `<div class="chips"><button class="${historyTab ? "" : "chosen"}" onclick="historyTab=false;render()">Ongoing</button><button class="${historyTab ? "chosen" : ""}" onclick="historyTab=true;render()">History</button></div>${items || empty("No orders here yet")}`;
  }
  if (page === "chat")
    html = `<div class="chat"><div>Hi! What are you craving? Ask about a dish or try “What’s under ₹200?”</div>${messages.map((m, i) => '<div class="' + (i % 2 ? "" : "mine") + '">' + esc(m) + "</div>").join("")}</div><form class="row" onsubmit="ask(event)"><input id="msg" placeholder="Ask about the menu" required><button class="pill">Send</button></form>`;
  $("main").innerHTML =
    page === "home"
      ? html
      : `<div class="${page === "heart" ? "" : "panel"}"><div class="row" style="margin-bottom:20px"><button class="add" aria-label="Back" onclick="go('${back}')">←</button><h1>${title}</h1></div>${html}</div>`;
}

// Preview orders stay on this device.
async function api(url,options){
 if(url==='/api/menu')return (await fetch('menu.json')).json()
 const key=storageKey+'-orders'
 const list=JSON.parse(localStorage.getItem(key)||'[]')
 if(options?.method==='POST'){
 const {items,area}=JSON.parse(options.body)
 list.unshift({id:list.length+1,items,area,price:total()-discount(),time:Date.now(),done:false})
 }else if(options?.method==='PATCH'){
 list.find(order=>order.id===Number(url.split('/')[3])).done=true
 }
 if(options)localStorage.setItem(key,JSON.stringify(list))
 return list
}
async function start() {
  try {
    const restaurants = await api("/api/menu");
    shops = restaurants.map((r) => [
      r.name,
      r.category,
      r.cuisine,
      r.rating,
      r.minutes,
      r.emoji,
      ...r.dishes.map((d) => d.name),
    ]);
    foods = restaurants.flatMap((r, i) => r.dishes.map((d) => ({ ...d, i })));
    orders = signedIn ? await api("/api/orders") : [];
    render();
  } catch (error) {
    console.error(error);
    $("main").textContent =
      "Start the server with npm start and open http://127.0.0.1:3000.";
  }
}
loginGate(async (account) => {
  const guest = JSON.parse(localStorage.getItem("eat-resto-guest") || "null");
  signedIn = !!account;
  storageKey = "eat-resto-" + (account || "guest");
  data = JSON.parse(localStorage.getItem(storageKey) || "null") || {
    area: "New Town",
    cart: {},
    fav: [],
  };
  if (signedIn && guest) {
    data.area = guest.area;
    for (const [key, value] of Object.entries(guest.cart))
      data.cart[key] = Math.min(99, (data.cart[key] || 0) + value);
    data.fav = [...new Set([...data.fav, ...guest.fav])];
    localStorage.removeItem("eat-resto-guest");
  }
  ({ cart, fav } = data);
  save();
  const next = redirect;
  closeLogin();
  await start();
  if (next) go(next);
});
