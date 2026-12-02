"use client";

import Editor from "react-simple-wysiwyg";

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
    <Editor id={id} value={value} onChange={(e) => onChange(e.target.value)} className="bg-white" />
  );
}

export function Html({ html, className = "" }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
