"use client";

import { useState } from "react";
import { FindField } from "@/components/kit/find-field";

/** The search field of the home: what is typed opens the list of brands on it, with or without scripts. */
export function HomeFind({ action, label, clear }: { action: string; label: string; clear: string }) {
  const [value, setValue] = useState("");
  return <form className="hm-find" role="search" action={action}><FindField name="q" label={label} clear={clear} value={value} onValue={setValue} /></form>;
}
