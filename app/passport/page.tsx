import { getParks } from "@/lib/catalog";
import { PassportDashboard } from "@/components/passport/passport-dashboard";

export const metadata = {
  title: "Parks Passport",
  description: "Track your visited parks and wishlist, earn badges, and watch your personal map fill in.",
};

export default function PassportPage() {
  const parks = getParks();
  return <PassportDashboard parks={parks} />;
}
