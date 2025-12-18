"use client";

import Link from "next/link"; // Додаємо цей імпорт
import css from "./NoteItem.module.css";
import type { Note } from "@/types/note";

interface NoteItemProps {
  note: Note;
  onDelete: (id: string) => void;
}

const NoteItem = ({ note, onDelete }: NoteItemProps) => {
  return (
    <li className={css.listItem}>
      <h2 className={css.title}>{note.title}</h2>
      <p className={css.content}>{note.content}</p>

      <div className={css.footer}>
        <span className={css.tag}>{note.tag}</span>

        {/* Додаємо контейнер для кнопок дії */}
        <div className={css.actions}>
          <Link href={`/notes/${note.id}`} className={css.detailsLink}>
            View details
          </Link>

          <button className={css.button} onClick={() => onDelete(note.id)}>
            Delete
          </button>
        </div>
      </div>
    </li>
  );
};

export default NoteItem;
