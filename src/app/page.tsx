import { redirect } from "next/navigation";

// The public link customers open is /order.
export default function Home() {
  redirect("/order");
}
