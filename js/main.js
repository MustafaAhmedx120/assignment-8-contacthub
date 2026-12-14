var contacts = JSON.parse(localStorage.getItem("contacts")) || [];
var currentId = null;
var colors = [
  "bg-primary",
  "bg-danger",
  "bg-success",
  "bg-warning",
  "bg-info",
  "bg-secondary",
];

var allRegex = {
  regexName: /(^[a-zA-Z][a-zA-Z\s]{0,20}[a-zA-Z]$)/,
  regexPhone: /^01[0125][0-9]{8}$/,
  regexEmail: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
};

var modalEl = document.getElementById("addContactModal");
var contactModal = new bootstrap.Modal(modalEl);
var modalTitle = document.getElementById("addContactModalLabel");

var nameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var favoriteInput = document.getElementById("isFavorite");
var emergencyInput = document.getElementById("isEmergency");

var nameError = document.getElementById("nameError");
var phoneError = document.getElementById("phoneError");
var emailError = document.getElementById("emailError");

var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var searchInput = document.getElementById("searchInput");

var rowData = document.getElementById("rowData");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var totalContacts = document.getElementById("totalContacts");
var favoritesCount = document.getElementById("favoritesCount");
var emergencyCount = document.getElementById("emergencyCount");
var contactsCount = document.getElementById("contactsCount");

if (localStorage.getItem("contacts") !== null) {
  contacts = JSON.parse(localStorage.getItem("contacts"));
  displayData(contacts);
  displaySidebar();
  updateStats();
}

function addContact() {
  if (
    isContactInputValid(allRegex.regexName, nameInput) &&
    isContactInputValid(allRegex.regexPhone, phoneInput) &&
    isContactInputValid(allRegex.regexEmail, emailInput)
  ) {
    var phoneExists = false;
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].phone === phoneInput.value.trim()) {
        phoneExists = true;
      }
    }

    if (phoneExists) {
      phoneInput.classList.add("is-invalid");
      phoneInput.classList.remove("is-valid");
      phoneError.textContent = "This phone number already exists.";
      return;
    }

    var contact = {
      id: Date.now(),
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      email: emailInput.value.trim(),
      address: addressInput.value.trim(),
      group: groupInput.value || "other",
      notes: notesInput.value.trim(),
      favorite: favoriteInput.checked,
      emergency: emergencyInput.checked,
      color: colors[Math.floor(Math.random() * colors.length)],
    };

    contacts.push(contact);
    localStorage.setItem("contacts", JSON.stringify(contacts));
    displayData(contacts);
    displaySidebar();
    updateStats();
    resetToAllInputs();
    contactModal.hide();

    Swal.fire({
      title: "Good job!",
      text: "Contact has been added successfully.",
      timer: 1000,
      timerProgressBar: true,
      showCloseButton: true,
      showConfirmButton: false,
      icon: "success",
    });
  } else {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Something went wrong!",
    });
  }
}

function resetToAllInputs() {
  document.getElementById("contactForm").reset();
  currentId = null;
  modalTitle.textContent = "Add New Contact";
  saveBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");

  nameInput.classList.remove("is-valid", "is-invalid");
  phoneInput.classList.remove("is-valid", "is-invalid");
  emailInput.classList.remove("is-valid", "is-invalid");

  nameError.textContent = "";
  phoneError.textContent = "";
  emailError.textContent = "";
}

