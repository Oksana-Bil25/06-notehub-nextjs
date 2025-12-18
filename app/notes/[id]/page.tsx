import {
  QueryClient,
  HydrationBoundary,
  dehydrate,
} from "@tanstack/react-query";
import { fetchNoteById } from "@/lib/api"; // Імпортуємо нову функцію
import NoteDetailsClient from "./NoteDetails.client";

export default async function NotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["note", id],
    queryFn: () => fetchNoteById(id), // Передаємо тільки ID
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      {/* Контейнер для сірого фону навколо білої нотатки */}
      <main
        style={{
          backgroundColor: "#f4f7f6",
          minHeight: "100vh",
          padding: "40px",
        }}
      >
        <NoteDetailsClient />
      </main>
    </HydrationBoundary>
  );
}
