import styles from "./styles.module.css";

const storeUrl = "https://mussonindustrial.com/store/";

const licenseTerms = [
  { title: "Perpetual", detail: "Buy once. The license never expires." },
  {
    title: "Any Ignition version",
    detail: "Keep it through gateway upgrades and new Ignition lines.",
  },
  {
    title: "Delivered by email",
    detail: "Your license key arrives as soon as checkout finishes.",
  },
];

export default function LicensePurchase() {
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <div className={styles.eyebrow}>Commercial use</div>
        <div className={styles.title}>License Embr for production gateways</div>
        <p className={styles.summary}>
          Every feature works without a license. A license removes the trial
          banner from your gateway and designer, and it pays for maintenance,
          testing and new releases.
        </p>
      </div>
      <ul className={styles.terms}>
        {licenseTerms.map((term) => (
          <li key={term.title} className={styles.term}>
            <span className={styles.check} aria-hidden="true">
              ✓
            </span>
            <span>
              <strong>{term.title}</strong>
              <span className={styles.detail}>{term.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <a className="button button--primary button--lg" href={storeUrl}>
          Purchase a License
        </a>
        <a
          className={styles.secondary}
          href="https://mussonindustrial.com/contact-us"
        >
          Contact us with licensing questions
        </a>
      </div>
    </section>
  );
}
