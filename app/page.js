import { permanentRedirect } from "next/navigation";

export const metadata = { robots: { index: false } };

export default function Home() {
  permanentRedirect("/predicciones-para-hoy");
}