function displayData(contactList) {
  if (contactList.length === 0) {
    rowData.innerHTML = `
      <div class="col-12 text-center py-5">
        <div class="mb-4">
          <i class="fa-solid fa-address-book text-muted" style="font-size: 5rem;"></i>
        </div>
        <h2 class="h4 text-muted mb-3">No Contacts Found</h2>
        <p class="text-secondary">It looks like your contact list is empty. Start adding some contacts!</p>
      </div>
    `;
    return;
  }

  var cartona = "";

  for (var i = 0; i < contactList.length; i++) {
    var contact = contactList[i];
    var group = contact.group || "other";

    var detailsHtml = `
      <div class="contact-detail phone">
        <i class="fas fa-phone"></i>
        <span>${contact.phone}</span>
      </div>
    `;

    if (contact.email) {
      detailsHtml += `
        <div class="contact-detail email">
          <i class="fas fa-envelope"></i>
          <span>${contact.email}</span>
        </div>
      `;
    }

    if (contact.address) {
      detailsHtml += `
        <div class="contact-detail address">
          <i class="fas fa-map-marker-alt"></i>
          <span>${contact.address}</span>
        </div>
      `;
    }

    var tagsHtml = `<span class="tag ${group}">${capitalize(group)}</span>`;

    if (contact.emergency) {
      tagsHtml += `
        <span class="tag emergency">
          <i class="fas fa-heartbeat"></i> Emergency
        </span>
      `;
    }

    var emailAction = contact.email
      ? `
        <a href="mailto:${contact.email}" class="contact-action email d-inline-flex align-items-center justify-content-center text-decoration-none" title="Email">
          <i class="fas fa-envelope"></i>
        </a>
      `
      : `
        <button class="contact-action email" title="No email" disabled style="opacity:0.4">
          <i class="fas fa-envelope"></i>
        </button>
      `;

    var avatarClass = "contact-avatar " + contact.color;
    if (contact.favorite) avatarClass += " favorite";
    if (contact.emergency) avatarClass += " emergency";

    var index = contactList.length < contacts.length ? contact.oldIndex : i;

    cartona += `
      <div class="col-md-6">
        <div class="contact-card">
          <div class="contact-header">
            <div class="${avatarClass}">
              ${getInitials(contact.name)}
            </div>
            <div class="contact-info">
              <h4>${contact.name}</h4>
            </div>
          </div>
          <div class="contact-details">
            ${detailsHtml}
          </div>
          <div class="contact-tags">
            ${tagsHtml}
          </div>
          <div class="contact-actions">
            <a href="tel:${contact.phone}" class="contact-action call d-inline-flex align-items-center justify-content-center text-decoration-none" title="Call">
              <i class="fas fa-phone"></i>
            </a>
            ${emailAction}
            <button class="contact-action favorite ${contact.favorite ? "active" : ""}" title="Favorite" onclick="toggleFlag(${index}, 'favorite')">
              <i class="${contact.favorite ? "fas" : "far"} fa-star"></i>
            </button>
            <button class="contact-action emergency ${contact.emergency ? "active" : ""}" title="Emergency" onclick="toggleFlag(${index}, 'emergency')">
              <i class="${contact.emergency ? "fas" : "far"} fa-heart"></i>
            </button>
            <button class="contact-action" title="Edit" onclick="setDataToInputs(${index})">
              <i class="fas fa-edit"></i>
            </button>
            <button class="contact-action delete" title="Delete" onclick="deleteContact(${index})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  rowData.innerHTML = cartona;
}

function getInitials(name) {
  var words = name.trim().split(/\s+/);
  var initials = words[0].charAt(0);
  if (words.length > 1) {
    initials += words[1].charAt(0);
  }
  return initials.toUpperCase();
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function createSidebarCard(contact, extraClass) {
  return `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar ${contact.color}">
        ${getInitials(contact.name)}
      </div>
      <div class="sidebar-contact-info">
        <h5>${contact.name}</h5>
        <p>${contact.phone}</p>
      </div>
      <a href="tel:${contact.phone}" class="sidebar-call-btn ${extraClass} d-flex align-items-center justify-content-center text-decoration-none">
        <i class="fas fa-phone"></i>
      </a>
    </div>
  `;
}

function displaySidebar() {
  var favHtml = "";
  var emHtml = "";

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) {
      favHtml += createSidebarCard(contacts[i], "favorites-call");
    }
    if (contacts[i].emergency) {
      emHtml += createSidebarCard(contacts[i], "emergency-call");
    }
  }

  if (favHtml === "") {
    favHtml = `<p class="text-muted text-center small">No favorites yet</p>`;
  }
  if (emHtml === "") {
    emHtml = `<p class="text-muted text-center small">No emergency contacts yet</p>`;
  }

  favoritesList.innerHTML = favHtml;
  emergencyList.innerHTML = emHtml;
}

function updateStats() {
  var fav = 0;
  var em = 0;
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) fav++;
    if (contacts[i].emergency) em++;
  }
  totalContacts.textContent = contacts.length;
  contactsCount.textContent = contacts.length;
  favoritesCount.textContent = fav;
  emergencyCount.textContent = em;
}

function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: "Are you sure you want to delete this contact? This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#C62222",
    cancelButtonColor: "#6B7280",
    confirmButtonText: "Yes, delete it!",
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      localStorage.setItem("contacts", JSON.stringify(contacts));
      displayData(contacts);
      displaySidebar();
      updateStats();

      Swal.fire({
        title: "Deleted!",
        text: "Your contact has been deleted.",
        icon: "success",
      });
    }
  });
}

function search() {
  var searchValue = searchInput.value;

  var filteredContacts = [];

  for (var i = 0; i < contacts.length; i++) {
    if (
      contacts[i].name.toLowerCase().includes(searchValue.toLowerCase()) ||
      contacts[i].phone.includes(searchValue) ||
      (contacts[i].email &&
        contacts[i].email.toLowerCase().includes(searchValue.toLowerCase()))
    ) {
      contacts[i].oldIndex = i;
      filteredContacts.push(contacts[i]);
    }
  }

  displayData(filteredContacts);
}

var updatedIndex = 0;

function setDataToInputs(index) {
  updatedIndex = index;

  nameInput.value = contacts[index].name;
  phoneInput.value = contacts[index].phone;
  emailInput.value = contacts[index].email || "";
  addressInput.value = contacts[index].address || "";
  groupInput.value = contacts[index].group || "other";
  notesInput.value = contacts[index].notes || "";
  favoriteInput.checked = !!contacts[index].favorite;
  emergencyInput.checked = !!contacts[index].emergency;

  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  modalTitle.textContent = "Edit Contact";
  contactModal.show();
}

function updateContact() {
  if (
    isContactInputValid(allRegex.regexName, nameInput) &&
    isContactInputValid(allRegex.regexPhone, phoneInput) &&
    isContactInputValid(allRegex.regexEmail, emailInput)
  ) {
    var phoneExists = false;
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].phone === phoneInput.value.trim() && i !== updatedIndex) {
        phoneExists = true;
      }
    }

    if (phoneExists) {
      phoneInput.classList.add("is-invalid");
      phoneInput.classList.remove("is-valid");
      phoneError.textContent = "This phone number already exists.";
      return;
    }

    contacts[updatedIndex].name = nameInput.value.trim();
    contacts[updatedIndex].phone = phoneInput.value.trim();
    contacts[updatedIndex].email = emailInput.value.trim();
    contacts[updatedIndex].address = addressInput.value.trim();
    contacts[updatedIndex].group = groupInput.value || "other";
    contacts[updatedIndex].notes = notesInput.value.trim();
    contacts[updatedIndex].favorite = favoriteInput.checked;
    contacts[updatedIndex].emergency = emergencyInput.checked;

    saveBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");

    localStorage.setItem("contacts", JSON.stringify(contacts));
    displayData(contacts);
    displaySidebar();
    updateStats();
    resetToAllInputs();
    contactModal.hide();

    Swal.fire({
      title: "Good job!",
      text: "Contact has been updated successfully.",
      timer: 1000,
      timerProgressBar: true,
      showCloseButton: true,
      showConfirmButton: false,
      icon: "success",
    });
  } else {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Something went wrong!",
    });
  }
}

function toggleFlag(index, flag) {
  contacts[index][flag] = !contacts[index][flag];
  localStorage.setItem("contacts", JSON.stringify(contacts));
  displayData(contacts);
  displaySidebar();
  updateStats();
}

function isContactInputValid(regex, contactInput) {
  if (
    contactInput.value.trim() === "" &&
    contactInput !== nameInput &&
    contactInput !== phoneInput
  ) {
    contactInput.classList.remove("is-invalid", "is-valid");
    contactInput.nextElementSibling.textContent = "";
    return true;
  }

  if (regex.test(contactInput.value.trim())) {
    contactInput.classList.remove("is-invalid");
    contactInput.classList.add("is-valid");
    contactInput.nextElementSibling.textContent = "";
    return true;
  } else {
    contactInput.classList.add("is-invalid");
    contactInput.classList.remove("is-valid");
    contactInput.nextElementSibling.textContent = "Invalid";
    return false;
  }
}

saveBtn.addEventListener("click", addContact);
updateBtn.addEventListener("click", updateContact);
searchInput.addEventListener("input", search);
modalEl.addEventListener("hidden.bs.modal", resetToAllInputs);

nameInput.addEventListener("input", function () {
  isContactInputValid(allRegex.regexName, nameInput);
});
phoneInput.addEventListener("input", function () {
  isContactInputValid(allRegex.regexPhone, phoneInput);
});
emailInput.addEventListener("input", function () {
  isContactInputValid(allRegex.regexEmail, emailInput);
});

displayData(contacts);
displaySidebar();
updateStats();
