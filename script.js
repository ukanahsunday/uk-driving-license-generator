const form = document.getElementById("generatorForm");
const output = document.getElementById("output");
const copyButton = document.getElementById("copyButton");
const copyMessage = document.getElementById("copyMessage");

// Clean names
function cleanName(name) {
  return name.toUpperCase().replace(/[^A-Z]/g, "");
}

// Validate name
function isValidName(name) {
  return /^[A-Za-z][A-Za-z\s'-]*$/.test(name.trim());
}

// Check whether date of birth is valid and not in the future
function isValidDateOfBirth(dob) {
  if (!dob) return false;

  const parts = dob.split("-");

  if (parts.length !== 3) return false;

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return false;
  }

  const today = new Date();

  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  return date <= today;
}

// Create surname test section
function createSurnameCode(lastName) {
  return cleanName(lastName).substring(0, 5).padEnd(5, "9");
}

// Create forename initials
function createForenameCode(firstName) {
  return cleanName(firstName).substring(0, 2).padEnd(2, "9");
}

// Create interleaved date section for testing
function createDateCode(dob, gender) {
  const parts = dob.split("-");

  const year = parts[0];
  let month = Number(parts[1]);
  const day = parts[2];

  if (gender === "female") {
    month += 50;
  }

  const monthCode = String(month).padStart(2, "0");

  return year[2] + monthCode + day + year[3];
}

// Educational synthetic checksum
function calculateSyntheticChecksum(input) {
  let total = 0;

  for (let i = 0; i < input.length; i++) {
    total = (total * 31 + input.charCodeAt(i)) >>> 0;
  }

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  let result = "";

  for (let i = 0; i < 2; i++) {
    result = alphabet[total % 26] + result;
    total = Math.floor(total / 26);
  }

  return "9" + result;
}

// Generate a clearly labelled test identifier
function generateTestIdentifier(firstName, lastName, dob, gender) {
  const surname = createSurnameCode(lastName);
  const date = createDateCode(dob, gender);
  const initials = createForenameCode(firstName);

  const checksumInput = surname + date + initials;

  const checksum = calculateSyntheticChecksum(checksumInput);

  return surname + date + initials + checksum;
}

// Clear generated result and copy message
function clearGeneratedResult() {
  output.textContent = "Your synthetic identifier will appear here.";

  copyButton.disabled = true;

  copyMessage.textContent = "";
}

// Form submission
if (form && output) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const dob = document.getElementById("dob").value;
    const gender = document.getElementById("gender").value;

    // Validate required fields
    if (!firstName || !lastName || !dob || !gender) {
      output.textContent = "Please complete all fields.";
      copyButton.disabled = true;
      copyMessage.textContent = "";
      return;
    }

    // Validate first name
    if (!isValidName(firstName)) {
      output.textContent =
        "Invalid first name. Use letters, spaces, hyphens, or apostrophes only.";
      copyButton.disabled = true;
      copyMessage.textContent = "";
      return;
    }

    // Validate surname
    if (!isValidName(lastName)) {
      output.textContent =
        "Invalid surname. Use letters, spaces, hyphens, or apostrophes only.";
      copyButton.disabled = true;
      copyMessage.textContent = "";
      return;
    }

    // Validate date of birth
    if (!isValidDateOfBirth(dob)) {
      output.textContent =
        "Invalid date of birth. Please enter a valid date that is not in the future.";
      copyButton.disabled = true;
      copyMessage.textContent = "";
      return;
    }

    // Generate result
    const result = generateTestIdentifier(firstName, lastName, dob, gender);

    output.textContent = result;

    copyButton.disabled = false;

    copyMessage.textContent = "";
  });

  // Reset form
  form.addEventListener("reset", function () {
    clearGeneratedResult();
  });

  // Clear old result when any input changes
  form.addEventListener("input", function () {
    clearGeneratedResult();
  });

  form.addEventListener("change", function () {
    clearGeneratedResult();
  });
}

// Copy button functionality
if (copyButton && output && copyMessage) {
  copyButton.addEventListener("click", async function () {
    const generatedResult = output.textContent;
if (
  !generatedResult ||
  generatedResult === "Your synthetic identifier will appear here."
  ) {
    copyMessage.textContent = "Generate a test identifier first.";
    return;
  }

    try {
      await navigator.clipboard.writeText(generatedResult);

      copyMessage.textContent = "Result copied successfully!";
    } catch (error) {
      copyMessage.textContent =
        "Unable to copy. Please copy the result manually.";
    }
  });
}
