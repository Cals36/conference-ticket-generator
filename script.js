const form = document.querySelector("#ticket-form");
const avatar = document.querySelector("#avatar");
const preview = document.querySelector("#preview");
const MAX_SIZE = 500 * 1024; // 500KB in bytes
const avatarHint = document.querySelector("#avatar-msg").textContent;
let avatarUrl = "";

// Each check returns an error message, or "" when the value is fine
function getError(input) {
  if (input === avatar) {
    const file = avatar.files[0];
    if (!file) return "Please upload a photo (JPG or PNG, max 500KB).";
    if (!["image/jpeg", "image/png"].includes(file.type)) return "Wrong format. Please upload a JPG or PNG.";
    if (file.size > MAX_SIZE) return "File too large. Please upload a photo under 500KB.";
    return "";
  }
  if (!input.value.trim()) return "This field is required.";
  if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
    return "Please enter a valid email address.";
  }
  return "";
}

// Shows or clears the message and tells screen readers whether the input is valid
function validate(input) {
  const error = getError(input);
  const message = document.querySelector(`#${input.id}-msg`);
  message.textContent = error || (input === avatar ? avatarHint : "");
  input.closest(".field").classList.toggle("invalid", Boolean(error));
  input.setAttribute("aria-invalid", Boolean(error));
  return !error;
}

// Check the photo as soon as it is chosen or dropped, and preview it if valid
avatar.addEventListener("change", () => {
  URL.revokeObjectURL(avatarUrl); // free the memory used by the previous preview
  const valid = validate(avatar);
  avatarUrl = valid ? URL.createObjectURL(avatar.files[0]) : "";
  preview.src = avatarUrl || "./assets/images/icon-upload.svg";
  document.querySelector("#drop-text").textContent = valid
    ? "Click or drop to change photo"
    : "Drag and drop or click to upload";
});

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  const inputs = [...form.querySelectorAll("input")];
  // map() runs every check, so all errors appear at once
  const results = inputs.map(validate);
  const firstBad = results.indexOf(false);
  if (firstBad !== -1) {
    inputs[firstBad].focus();
    return;
  }

  const github = document.querySelector("#github").value.trim().replace(/^@+/, "");
  const data = {
    name: document.querySelector("#full-name").value.trim(),
    email: document.querySelector("#email").value.trim(),
    github: `@${github}`,
  };

  // textContent treats input as plain text, so typed HTML can never run
  document.querySelectorAll("[data-out]").forEach((el) => {
    el.textContent = data[el.dataset.out];
  });
  document.querySelector("#ticket-avatar").src = avatarUrl;
  document.querySelector("#number").textContent =
    "#" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");

  document.querySelector("#form-view").hidden = true;
  document.querySelector("#ticket-view").hidden = false;
  document.querySelector("#congrats").focus(); // announces the result to screen readers
});
