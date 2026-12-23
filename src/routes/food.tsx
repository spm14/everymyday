import { createFileRoute } from "@tanstack/react-router";
import { FoodPage } from "@/components/pages/food-page";

export const Route = createFileRoute("/food")({
  component: FoodPage,
});
