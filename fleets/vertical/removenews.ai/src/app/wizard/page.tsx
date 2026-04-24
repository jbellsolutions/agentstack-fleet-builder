"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PillButton from "@/components/ui/PillButton";
import { ArrowRight, ArrowLeft, Sparkles } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
const REASONS = [
  "The information is wrong",
  "It's outdated",
  "It's about a minor / expunged record",
  "Invasion of privacy",
  "It's defamatory",
  "Other",
] as const;

type Reason = (typeof REASONS)[number];

interface FormData {
  articleUrl: string;
  reasons: Reason[];
  correctInfo: string;
  whenChanged: string;
  expunged: string;
  privateInfo: string;
  defamatoryInfo: string;
  additionalContext: string;
}

/* ------------------------------------------------------------------ */
/*  Header (minimal)                                                   */
/* ------------------------------------------------------------------ */
function WizardHeader() {
  return (
    <header className="w-full px-4 sm:px-8 py-4 flex items-center justify-between max-w-4xl mx-auto">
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
/*  Progress indicator                                                 */
/* ------------------------------------------------------------------ */
function Progress({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-2 justify-center mb-8">
      {[1, 2, 3].map((s) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
              s <= step
                ? "bg-amber text-white"
                : "bg-card-border text-text-muted"
            }`}
          >
            {s}
          </div>
          {s < 3 && (
            <div
              className={`w-12 sm:w-20 h-0.5 rounded ${
                s < step ? "bg-amber" : "bg-card-border"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Step 1: Article URL                                                */
/* ------------------------------------------------------------------ */
function Step1({
  data,
  onChange,
  onNext,
}: {
  data: FormData;
  onChange: (d: Partial<FormData>) => void;
  onNext: () => void;
}) {
  const trimmed = data.articleUrl.trim();
  const valid =
    trimmed.length > 0 &&
    /^https?:\/\/.+\..+/.test(trimmed);

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">
          Enter your article URL
        </h2>
        <p className="mt-2 text-text-secondary text-sm sm:text-base">
          Paste the article URL below. We handle the writing and the
          research&nbsp;&mdash; you just submit.
        </p>
      </div>

      <Input
        type="url"
        placeholder="https://example.com/article-about-you"
        value={data.articleUrl}
        onChange={(e) =>
          onChange({
            articleUrl: (e.target as HTMLInputElement).value,
          })
        }
      />

      <Button onClick={onNext} disabled={!valid} size="lg" className="w-full">
        Next <ArrowRight className="w-5 h-5" />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Step 2: Reason Selection                                           */
/* ------------------------------------------------------------------ */
function Step2({
  data,
  onChange,
  onNext,
  onBack,
}: {
  data: FormData;
  onChange: (d: Partial<FormData>) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const toggle = (r: Reason) => {
    const set = new Set(data.reasons);
    if (set.has(r)) set.delete(r);
    else set.add(r);
    onChange({ reasons: Array.from(set) });
  };

  const valid = data.reasons.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">
          Why should this article be removed?
        </h2>
        <p className="mt-2 text-text-secondary text-sm sm:text-base">
          Select all that apply.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        {REASONS.map((r) => (
          <PillButton
            key={r}
            label={r}
            selected={data.reasons.includes(r)}
            onClick={() => toggle(r)}
          />
        ))}
      </div>

      <div className="flex gap-3">
        <Button variant="ghost" onClick={onBack} className="w-auto">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <Button
          onClick={onNext}
          disabled={!valid}
          size="lg"
          className="flex-1"
        >
          Next <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Step 3: Context Questions                                          */
/* ------------------------------------------------------------------ */
function Step3({
  data,
  onChange,
  onBack,
  onSubmit,
  loading,
}: {
  data: FormData;
  onChange: (d: Partial<FormData>) => void;
  onBack: () => void;
  onSubmit: () => void;
  loading: boolean;
}) {
  const has = (r: Reason) => data.reasons.includes(r);

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-text-primary">
          Tell us a bit more
        </h2>
        <p className="mt-2 text-text-secondary text-sm sm:text-base">
          This helps our AI write a stronger removal request.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {has("The information is wrong") && (
          <Input
            multiline
            label="What is the correct information?"
            placeholder="Describe what the article gets wrong and what the truth is..."
            value={data.correctInfo}
            onChange={(e) =>
              onChange({
                correctInfo: (e.target as HTMLTextAreaElement).value,
              })
            }
          />
        )}

        {has("It's outdated") && (
          <Input
            label="When did this information change?"
            placeholder="e.g., The charges were dropped in March 2022"
            value={data.whenChanged}
            onChange={(e) =>
              onChange({
                whenChanged: (e.target as HTMLInputElement).value,
              })
            }
          />
        )}

        {has("It's about a minor / expunged record") && (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">
              Has the record been officially expunged?
            </label>
            <div className="flex gap-3">
              <PillButton
                label="Yes"
                selected={data.expunged === "yes"}
                onClick={() => onChange({ expunged: "yes" })}
              />
              <PillButton
                label="No"
                selected={data.expunged === "no"}
                onClick={() => onChange({ expunged: "no" })}
              />
            </div>
          </div>
        )}

        {has("Invasion of privacy") && (
          <Input
            multiline
            label="What private information is exposed?"
            placeholder="Describe the private information the article reveals..."
            value={data.privateInfo}
            onChange={(e) =>
              onChange({
                privateInfo: (e.target as HTMLTextAreaElement).value,
              })
            }
          />
        )}

        {has("It's defamatory") && (
          <Input
            multiline
            label="What specifically is defamatory?"
            placeholder="Explain which statements are defamatory and why..."
            value={data.defamatoryInfo}
            onChange={(e) =>
              onChange({
                defamatoryInfo: (e.target as HTMLTextAreaElement).value,
              })
            }
          />
        )}

        <Input
          multiline
          label="Any additional context? (optional)"
          placeholder="Anything else that might help strengthen your removal request..."
          value={data.additionalContext}
          onChange={(e) =>
            onChange({
              additionalContext: (e.target as HTMLTextAreaElement).value,
            })
          }
        />
      </div>

      <div className="flex gap-3">
        <Button variant="ghost" onClick={onBack} className="w-auto">
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <Button
          onClick={onSubmit}
          loading={loading}
          size="lg"
          className="flex-1"
        >
          <Sparkles className="w-5 h-5" />
          Generate My Letter
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Loading overlay                                                    */
/* ------------------------------------------------------------------ */
function LoadingOverlay() {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-20">
      <div className="spinner !w-10 !h-10 !border-[3px] text-amber" />
      <div className="text-center">
        <h2 className="text-xl font-bold text-text-primary">
          Generating your removal letter...
        </h2>
        <p className="mt-2 text-text-secondary text-sm">
          Our AI is analyzing the article and crafting your request. This usually
          takes about 30&nbsp;seconds.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Wizard page                                                        */
/* ------------------------------------------------------------------ */
export default function WizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<FormData>({
    articleUrl: "",
    reasons: [],
    correctInfo: "",
    whenChanged: "",
    expunged: "",
    privateInfo: "",
    defamatoryInfo: "",
    additionalContext: "",
  });

  const update = (partial: Partial<FormData>) =>
    setData((prev) => ({ ...prev, ...partial }));

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      // Build contextAnswers object from individual fields
      const contextAnswers: Record<string, string> = {};
      if (data.correctInfo) contextAnswers["What is incorrect and what is the truth?"] = data.correctInfo;
      if (data.whenChanged) contextAnswers["When did this information change or become outdated?"] = data.whenChanged;
      if (data.expunged) contextAnswers["Details about the minor or expunged record"] = data.expunged;
      if (data.privateInfo) contextAnswers["What private information does the article reveal?"] = data.privateInfo;
      if (data.defamatoryInfo) contextAnswers["What specifically is defamatory?"] = data.defamatoryInfo;
      if (data.additionalContext) contextAnswers["Additional context"] = data.additionalContext;

      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleUrl: data.articleUrl,
          reasons: data.reasons,
          contextAnswers,
        }),
      });
      const result = await res.json();
      if (result.status === "failed") {
        setError(result.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }
      if (result.submissionId) {
        router.push(`/results/${result.submissionId}`);
      } else {
        setError("Something went wrong. Please try again.");
        setLoading(false);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      <WizardHeader />

      <main className="flex-1 flex items-start justify-center px-4 sm:px-8 py-8 sm:py-16">
        <div className="w-full max-w-xl">
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <LoadingOverlay />
          ) : (
            <>
              <Progress step={step} />

              <div className="bg-card-bg border border-card-border rounded-2xl p-6 sm:p-10 shadow-sm">
                {step === 1 && (
                  <Step1
                    data={data}
                    onChange={update}
                    onNext={() => setStep(2)}
                  />
                )}
                {step === 2 && (
                  <Step2
                    data={data}
                    onChange={update}
                    onNext={() => setStep(3)}
                    onBack={() => setStep(1)}
                  />
                )}
                {step === 3 && (
                  <Step3
                    data={data}
                    onChange={update}
                    onBack={() => setStep(2)}
                    onSubmit={handleSubmit}
                    loading={loading}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
