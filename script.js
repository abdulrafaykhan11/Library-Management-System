let tableBody = document.getElementById("bookTableBody");
let form = document.getElementById("addBookForm");
let filterStatus = document.getElementById("filterStatus");
let allBooks = [];

function normalizeStatus(status) {
  return status === "Unavailable" ? "Unavailable" : "Available";
}

function normalizePrice(price) {
  let cleanPrice = String(price).replace(/\$/g, "").trim();
  let numericPrice = Number(cleanPrice);

  if (Number.isNaN(numericPrice)) {
    return `$${cleanPrice}`;
  }

  return `$${numericPrice.toFixed(2)}`;
}

function createRow(book) {
  let statusClass =
    book.status === "Available" ? "status-badge status-available" : "status-badge status-unavailable";

  return `
    <tr>
      <td>${book.id}</td>
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${book.category}</td>
      <td>${book.price}</td>
      <td><span class="${statusClass}">${book.status}</span></td>
    </tr>`;
}

function renderBooks(books) {
  let rows = "";

  for (let book of books) {
    rows += createRow(book);
  }

  tableBody.innerHTML = rows;
}

function applyFilter() {
  let selectedStatus = filterStatus.value;

  if (selectedStatus === "All") {
    renderBooks(allBooks);
    return;
  }

  let filteredBooks = allBooks.filter((book) => book.status === selectedStatus);
  renderBooks(filteredBooks);
}

function getSavedBooks() {
  return JSON.parse(localStorage.getItem("books")) || [];
}

function generateUniqueId() {
  let usedIds = new Set(allBooks.map((book) => String(book.id)));

  if (usedIds.size >= 900) {
    throw new Error("No unique IDs left between 100 and 999.");
  }

  let randomId = "";

  do {
    randomId = String(Math.floor(Math.random() * 900) + 100);
  } while (usedIds.has(randomId));

  return randomId;
}

fetch("library.xml")
  .then((response) => response.text())
  .then((xmlText) => {
    let parser = new DOMParser();
    let xmlDoc = parser.parseFromString(xmlText, "text/xml");
    let books = xmlDoc.getElementsByTagName("book");

    for (let book of books) {
      let singleBook = {
        id: book.getElementsByTagName("id")[0].textContent,
        title: book.getElementsByTagName("title")[0].textContent,
        author: book.getElementsByTagName("author")[0].textContent,
        category: book.getElementsByTagName("category")[0].textContent,
        price: normalizePrice(book.getElementsByTagName("price")[0].textContent),
        status: normalizeStatus(book.getElementsByTagName("status")[0].textContent),
      };

      allBooks.push(singleBook);
    }

    let savedBooks = getSavedBooks().map((book) => ({
      ...book,
      price: normalizePrice(book.price),
      status: normalizeStatus(book.status),
    }));

    allBooks = [...allBooks, ...savedBooks];
    applyFilter();
  })
  .catch((error) => {
    console.error("Could not load library.xml", error);

    allBooks = getSavedBooks().map((book) => ({
      ...book,
      price: normalizePrice(book.price),
      status: normalizeStatus(book.status),
    }));

    applyFilter();
  });

filterStatus.addEventListener("change", applyFilter);

form.addEventListener("submit", (e) => {
  e.preventDefault();

  let newId = generateUniqueId();

  let newBook = {
    id: newId,
    title: document.getElementById("title").value,
    author: document.getElementById("author").value,
    category: document.getElementById("category").value,
    price: normalizePrice(document.getElementById("price").value),
    status: normalizeStatus(document.getElementById("status").value),
  };

  let savedBooks = getSavedBooks();
  savedBooks.push(newBook);
  localStorage.setItem("books", JSON.stringify(savedBooks));

  allBooks.push(newBook);
  applyFilter();
  form.reset();
});
