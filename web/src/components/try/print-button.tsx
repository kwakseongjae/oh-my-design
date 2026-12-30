"use client";

export const PrintButton = ({ label }: { label: string }) => <button type="button" className="kit-pill kit-pill-primary" onClick={() => window.print()}>{label}</button>;
