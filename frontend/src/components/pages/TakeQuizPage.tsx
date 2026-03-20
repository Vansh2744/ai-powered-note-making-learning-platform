import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import type { QuizQuestion } from "@/types";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, Check, X, ArrowRight, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import axios from "axios";
import { backendUrl } from "@/utils/backendUrl";
import { useCurrentUser } from "../context/userContext";

export function TakeQuizPage() {
  const navigate = useNavigate();
  const { topic, count, difficulty } = useParams();
  const {user} = useCurrentUser()

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!topic || !count || !difficulty) return;
    const generateQuestions = async () => {
      const decodedTopic = decodeURIComponent(topic);

      const { data } = await axios.post(`${backendUrl}/quiz/generate-quiz/`, {
        topic: decodedTopic,
        number_of_questions: Number(count),
        difficulty,
      });

      const mockQuestions: QuizQuestion[] = data.questions;

      setQuestions(mockQuestions);
    };

    generateQuestions();
  }, []);

  const getCorrectOptionIndex = (q: QuizQuestion) =>
    q.options.findIndex((o) => o.is_correct);

  const getScore = () =>
    questions.filter((q) => answers[q.id] === getCorrectOptionIndex(q)).length;

  const handleAnswer = (optionIndex: number) => {
    setAnswers({ ...answers, [questions[currentIndex].id]: optionIndex });
  };

  const handleSubmit = async() => {
    const score = getScore();

    const result = {
      topic,
      difficulty,
      score,
      user_id: user.id,
      total_questions: questions.length,
      questions: questions.map((q) => ({
        question: q.question,
        explanation: q.explanation,
        selected_option: q.options[answers[q.id]]?.text ?? "",
        correct_option: q.options[getCorrectOptionIndex(q)]?.text ?? "",
        is_correct: answers[q.id] === getCorrectOptionIndex(q),
        options: q.options.map((opt) => ({
          text: opt.text,
          is_correct: opt.is_correct,
        })),
      })),
    };

    await axios.post(`${backendUrl}/quiz/store-result/`,
      result)
    setIsComplete(true);
  };

  if (isComplete) {
    const score = getScore();
    const percentage = Math.round((score / questions.length) * 100);

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="border rounded-xl p-8 text-center">
          <Trophy className="h-16 w-16 mx-auto mb-4 text-yellow-500" />
          <h2 className="text-2xl font-bold">Quiz Complete</h2>
          <p className="mt-2">
            Score: {score} / {questions.length}
          </p>
          <p className="text-4xl font-bold mt-4">{percentage}%</p>
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => {
            const isCorrect = answers[q.id] === getCorrectOptionIndex(q);

            return (
              <div
                key={q.id}
                className={cn(
                  "border p-4 rounded-lg",
                  isCorrect
                    ? "border-green-500 bg-green-50"
                    : "border-red-500 bg-red-50",
                )}
              >
                <p className="font-medium">
                  {i + 1}. {q.question}
                </p>
                <p className="text-sm mt-1">
                  Your answer:{" "}
                  <span
                    className={isCorrect ? "text-green-600" : "text-red-600"}
                  >
                    {q.options[answers[q.id]]?.text}
                  </span>
                </p>
                {!isCorrect && (
                  <p className="text-sm">
                    Correct answer:{" "}
                    <span className="text-green-600">
                      {q.options[getCorrectOptionIndex(q)]?.text}
                    </span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex justify-center items-center">
          <Button onClick={()=>navigate('/quiz/attempted')}>Attempted Quizes</Button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto text-center py-24">
        <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4" />
        <p>Preparing questions...</p>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isAnswered = answers[currentQuestion.id] !== undefined;
  const allAnswered = Object.keys(answers).length === questions.length;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between">
        <span>
          Question {currentIndex + 1} / {questions.length}
        </span>
      </div>

      <div className="border rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">
          {currentQuestion.question}
        </h2>

        {currentQuestion.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleAnswer(idx)}
            className={cn(
              "w-full text-left p-3 border rounded mb-2",
              answers[currentQuestion.id] === idx &&
                "border-primary bg-primary/10",
            )}
          >
            {opt.text}
          </button>
        ))}
      </div>

      <div className="flex justify-between">
        <Button
          variant="outline"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => i - 1)}
        >
          Previous
        </Button>

        {currentIndex === questions.length - 1 ? (
          <Button disabled={!allAnswered} onClick={handleSubmit}>
            Submit
          </Button>
        ) : (
          <Button
            disabled={!isAnswered}
            onClick={() => setCurrentIndex((i) => i + 1)}
          >
            Next
          </Button>
        )}
      </div>
    </div>
  );
}
