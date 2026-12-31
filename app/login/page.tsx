import { fontClasses } from "../fonts";
import { LoginForm } from "./form";

export const metadata = { title: "Admin log in" };

export default function Login() {
  return (
    <div className={`shell login ${fontClasses}`}>
      <header>Enquiry tracker</header>
      <main className="card">
        <LoginForm />
      </main>
    </div>
  );
}
