"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import {
  Link2,
  FileText,
  Mail,
  ChevronDown,
  Shield,
  Clock,
  Users,
  ArrowRight,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */
function Header() {
  return (
    <header className="w-full px-4 sm:px-8 py-4 flex items-center justify-between max-w-6xl mx-auto">
      <Link href="/" className="flex items-baseline gap-0.5">
        <span className="text-xl font-bold text-text-primary tracking-tight">
          RemoveNews
        </span>
        <sup className="text-[10px] font-semibold bg-amber text-white px-1.5 py-0.5 rounded-md ml-0.5 -top-2 relative">
          AI
        </sup>
      </Link>

      <Link href="/wizard">
        <Button size="sm">
          Draft My Request <ArrowRight className="w-4 h-4" />
          <span className="text-xs opacity-80 ml-1">Free</span>
        </Button>
      </Link>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */
function Hero() {
  return (
    <section className="px-4 sm:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24 max-w-3xl mx-auto text-center">
      <h1 className="text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-text-primary">
        Dealing with a{" "}
        <span className="text-amber">negative news</span> article?
        <br className="hidden sm:block" /> Start here.
      </h1>

      <p className="mt-6 text-lg sm:text-xl text-text-secondary leading-relaxed max-w-2xl mx-auto">
        We write the article removal request and find the editor&apos;s direct
        email&nbsp;&mdash; free, in 60&nbsp;seconds. Most people never know who
        to ask or what to say. We solve both.
      </p>

      <p className="mt-4 text-sm text-text-muted">
        Powered by{" "}
        <span className="font-semibold text-text-secondary">
          Reputation Resolutions
        </span>
        . 15,000+ rated negative news article removal experts since 2013.
      </p>

      <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link href="/wizard">
          <Button size="lg">
            Draft My Removal Request&nbsp;&mdash; Free
            <ArrowRight className="w-5 h-5" />
          </Button>
        </Link>

        <a
          href="https://reputationresolutions.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="secondary" size="lg">
            Want expert help?
          </Button>
        </a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  How It Works                                                       */
/* ------------------------------------------------------------------ */
const steps = [
  {
    icon: Link2,
    title: "Paste your article URL",
    description: "Drop the link to the article you want removed.",
  },
  {
    icon: FileText,
    title: "We write your removal letter with AI",
    description:
      "Our AI drafts a professional, legally-informed removal request.",
  },
  {
    icon: Mail,
    title: "We find the editor's email — you send it",
    description:
      "We locate the right contact so you can send with one click.",
  },
];

function HowItWorks() {
  return (
    <section className="px-4 sm:px-8 py-16 sm:py-20">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-text-primary mb-12">
          How it works
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {steps.map((step, i) => (
            <div
              key={i}
              className="bg-card-bg border border-card-border rounded-2xl p-8 text-center shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-light text-amber mb-5">
                <step.icon className="w-7 h-7" />
              </div>
              <div className="text-xs font-semibold text-amber mb-2 uppercase tracking-wide">
                Step {i + 1}
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">
                {step.title}
              </h3>
              <p className="text-text-secondary text-sm leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Social Proof Stats Bar                                             */
/* ------------------------------------------------------------------ */
const stats = [
  { icon: Users, value: "15,000+", label: "articles addressed" },
  { icon: Clock, value: "60-second", label: "turnaround" },
  { icon: Shield, value: "Free", label: "to use" },
];

function StatsBar() {
  return (
    <section className="px-4 sm:px-8 py-12">
      <div className="max-w-4xl mx-auto bg-card-bg border border-card-border rounded-2xl shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-card-border">
          {stats.map((stat, i) => (
            <div
              key={i}
              className="flex flex-col items-center py-8 px-4 gap-2"
            >
              <stat.icon className="w-6 h-6 text-amber mb-1" />
              <span className="text-2xl font-bold text-text-primary">
                {stat.value}
              </span>
              <span className="text-sm text-text-muted">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  FAQ                                                                */
/* ------------------------------------------------------------------ */
const faqs = [
  {
    q: "Is this really free?",
    a: "Yes. We write the removal letter and find the editor contact at no cost. If you want hands-on expert help, Reputation Resolutions offers paid services.",
  },
  {
    q: "How does the AI write the letter?",
    a: "Our AI analyzes your article and the reasons you provide, then drafts a professional removal request using proven templates that have helped remove thousands of articles.",
  },
  {
    q: "Will this guarantee the article is removed?",
    a: "No tool can guarantee removal since the decision is up to the publisher. However, a well-crafted request sent to the right person dramatically increases your chances.",
  },
  {
    q: "What happens to my data?",
    a: "We only use your information to generate the removal letter. Your data is never sold or shared with third parties.",
  },
  {
    q: "What if the article isn't removed?",
    a: "If you opt in, a removal expert from Reputation Resolutions will reach out with a free analysis and additional options.",
  },
];

function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="px-4 sm:px-8 py-16 sm:py-20">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-text-primary mb-10">
          Frequently asked questions
        </h2>

        <div className="flex flex-col gap-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="bg-card-bg border border-card-border rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left cursor-pointer"
              >
                <span className="font-semibold text-text-primary pr-4">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`w-5 h-5 text-text-muted shrink-0 transition-transform duration-200 ${
                    openIndex === i ? "rotate-180" : ""
                  }`}
                />
              </button>
              <div
                className="accordion-content"
                style={{
                  maxHeight: openIndex === i ? "200px" : "0px",
                  opacity: openIndex === i ? 1 : 0,
                }}
              >
                <p className="px-6 pb-5 text-text-secondary leading-relaxed text-sm">
                  {faq.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */
function Footer() {
  return (
    <footer className="px-4 sm:px-8 py-10 border-t border-card-border">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-text-muted">
        <p>
          Powered by{" "}
          <a
            href="https://reputationresolutions.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary font-medium hover:text-amber transition-colors"
          >
            Reputation Resolutions
          </a>
        </p>

        <div className="flex items-center gap-6">
          <a
            href="https://reputationresolutions.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-secondary transition-colors"
          >
            Privacy
          </a>
          <a
            href="https://reputationresolutions.com/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-secondary transition-colors"
          >
            Terms
          </a>
          <a
            href="https://reputationresolutions.com/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-secondary transition-colors"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function Home() {
  return (
    <div className="flex flex-col min-h-full">
      <Header />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <StatsBar />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
