"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import {
  Lock,
  Unlock,
  Copy,
  Check,
  Mail,
  User,
  Building2,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface EditorContact {
  name: string;
  title: string;
  email: string;
}

interface EditorialDesk {
  department: string;
  email: string;
}

interface SubmissionResult {
  letterPreview: string;
  letterFull: string;
  editorContact: EditorContact;
  editorialDesk: EditorialDesk;
  articleUrl: string;
  publicationName: string;
}

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */
function ResultsHeader() {
  return (
    <header className="w-full px-4 sm:px-8 py-4 flex items-center justify-between max-w-5xl mx-auto">
      <Link href="/" className="flex items-baseline gap-0.5">
        <span className="text-xl font-bold text-text-primary tracking-tight">
          RemoveNews
        </span>
        <sup className="text-[10px] font-semibold bg-amber text-white px-1.5 py-0.5 rounded-md ml-0.5 -top-2 relative">
          AI
        </sup>
      </Link>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Copy button helper                                                 */
/* ------------------------------------------------------------------ */
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-amber transition-colors cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 text-green" /> Copied
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" /> Copy
        </>
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Locked state (email gate)                                          */
/* ------------------------------------------------------------------ */
function LockedState({
  preview,
  onUnlock,
}: {
  preview: string;
  onUnlock: (name: string, email: string) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const valid = name.trim().length > 0 && email.includes("@");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      await onUnlock(name, email);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Letter preview */}
      <div className="bg-card-bg border border-card-border rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-5 h-5 text-amber" />
          <h2 className="text-lg font-semibold text-text-primary">
            Your removal letter is ready
          </h2>
        </div>

        <div className="relative">
          <div className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
            {preview}
          </div>
          <div className="blur-locked mt-2 text-sm text-text-secondary leading-relaxed">
            This paragraph contains the detailed legal reasoning for why the
            article should be removed. It references specific inaccuracies and
            provides supporting evidence for the removal request. The letter
            continues with professional language designed to persuade the editor
            to take action promptly.
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-card-bg to-transparent" />
        </div>
      </div>

      {/* Unlock card */}
      <div className="bg-card-bg border-2 border-amber/30 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Unlock className="w-5 h-5 text-amber" />
          <h2 className="text-lg font-semibold text-text-primary">
            Unlock your letter &amp; editor contact
          </h2>
        </div>
        <p className="text-sm text-text-secondary mb-6">
          Enter your name and email to view the full letter and editor contact
          info.
        </p>

        <div className="flex flex-col gap-4">
          <Input
            label="Your name"
            placeholder="John Smith"
            value={name}
            onChange={(e) => setName((e.target as HTMLInputElement).value)}
          />
          <Input
            label="Your email"
            type="email"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail((e.target as HTMLInputElement).value)}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button
            onClick={handleSubmit}
            disabled={!valid}
            loading={loading}
            size="lg"
            className="w-full"
          >
            Unlock My Letter + Editor Contact
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Unlocked state                                                     */
/* ------------------------------------------------------------------ */
function UnlockedState({
  result,
  userName,
}: {
  result: SubmissionResult;
  userName: string;
}) {
  const [followUp, setFollowUp] = useState(true);

  // Replace placeholder name/contact from AI template with real user name
  const personalizedLetter = result.letterFull
    .replace("[Your Name]", userName)
    .replace("[Your Contact Information]", "");
  const fullLetterWithSignature = personalizedLetter.trimEnd();

  const mailtoLink = `mailto:${encodeURIComponent(
    result.editorContact.email
  )}?subject=${encodeURIComponent(
    `Content Removal Request — ${result.publicationName}`
  )}&body=${encodeURIComponent(fullLetterWithSignature)}`;

  return (
    <div className="flex flex-col gap-6">
      {/* Full letter */}
      <div className="bg-card-bg border border-card-border rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green" />
            <h2 className="text-lg font-semibold text-text-primary">
              Your removal letter
            </h2>
          </div>
          <CopyButton text={fullLetterWithSignature} />
        </div>

        <div className="bg-cream rounded-xl p-5 text-sm text-text-primary leading-relaxed whitespace-pre-line border border-card-border">
          {personalizedLetter.trimEnd()}
        </div>

        <a href={mailtoLink}>
          <Button size="lg" className="w-full mt-5">
            <Mail className="w-5 h-5" />
            Paste into Email &rarr; Send to {result.editorContact.name.split(" ")[0]}
          </Button>
        </a>
      </div>

      {/* Editor contact */}
      <div className="bg-card-bg border border-card-border rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-text-primary flex items-center gap-2">
            <User className="w-5 h-5 text-amber" />
            Editor&apos;s Direct Contact
          </h3>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green bg-green-light px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" /> Found
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-text-primary">
            {result.editorContact.name}
            <span className="text-text-muted font-normal">
              , {result.editorContact.title}
            </span>
          </p>
          <div className="flex items-center gap-2">
            <p className="text-sm text-amber font-medium">
              {result.editorContact.email}
            </p>
            <CopyButton text={result.editorContact.email} />
          </div>
        </div>
      </div>

      {/* Editorial desk */}
      <div className="bg-card-bg border border-card-border rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-text-primary flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber" />
            Editorial Desk
          </h3>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green bg-green-light px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" /> Found
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-text-primary">
            {result.editorialDesk.department}
          </p>
          <div className="flex items-center gap-2">
            <p className="text-sm text-amber font-medium">
              {result.editorialDesk.email}
            </p>
            <CopyButton text={result.editorialDesk.email} />
          </div>
        </div>
      </div>

      {/* Open email app */}
      <a href={mailtoLink}>
        <Button size="lg" className="w-full">
          <Mail className="w-5 h-5" />
          Open Email App
          <ExternalLink className="w-4 h-4" />
        </Button>
      </a>

      {/* Follow-up checkbox */}
      <label className="flex items-start gap-3 bg-card-bg border border-card-border rounded-xl p-5 cursor-pointer">
        <input
          type="checkbox"
          checked={followUp}
          onChange={(e) => setFollowUp(e.target.checked)}
          className="mt-0.5 w-5 h-5 accent-amber rounded"
        />
        <span className="text-sm text-text-secondary leading-relaxed">
          If the article is still up in 30 days, have a removal expert contact
          me with a free analysis.
        </span>
      </label>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Results page                                                       */
/* ------------------------------------------------------------------ */
export default function ResultsPage() {
  const params = useParams();
  const submissionId = params.id as string;

  const [unlocked, setUnlocked] = useState(false);
  const [userName, setUserName] = useState("");
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch submission data on mount
  useEffect(() => {
    async function fetchResult() {
      try {
        const res = await fetch(`/api/submission/${submissionId}`);
        if (res.ok) {
          const data = await res.json();

          // Parse editor contact from DB JSON
          const editorContact = data.editorContact || {};
          const editorialDesk = data.editorialDeskContact || {};

          // Extract preview (first ~200 chars of the letter)
          const fullLetter = data.generatedLetter || "";
          const previewEnd = fullLetter.indexOf("\n\n", 50);
          const preview =
            previewEnd > 0
              ? fullLetter.substring(0, previewEnd) + "..."
              : fullLetter.substring(0, 200) + "...";

          const mapped: SubmissionResult = {
            letterPreview: preview,
            letterFull: fullLetter,
            editorContact: {
              name: editorContact.name || "Editor",
              title: editorContact.title || "Managing Editor",
              email: editorContact.email || "",
            },
            editorialDesk: {
              department:
                editorialDesk.department ||
                editorialDesk.name ||
                "Editorial Standards & Corrections",
              email: editorialDesk.email || "",
            },
            articleUrl: data.articleUrl || "",
            publicationName: editorContact.publication || "The Publication",
          };

          setResult(mapped);

          // If already unlocked (has a linked lead), show unlocked state
          if (data.lead) {
            setUnlocked(true);
            setUserName(data.lead.name || "");
          }
        }
      } catch {
        // handle error — will fall back to placeholder
      } finally {
        setLoading(false);
      }
    }
    fetchResult();
  }, [submissionId]);

  const handleUnlock = async (name: string, email: string) => {
    const res = await fetch("/api/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, name, email }),
    });

    if (!res.ok) throw new Error("Unlock failed");

    const data = await res.json();
    if (data.success) {
      // Parse the unlock response and build result
      const editorContact = data.editorContact || {};
      const editorialDesk = data.editorialDesk || {};
      const fullLetter = data.letter || "";
      const previewEnd = fullLetter.indexOf("\n\n", 50);
      const preview =
        previewEnd > 0
          ? fullLetter.substring(0, previewEnd) + "..."
          : fullLetter.substring(0, 200) + "...";

      const unlockResult: SubmissionResult = {
        letterPreview: preview,
        letterFull: fullLetter,
        editorContact: {
          name: editorContact.name || "Editor",
          title: editorContact.title || "Managing Editor",
          email: editorContact.email || "",
        },
        editorialDesk: {
          department:
            editorialDesk.department ||
            editorialDesk.name ||
            "Editorial Standards & Corrections",
          email: editorialDesk.email || "",
        },
        articleUrl: data.articleUrl || result?.articleUrl || "",
        publicationName:
          editorContact.publication ||
          result?.publicationName ||
          "The Publication",
      };

      setResult(unlockResult);
      setUserName(name);
      setUnlocked(true);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-full">
        <ResultsHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="spinner !w-8 !h-8 !border-[3px] text-amber" />
            <p className="text-text-secondary text-sm">Loading results...</p>
          </div>
        </main>
      </div>
    );
  }

  // Fallback placeholder data when API is not yet wired up
  const displayResult: SubmissionResult = result || {
    letterPreview:
      "Dear Editor,\n\nI am writing to formally request the removal of an article published on your website that contains information about me that is [inaccurate/outdated/defamatory]...",
    letterFull:
      "Dear Editor,\n\nI am writing to formally request the removal of an article published on your website that contains information about me that is [inaccurate/outdated/defamatory].\n\nThe article in question, published at the URL provided, includes several statements that are factually incorrect and have caused significant harm to my personal and professional reputation.\n\nSpecifically, the article states [specific claims], which are demonstrably false because [reasoning]. I have attached supporting documentation that confirms the accurate information.\n\nUnder applicable privacy and defamation standards, I respectfully request that this article be removed or substantially corrected within 14 business days.\n\nI appreciate your prompt attention to this matter and am happy to provide any additional information needed to facilitate this request.\n\nThank you for your time and consideration.",
    editorContact: {
      name: "Sarah Mitchell",
      title: "Managing Editor",
      email: "s.mitchell@publication.com",
    },
    editorialDesk: {
      department: "Editorial Standards & Corrections",
      email: "corrections@publication.com",
    },
    articleUrl: "",
    publicationName: "The Publication",
  };

  return (
    <div className="flex flex-col min-h-full">
      <ResultsHeader />

      <main className="flex-1 px-4 sm:px-8 py-8 sm:py-12">
        <div className="max-w-2xl mx-auto">
          {!unlocked ? (
            <LockedState
              preview={displayResult.letterPreview}
              onUnlock={handleUnlock}
            />
          ) : (
            <UnlockedState result={displayResult} userName={userName} />
          )}
        </div>
      </main>
    </div>
  );
}
