import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LessonView } from "@/components/lesson/LessonView";
import { chapterOfLesson } from "@/content/chapters";
import { getLesson, lessons } from "@/content/lessons";

// Cache Components needs at least one sample; unknown ids fall through to notFound().
export function generateStaticParams() {
  return Object.keys(lessons).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/lesson/[id]">): Promise<Metadata> {
  const lesson = getLesson((await params).id);
  return { title: lesson?.title ?? "Lesson not found" };
}

// The lesson id is URL data, so the page streams behind a placeholder of the
// same two sheets; navigation from the chapters list shows it at once.
export default function LessonPage({ params }: PageProps<"/lesson/[id]">) {
  return (
    <Suspense fallback={<LessonPlaceholder />}>
      <Lesson params={params} />
    </Suspense>
  );
}

async function Lesson({ params }: { params: PageProps<"/lesson/[id]">["params"] }) {
  const lesson = getLesson((await params).id);
  if (!lesson) notFound();
  const chapter = chapterOfLesson(lesson.id);
  const position = chapter ? chapter.lessonIds.indexOf(lesson.id) + 1 : 1;
  const crumbs = [
    { label: "Chapters", href: "/chapters" },
    ...(chapter ? [{ label: chapter.name, href: `/chapters#chapter-${chapter.n}` }] : []),
    { label: `Lesson ${position} of ${chapter?.lessonIds.length ?? 1}` },
  ];
  return <LessonView lesson={lesson} crumbs={crumbs} />;
}

function LessonPlaceholder() {
  return (
    <div className="mx-auto grid w-full max-w-[1280px] items-start gap-5 px-2.5 pb-16 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
      <div className="min-h-[60svh] rounded-sheet bg-paper shadow-sheet" />
      <div className="hidden min-h-[40svh] rounded-sheet bg-paper shadow-sheet lg:block" />
      <p role="status" className="sr-only">
        Opening the lesson
      </p>
    </div>
  );
}
