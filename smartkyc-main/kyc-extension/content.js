console.log("Smart KYC content script loaded.");

// 👉 Extract label text near input safely
function getLabelText(input) {

  if (input.previousElementSibling) {
    return input.previousElementSibling.innerText.toLowerCase();
  }

  if (input.placeholder) {
    return input.placeholder.toLowerCase();
  }

  if (input.name) {
    return input.name.toLowerCase();
  }

  return "";
}

// 👉 Regex patterns for flexible finance/KYC detection
const patterns = {
  firstName: /(first\s*name|given\s*name|applicant\s*name)/i,
  lastName: /(last\s*name|surname|family\s*name)/i,
  email: /(email|e-?mail|mail\s*id)/i,
  phone: /(phone|mobile|contact\s*number|tel)/i,
  aadhaar: /(aadhaar|aadhar|uid|unique\s*id)/i,
  pan: /(pan|permanent\s*account\s*number)/i,
  dob: /(dob|date\s*of\s*birth|birth\s*date)/i,
  address: /(address|residential\s*address|permanent\s*address)/i
};

function autoFill() {

  const userData = {
    first_name: "Harsha",
    last_name: "Kumar",
    email: "harsha@gmail.com",
    phone: "9876543210",
    aadhaar: "123412341234",
    pan: "ABCDE1234F",
    dob: "12-05-2003",
    address: "Hyderabad, India"
  };

  document.querySelectorAll("input, textarea").forEach((input) => {

    const label = getLabelText(input);

    if (patterns.firstName.test(label)) input.value = userData.first_name;
    else if (patterns.lastName.test(label)) input.value = userData.last_name;
    else if (patterns.email.test(label)) input.value = userData.email;
    else if (patterns.phone.test(label)) input.value = userData.phone;
    else if (patterns.aadhaar.test(label)) input.value = userData.aadhaar;
    else if (patterns.pan.test(label)) input.value = userData.pan;
    else if (patterns.dob.test(label)) input.value = userData.dob;
    else if (patterns.address.test(label)) input.value = userData.address;

  });
}

// 👉 Delay slightly so DOM loads fully
setTimeout(autoFill, 1200);