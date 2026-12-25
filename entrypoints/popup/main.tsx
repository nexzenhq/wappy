import { render } from "preact";
import "@/components/ui/theme.css";

const Popup = () => (
  <main className="w-[348px] p-4">
    <h1 className="text-lg font-semibold">Wappy</h1>
  </main>
);

const root = document.getElementById("app");
if (root) render(<Popup />, root);
