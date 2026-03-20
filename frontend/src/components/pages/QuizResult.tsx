import { backendUrl } from "@/utils/backendUrl";
import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { QuizResultProps } from "@/types";

type Option = {
  text: string;
};

export function QuizResult() {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState<QuizResultProps | null>(null);

  useEffect(() => {
    const displayQuiz = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/quiz/quiz/${quizId}`);
        setQuiz(data);
      } catch (error) {
        console.log(error);
      }
    };
    displayQuiz();
  }, [quizId]);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex justify-center items-center">
        <h1 className="text-3xl font-extrabold text-orange-500">
          {quiz?.topic}
        </h1>
      </div>
      <div className="text-center flex flex-col gap-5 justify-center items-center">
        <div className="w-fit bg-amber-400 px-10 py-2 rounded-2xl">
          <h2 className="text-2xl font-extrabold">
            Score: {quiz?.score} / {quiz?.total_questions}
          </h2>
        </div>
        <span className="font-extrabold text-lg bg-amber-200 rounded-2xl px-5 py-1">
          Difficulty - {quiz?.difficulty}
        </span>
      </div>

      {quiz?.questions.map((q, index) => (
        <div key={index} className="border rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg">
            Q{index + 1}. {q.question}
          </h3>
          <div className="space-y-2">
            {q.options?.map((opt, optIndex) => {
              const isCorrect = opt.option_text === q.correct_option;
              const isSelected = opt.option_text === q.selected_option;

              let optionStyle =
                "border rounded-md px-4 py-2 flex items-center gap-2";

              if (isCorrect) {
                optionStyle += " bg-green-100 border-green-500 text-green-700";
              } else if (isSelected && !q.is_correct) {
                optionStyle += " bg-red-100 border-red-500 text-red-700";
              } else {
                optionStyle += " bg-gray-50 border-gray-300";
              }

              return (
                <div key={optIndex} className={optionStyle}>
                  <span className="font-semibold">
                    {String.fromCharCode(65 + optIndex)}.
                  </span>
                  <span>{opt.option_text}</span>
                  <span className="ml-auto">
                    {isCorrect && "✅"}
                    {!isCorrect && isSelected && "❌"}
                  </span>
                </div>
              );
            })}
          </div>
          {q.explanation && (
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <p className="font-semibold text-blue-700 mb-1">Explanation</p>
              <p className="text-gray-700">{q.explanation}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
