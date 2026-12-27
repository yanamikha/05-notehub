import axios, { type AxiosResponse } from "axios";
import type { CreateNoteData, Note } from "../types/note";

const apiClient = axios.create({
  baseURL: "https://notehub-public.goit.study/api",
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_NOTEHUB_TOKEN ?? ""}`,
  },
});

export interface FetchNotesParams {
  page: number;
  perPage: number;
  search?: string;
}

export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

export const fetchNotes = async ({
  page,
  perPage,
  search,
}: FetchNotesParams): Promise<FetchNotesResponse> => {
  const response: AxiosResponse<FetchNotesResponse> = await apiClient.get(
    "/notes",
    {
      params: { page, perPage, ...(search ? { search } : {}) },
    },
  );
  return response.data;
};

export const createNote = async (note: CreateNoteData): Promise<Note> => {
  const response: AxiosResponse<Note> = await apiClient.post("/notes", note);
  return response.data;
};

export const deleteNote = async (id: string): Promise<Note> => {
  const response: AxiosResponse<Note> = await apiClient.delete(`/notes/${id}`);
  return response.data;
};
