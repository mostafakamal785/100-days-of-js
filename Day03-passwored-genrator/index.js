const lengthSlider = document.querySelector(".pass-length input");
const options = document.querySelectorAll(".option input");
const copyIcon = document.querySelector(".output-box span");
const passwordInput = document.querySelector(".output-box input");
const passIndicator = document.querySelector(".pass-indicator");
const generateBtn = document.querySelector(".generate-pass");
const passLengthSpan = document.querySelector(".pass-length span");

const characters = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()[]{}|;:,.<>/?",
};
const generatePassword = () => {
  let staticPassword = "",
    randomPassword = "",
    excludeDuplicate = false,
    passLength = lengthSlider.value;

  options.forEach((option) => {
    if (option.checked) {
      if (option.id === "excludeDuplicates") {
        excludeDuplicate = true;
      } else if (option.id === "spaces") {
        staticPassword += ` `;
      } else {
        staticPassword += characters[option.id];
      }
    }
  });

  for (let i = 0; i < passLength; i++) {
    let randomChar =
      staticPassword[Math.floor(Math.random() * staticPassword.length)];
    if (excludeDuplicate) {
      if (!randomPassword.includes(randomChar) || randomChar === " ") {
        randomPassword += randomChar;
      } else {
        i--;
      }
    } else {
      randomPassword += randomChar;
    }
  }
  passwordInput.value = randomPassword;
};

const updatePassIndicator = () => {
  passIndicator.id =
    lengthSlider.value <= 8
      ? "weak"
      : lengthSlider.value <= 16
      ? "medium"
      : "strong";
};

const updateSlider = () => {
  passLengthSpan.innerText = lengthSlider.value;
  generatePassword();
  updatePassIndicator();
};

const copyPassword = () => {
  navigator.clipboard.writeText(passwordInput.value);
  copyIcon.classList.replace("fa-copy", "fa-check");
  copyIcon.style.color = "#43A047";
  setTimeout(() => {
    copyIcon.classList.replace("fa-check", "fa-copy");
    copyIcon.style.color = "#707070";
  }, 1500);
};

updateSlider();

copyIcon.addEventListener("click", copyPassword);
lengthSlider.addEventListener("input", updateSlider);
generateBtn.addEventListener("click", generatePassword);
