import NdaCreator from "@/components/NdaCreator";
import { loadNdaTemplates } from "@/lib/templates";

export default async function Home() {
  const templates = await loadNdaTemplates();
  return <NdaCreator templates={templates} />;
}
