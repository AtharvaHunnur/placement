// app/api/mockinterview/evaluate/route.ts
import { NextResponse } from "next/server";
import { evaluateAnswerWithGemini } from "@/lib/gemini";
import { db } from "../../../../lib/firebase";
import { collection, addDoc } from "firebase/firestore";

export async function POST(req: Request) {
  try {
    const { question, answer, studentId = null } = await req.json();
    if (!question || !answer) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const feedback = await evaluateAnswerWithGemini(question, answer);

    // optionally persist the evaluation (student results)
    await addDoc(collection(db, "mock_results"), {
      studentId,
      question,
      answer,
      feedback,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, feedback });
  } catch (err) {
    console.error("evaluate error", err);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
