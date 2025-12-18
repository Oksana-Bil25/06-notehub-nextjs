"use client";

import { useState, type ChangeEvent, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "use-debounce";
import { AxiosError } from "axios";
import { Toaster } from "react-hot-toast";

import type { FetchNotesResponse } from "@/types/response";
import { fetchNotes, type FetchNotesParams } from "@/lib/api";

// Імпорт компонентів
import NoteList from "@/components/NoteList/NoteList";
import SearchBox from "@/components/SearchBox/SearchBox";
import Modal from "@/components/Modal/Modal";
import NoteForm from "@/components/NoteForm/NoteForm";
import Loader from "@/components/LoadingIndicator/LoadingIndicator";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import Pagination from "@/components/Pagination/Pagination";

import css from "./NotesPage.module.css";

const NOTES_PER_PAGE = 12;

export default function NotesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const [debouncedSearchQuery] = useDebounce(searchQuery, 1000);

  const queryParams: FetchNotesParams = {
    page: currentPage,
    perPage: NOTES_PER_PAGE,
    search: debouncedSearchQuery,
  };

  const { data, isLoading, isError } = useQuery<FetchNotesResponse>({
    queryKey: ["notes", queryParams],
    queryFn: () => fetchNotes(queryParams),

    placeholderData: (previousData: FetchNotesResponse | undefined) => {
      return previousData;
    },

    retry: (failureCount, error) => {
      if (error instanceof AxiosError && error.response?.status === 429) {
        return failureCount < 2;
      }
      return failureCount < 3;
    },
    retryDelay: (attempt) =>
      Math.min(attempt > 1 ? 2 ** attempt * 1000 : 1000, 30000),
  });

  useEffect(() => {
    if (data) {
      console.log("APP DEBUG: data received", data);
    }
  }, [data]);

  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  const filteredNotes = data?.notes;
  const totalPages = data?.totalPages || 0;

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (isLoading && !data) return <Loader />;
  if (isError) return <ErrorMessage />;

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox
          value={searchQuery}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
        />

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}

        <button className={css.button} onClick={handleOpenModal}>
          Create note +
        </button>
      </header>

      {/* Сповіщення */}
      <Toaster position="top-right" />

      {/* Список нотаток */}
      {Array.isArray(filteredNotes) && filteredNotes.length > 0 ? (
        <NoteList notes={filteredNotes} />
      ) : (
        <p className={css.emptyMessage}>No notes found.</p>
      )}

      {/* Модальне вікно для створення */}
      {openModal && (
        <Modal onClose={handleCloseModal}>
          <NoteForm onClose={handleCloseModal} />
        </Modal>
      )}
    </div>
  );
}
