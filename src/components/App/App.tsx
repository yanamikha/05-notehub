import { useCallback, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";
import type { CreateNoteData } from "../../types/note";
import { createNote, deleteNote, fetchNotes } from "../../services/noteService";
import Modal from "../Modal/Modal";
import NoteForm from "../NoteForm/NoteForm";
import NoteList from "../NoteList/NoteList";
import Pagination from "../Pagination/Pagination";
import SearchBox from "../SearchBox/SearchBox";
import css from "./App.module.css";

const NOTES_PER_PAGE = 12;

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

export default function App() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const applySearch = useDebouncedCallback((value: string) => {
    setPage(1);
    setSearch(value.trim());
  }, 350);

  const notesQuery = useQuery({
    queryKey: ["notes", page, search],
    queryFn: () => fetchNotes({ page, perPage: NOTES_PER_PAGE, search }),
  });

  const createMutation = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const handleCloseModal = useCallback(() => setIsModalOpen(false), []);

  const handleCreateNote = async (note: CreateNoteData): Promise<void> => {
    try {
      await createMutation.mutateAsync(note);
      setIsModalOpen(false);
    } catch {
      // The mutation error is displayed in the form so the user can retry.
    }
  };

  const handleDeleteNote = (id: string): void => {
    deleteMutation.mutate(id);
  };

  const notes = notesQuery.data?.notes ?? [];
  const totalPages = notesQuery.data?.totalPages ?? 0;
  const errorMessage = notesQuery.error
    ? getErrorMessage(notesQuery.error)
    : deleteMutation.error
      ? getErrorMessage(deleteMutation.error)
      : null;
  const createError = createMutation.error
    ? getErrorMessage(createMutation.error)
    : null;

  return (
    <main className={css.app}>
      <header className={css.toolbar}>
        <a className={css.brand} href="/" aria-label="NoteHub home">
          <span className={css.brandMark} aria-hidden="true">
            N
          </span>
          <span>NoteHub</span>
        </a>
        <SearchBox onSearch={applySearch} />
        {totalPages > 1 && (
          <Pagination
            pageCount={totalPages}
            page={page}
            onPageChange={setPage}
          />
        )}
        <button
          className={css.button}
          type="button"
          onClick={() => {
            createMutation.reset();
            setIsModalOpen(true);
          }}
        >
          Create note <span aria-hidden="true">+</span>
        </button>
      </header>

      {notesQuery.isPending && <p className={css.status}>Loading notes…</p>}
      {errorMessage && (
        <p className={css.errorMessage} role="alert">
          {errorMessage}
        </p>
      )}
      {!notesQuery.isPending && !errorMessage && notes.length === 0 && (
        <p className={css.status}>
          {search ? "No notes match your search." : "No notes yet."}
        </p>
      )}
      {notes.length > 0 && (
        <NoteList notes={notes} onDelete={handleDeleteNote} />
      )}

      {isModalOpen && (
        <Modal onClose={handleCloseModal}>
          <h1 className={css.modalTitle}>Create a note</h1>
          <NoteForm
            onSubmit={handleCreateNote}
            onCancel={handleCloseModal}
            isPending={createMutation.isPending}
            error={createError}
          />
        </Modal>
      )}
    </main>
  );
}
