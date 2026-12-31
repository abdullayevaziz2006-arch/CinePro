import React from "react";
import { getAllCatalogItems } from "@/lib/filter-engine";
import { MyLibraryClient } from "@/components/MyLibraryClient";

export const dynamic = "force-dynamic";

export default async function MyPage() {
  const { items } = await getAllCatalogItems();
  return <MyLibraryClient allItems={items} />;
}
