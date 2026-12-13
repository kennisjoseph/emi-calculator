This 

# Loan EMI Calculator

A React component that calculates the monthly EMI (Equated Monthly Instalment), total interest and total repayment for a loan. Results update as you type.

## Features

- Inputs for loan amount, annual interest rate and tenure
- Tenure in years or months, converted automatically when you switch
- Inline validation with a specific message for each field
- Monthly EMI, principal, total interest and total payment
- A bar showing the principal and interest split
- Indian rupee number formatting

## Tech stack

React 18, Vite and plain CSS. No UI or calculation libraries.

## Getting started

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the URL printed in the terminal (usually http://localhost:5173).

For a production build:

```bash
npm run build
npm run preview
```

## Project structure

```
emi-calculator/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── EmiCalculator.jsx
    └── EmiCalculator.css
```

## Calculation

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

| Symbol | Meaning |
| --- | --- |
| P | Loan amount |
| r | Monthly interest rate (annual rate / 12 / 100) |
| n | Tenure in months |

When the rate is 0%, the EMI is `P / n`.

Total payment is `EMI × n`, and total interest is `total payment − P`.

## Validation rules

| Field | Allowed values |
| --- | --- |
| Loan amount | ₹1,000 to ₹10,00,00,000 (commas accepted) |
| Interest rate | 0% to 50% a year |
| Tenure | 1 to 360 months, or up to 30 years in whole months |

Empty, negative and non-numeric input is rejected, and results are hidden until every field is valid.

## Author

Kennis Joseph
