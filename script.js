const BASE_URL = "https://data.fixer.io/api/latest?access_key=a4f45090b6ec0fd4555ddd7aaee33ff2";

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");

for (let select of dropdowns) {
  for (let currCode in countryList) {
    let newOption = document.createElement("option");
    newOption.innerText = currCode;
    newOption.value = currCode;

    if (select.name === "from" && currCode === "USD") {
      newOption.selected = true;
    } else if (select.name === "to" && currCode === "INR") {
      newOption.selected = true;
    }

    select.append(newOption);
  }

  select.addEventListener("change", (evt) => {
    updateFlag(evt.target);
  });
}

const updateExchangeRate = async () => {
  let amount = document.querySelector(".amount input");
  let amtVal = amount.value;

  if (amtVal === "" || amtVal < 1) {
    amtVal = 1;
    amount.value = "1";
  }

  try {
    const response = await fetch(BASE_URL);
    const data = await response.json();

    if (!data.success) {
      msg.innerText = "Error fetching exchange rate data.";
      return;
    }

    // Fixer.io rates are relative to EUR always on free plan
    const fromRate = data.rates[fromCurr.value];
    const toRate = data.rates[toCurr.value];

    if (!fromRate || !toRate) {
      msg.innerText = "Currency not supported.";
      return;
    }

    // Calculate exchange rate from 'fromCurr' to 'toCurr'
    const rate = toRate / fromRate;
    const finalAmount = (amtVal * rate).toFixed(2);

    msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount} ${toCurr.value}`;
  } catch (error) {
    msg.innerText = "Error fetching exchange rate.";
    console.error(error);
  }
};

const updateFlag = (element) => {
  let currCode = element.value;
  let countryCode = countryList[currCode];

  if (!countryCode) return;

  let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
  let img = element.parentElement.querySelector("img");
  if (img) {
    img.src = newSrc;
  }
};

btn.addEventListener("click", (event) => {
  event.preventDefault();
  updateExchangeRate();
});

window.addEventListener("load", () => {
  updateExchangeRate();
  dropdowns.forEach(select => updateFlag(select));
});
