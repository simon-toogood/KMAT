const overlay = document.getElementById("overlay");

function openPopup() {
  overlay.classList.add("show");
}

function closePopup() {
  overlay.classList.remove("show");
}

// close when clicking outside popup
overlay.addEventListener("click", function (e) {
  if (e.target === overlay) {
    closePopup();
  }
});

function submitForm() {
  alert("Form submitted!");
  closePopup();
}