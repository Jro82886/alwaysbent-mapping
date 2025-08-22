import { HomeIcon, MapIcon } from "lucide-react";
import ComprehensiveFishingApp from "./components/ComprehensiveFishingApp";

export const navItems = [
  {
    title: "Home",
    to: "/home",
    icon: <HomeIcon className="h-4 w-4" />,
    page: <ComprehensiveFishingApp />,
  },
  {
    title: "Map",
    to: "/map",
    icon: <MapIcon className="h-4 w-4" />,
    page: <ComprehensiveFishingApp />,
  },
];