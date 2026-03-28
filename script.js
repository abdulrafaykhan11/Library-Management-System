let tableBody = document.getElementById("bookTableBody");
let form = document.getElementById("addBookForm");
fetch("library.xml")
  .then((response) => response.text())
  .then((xmlText) => {
    let parser = new DOMParser();
    let xmlDoc = parser.parseFromString(xmlText, "text/xml");
    let books = xmlDoc.getElementsByTagName("book");

    let rows = "";
    for (let book of books) {
      let id = book.getElementsByTagName("id")[0].textContent;
      let title = book.getElementsByTagName("title")[0].textContent;
      let author = book.getElementsByTagName("author")[0].textContent;
      let category = book.getElementsByTagName("category")[0].textContent;
      let price = book.getElementsByTagName("price")[0].textContent;
      let status = book.getElementsByTagName("status")[0].textContent;

      rows += `
        <tr>
            <td>${id}</td>
            <td>${title}</td>
            <td>${author}</td>
            <td>${category}</td>
            <td>${price}</td>
            <td>${status}</td>
        </tr>`;
    }
    tableBody.innerHTML = rows;
  });

form.addEventListener("submit", (e) => {
  e.preventDefault();
  let title = document.getElementById("title").value;
  const author = document.getElementById("author").value;
  const category = document.getElementById("category").value;
  const price = document.getElementById("price").value;
  const status = document.getElementById("status").value;

  let newBook = {
    id: Date.now(),
    title: title,
    author: author,
    category: category,
    price: price,
    status: status,
  };
  console.log(newBook);
  

  let newRow = `
  <tr>
    <td>${newBook.id}</td>
    <td>${newBook.title}</td>
    <td>${newBook.author}</td>
    <td>${newBook.category}</td>
    <td>${newBook.price}</td>
    <td>${newBook.status}</td>
  </tr>`;

  tableBody.innerHTML += newRow;

  form.reset();
});
