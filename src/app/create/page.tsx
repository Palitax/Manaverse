import React from "react";
import { CardForgeStudio } from "@/components/forms/card-forge-studio";
import type { ListingType } from "@/types";

export default async function CreateListingPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const params = await searchParams;
  const initialType: ListingType =
    params?.type === "trade"
      ? "trade"
      : params?.type === "looking_for"
      ? "looking_for"
      : "sell";

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <CardForgeStudio initialType={initialType} mode="page" allowTypeSwitch />
    </div>
  );
}
