"use client";

import Editor from "react-simple-wysiwyg";

// Tailwind's preflight strips list markers and link styling, which authored HTML relies on
const htmlClass =
  "[&_a]:text-blue-600 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6";

export function RichTextEditor({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (html: string) => void;
}) {
  return (
    <Editor
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`bg-white ${htmlClass}`}
    />
  );
}

export function Html({ html, className = "" }: { html: string; className?: string }) {
  return <div className={`${htmlClass} ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
