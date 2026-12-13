import { useState } from "react";
import "./EmiCalculator.css";

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const limits = {
  amount: { label: "Loan amount", min: 1000, max: 100000000 },
  rate: { label: "Interest rate", min: 0, max: 50 },
  years: { label: "Tenure", min: 1 / 12, max: 30 },
  months: { label: "Tenure", min: 1, max: 360 },
};

function validate(raw, key) {
  const { label, min, max } = limits[key];
  const text = raw.replace(/,/g, "").trim();
  if (!text) return { error: `${label} is required.` };
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(text)) {
    return { error: `${label} must be a positive number.` };
  }
  const value = Number(text);
  if (key === "years" || key === "months") {
    const total = key === "years" ? value * 12 : value;
    if (Math.abs(total - Math.round(total)) > 0.01) {
      return { error: "Tenure must add up to whole months." };
    }
    if (Math.round(total) < 1 || Math.round(total) > 360) {
      return { error: "Tenure must be between 1 month and 30 years." };
    }
    return { value: Math.round(total) };
  }
  if (value < min || value > max) {
    return {
      error: `${label} must be between ${min.toLocaleString("en-IN")} and ${max.toLocaleString("en-IN")}.`,
    };
  }
  return { value };
}

function calculate(principal, annualRate, months) {
  const r = annualRate / 1200;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
  const total = emi * months;
  return { emi, total, interest: total - principal };
}

function Field({ id, label, suffix, value, error, onChange }) {
  return (
    <div className="emi-field">
      <label htmlFor={id}>{label}</label>
      <div className={error ? "emi-input emi-invalid" : "emi-input"}>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
        <span>{suffix}</span>
      </div>
      {error && (
        <p id={`${id}-error`} className="emi-error">
          {error}
        </p>
      )}
    </div>
  );
}

export default function EmiCalculator() {
  const [amount, setAmount] = useState("500000");
  const [rate, setRate] = useState("8.5");
  const [tenure, setTenure] = useState("5");
  const [unit, setUnit] = useState("years");

  const a = validate(amount, "amount");
  const r = validate(rate, "rate");
  const t = validate(tenure, unit);
  const valid = !a.error && !r.error && !t.error;
  const result = valid ? calculate(a.value, r.value, t.value) : null;
  const principalShare = result ? (a.value / result.total) * 100 : 0;

  const changeUnit = (next) => {
    if (next === unit) return;
    if (!t.error) {
      setTenure(String(next === "months" ? t.value : +(t.value / 12).toFixed(4)));
    }
    setUnit(next);
  };

  return (
    <div className="emi">
      <h1>Loan EMI calculator</h1>

      <Field id="amount" label="Loan amount" suffix="₹" value={amount} error={a.error} onChange={setAmount} />
      <Field id="rate" label="Interest rate" suffix="% a year" value={rate} error={r.error} onChange={setRate} />
      <Field id="tenure" label="Tenure" suffix={unit} value={tenure} error={t.error} onChange={setTenure} />

      <div className="emi-units" role="group" aria-label="Tenure unit">
        {["years", "months"].map((u) => (
          <button key={u} type="button" aria-pressed={unit === u} onClick={() => changeUnit(u)}>
            {u === "years" ? "Years" : "Months"}
          </button>
        ))}
      </div>

      <section className="emi-result" aria-live="polite">
        {result ? (
          <>
            <p>Monthly EMI</p>
            <strong>{rupees.format(result.emi)}</strong>
            <div className="emi-bar" aria-hidden="true">
              <i style={{ width: `${principalShare}%` }} />
            </div>
            <dl>
              <div>
                <dt><b className="emi-key-principal" />Principal</dt>
                <dd>{rupees.format(a.value)}</dd>
              </div>
              <div>
                <dt><b className="emi-key-interest" />Total interest</dt>
                <dd>{rupees.format(result.interest)}</dd>
              </div>
              <div>
                <dt>Total payment</dt>
                <dd>{rupees.format(result.total)}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p>Fix the highlighted fields to see your EMI.</p>
        )}
      </section>
    </div>
  );
}
