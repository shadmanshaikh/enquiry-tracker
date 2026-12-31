import { fontClasses } from "./fonts";
import { EnquiryForm } from "./form";

// Covers the AI call that runs in after() once the form is submitted.
export const maxDuration = 30;

const steps = [
  ["Send your message", "Leave your name and an email or phone number."],
  ["We sort it", "Each enquiry is tagged so it is easy to pick up."],
  ["We reply", "We answer using the contact detail you gave."],
];

export default function Home() {
  return (
    <div className={`shell ${fontClasses}`}>
      <header>Enquiry tracker</header>
      <main>
        <section>
          <h1>Tell us what you need.</h1>
          <p className="lead">
            Pricing, bookings, a problem, or something else. Write it in your own words and we will get back to you.
          </p>
          <ol>
            {steps.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="card">
          <EnquiryForm />
        </section>
      </main>
    </div>
  );
}
