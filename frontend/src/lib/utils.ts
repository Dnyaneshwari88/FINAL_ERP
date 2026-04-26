import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | undefined) {
  if (!date) {
    return "";
  }
  if (typeof date === "string") {
    date = new Date(date);
  }
  const datePart = [date.getDate(), date.getMonth() + 1, date.getFullYear()]
    .map((n, i) => n.toString().padStart(i === 2 ? 4 : 2, "0"))
    .join("-");
  return datePart;
}

export function longDate(date: Date | string | undefined) {
  if (!date) {
    return "";
  }
  if (typeof date === "string") {
    date = new Date(date);
  }
  return date.toLocaleString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function number2text(value: number) {
  var fraction = Math.round(frac(value) * 100);
  var f_text = "";

  if (fraction > 0) {
    f_text = " And " + convert_number(fraction) + " Paise";
  }

  return "INR " + convert_number(value) + f_text + " Only";
}

function frac(f: number) {
  return f % 1;
}

function convert_number(number: number) {
  if (number < 0 || number > 999999999) {
    return number;
  }
  var Gn = Math.floor(number / 10000000);
  number -= Gn * 10000000;
  var kn = Math.floor(number / 100000);
  number -= kn * 100000;
  var Hn = Math.floor(number / 1000);
  number -= Hn * 1000;
  var Dn = Math.floor(number / 100);
  number = number % 100;
  var tn = Math.floor(number / 10);
  var one = Math.floor(number % 10);
  var res = "";

  if (Gn > 0) {
    res += convert_number(Gn) + " Crore";
  }
  if (kn > 0) {
    res += (res == "" ? "" : " ") + convert_number(kn) + " Lakh";
  }
  if (Hn > 0) {
    res += (res == "" ? "" : " ") + convert_number(Hn) + " Thousand";
  }

  if (Dn) {
    res += (res == "" ? "" : " ") + convert_number(Dn) + " Hundred";
  }

  var ones = Array(
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  );
  var tens = Array(
    "",
    "",
    "Twenty",
    "Thirty",
    "Fourty",
    "Fifty",
    "Sixty",
    "SeventY",
    "Eighty",
    "Ninety",
  );

  if (tn > 0 || one > 0) {
    if (!(res == "")) {
      res += " And ";
    }
    if (tn < 2) {
      res += ones[tn * 10 + one];
    } else {
      res += tens[tn];
      if (one > 0) {
        res += "-" + ones[one];
      }
    }
  }

  if (res == "") {
    res = "Zero";
  }
  return res;
}
