
"use client";

import { useEffect, useState } from "react";

type Task = {
  id: number;
  name: string;
  detail: string;
};

type Records = {
  [date: string]: number[];
};

const initialTasks: Task[] = [
  { id: 1, name: "クロッキー", detail: "10分以上描く" },
  { id: 2, name: "人体の練習", detail: "身体の立体を意識する" },
  { id: 3, name: "模写", detail: "好きな作品を参考にする" },
  { id: 4, name: "自由制作", detail: "好きなものを描く" },
];

function dateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function Home() {
  const [today, setToday] = useState("");
useEffect(() => {
  setToday(dateKey(new Date()));
}, []);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [records, setRecords] = useState<Records>({});
  const [selectedDate, setSelectedDate] = useState(today);
  const [month, setMonth] = useState(new Date());
  const [customTask, setCustomTask] = useState("");
  const [image, setImage] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  const completedIds = records[selectedDate] || [];
  const completed = completedIds.length;
  const progress =
    tasks.length === 0
      ? 0
      : Math.round((completed / tasks.length) * 100);

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem("drawlog-tasks");
      const savedRecords = localStorage.getItem("drawlog-records");

      if (savedTasks) {
        const parsed = JSON.parse(savedTasks);

        if (Array.isArray(parsed)) {
          setTasks(
            parsed.map((task) => ({
              id: task.id,
              name: task.name,
              detail: task.detail,
            }))
          );

          // 以前のバージョンのチェック状態を今日の記録に移す
          if (!savedRecords) {
            const oldCompleted = parsed
              .filter((task) => task.done)
              .map((task) => task.id);

            if (oldCompleted.length > 0) {
              setRecords({ [today]: oldCompleted });
            }
          }
        }
      }

      if (savedRecords) {
        const parsed = JSON.parse(savedRecords);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setRecords(parsed);
        }
      }
    } catch {
      console.error("記録の読み込みに失敗しました");
    }

    setIsLoaded(true);
  }, [today]);

  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem("drawlog-tasks", JSON.stringify(tasks));
    localStorage.setItem("drawlog-records", JSON.stringify(records));
  }, [tasks, records, isLoaded]);

  function toggleTask(id: number) {
    setRecords((current) => {
      const currentIds = current[selectedDate] || [];

      const nextIds = currentIds.includes(id)
        ? currentIds.filter((item) => item !== id)
        : [...currentIds, id];

      return {
        ...current,
        [selectedDate]: nextIds,
      };
    });
  }

  function addTask() {
    if (!customTask.trim()) return;

    setTasks((current) => [
      ...current,
      {
        id: Date.now(),
        name: customTask.trim(),
        detail: "自分で追加した目標",
      },
    ]);

    setCustomTask("");
  }

  function changeMonth(amount: number) {
    setMonth(
      new Date(month.getFullYear(), month.getMonth() + amount, 1)
    );
  }

  function uploadImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setImage(URL.createObjectURL(file));
  }

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const calendarCells = [
    ...Array.from({ length: firstDay }, (_, i) => ({
      key: `empty-${i}`,
      day: null as number | null,
    })),
    ...Array.from({ length: daysInMonth }, (_, i) => ({
      key: `day-${i + 1}`,
      day: i + 1,
    })),
  ];

  return (
    <main className="min-h-screen bg-[#f7f8f3] text-[#30382f]">
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">

        <header className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[#426b50]">
              DrawLog.
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Your drawing journey starts here.
            </p>
          </div>
          <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
            <span className="text-xl">🌱</span>
            <span className="ml-2 font-bold">Lv.1</span>
          </div>
        </header>

        <section className="mb-7 rounded-3xl bg-[#426b50] p-7 text-white shadow-lg">
          <p className="text-sm font-semibold text-green-100">
            DAILY MISSION
          </p>
          <h2 className="mt-3 text-3xl font-black">
            今日も一歩、上達しよう。
          </h2>
          <p className="mt-3 text-sm text-green-100">
            小さな積み重ねが、未来の一枚を作る。
          </p>

          <div className="mt-7 flex items-end justify-between">
            <div>
              <p className="text-sm text-green-100">
                {selectedDate} の達成率
              </p>
              <p className="mt-1 text-4xl font-black">{progress}%</p>
            </div>
            <p className="text-sm font-bold">
              {completed} / {tasks.length} COMPLETE
            </p>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-[#d8f28a] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </section>

        <div className="grid gap-7 md:grid-cols-[1.2fr_0.8fr]">

          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-[#7c9a7b]">
                  DAILY CHECKLIST
                </p>
                <h2 className="mt-1 text-2xl font-black">
                  {selectedDate === today ? "今日の練習" : "過去の練習"}
                </h2>
              </div>
              <span className="text-3xl">✏️</span>
            </div>

            {selectedDate !== today && (
              <p className="mb-4 text-sm text-gray-500">
                過去の日付を表示中だよ。記録の確認や修正ができるよ。
              </p>
            )}

            <div className="space-y-3">
              {tasks.map((task) => {
                const done = completedIds.includes(task.id);

                return (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all ${
                      done
                        ? "border-[#c5dbad] bg-[#f1f7e9]"
                        : "border-gray-100 bg-[#fafbf8] hover:border-[#b4cda9]"
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                        done
                          ? "border-[#71975c] bg-[#71975c] text-white"
                          : "border-gray-300 text-transparent"
                      }`}
                    >
                      ✓
                    </div>

                    <div className="flex-1">
                      <p className={`font-bold ${done ? "text-gray-400 line-through" : ""}`}>
                        {task.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {task.detail}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#71975c]">
                      +10 XP
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex gap-2">
              <input
                value={customTask}
                onChange={(e) => setCustomTask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addTask();
                }}
                placeholder="新しい練習を追加..."
                className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#71975c]"
              />
              <button
                onClick={addTask}
                className="rounded-xl bg-[#426b50] px-5 font-bold text-white transition hover:bg-[#34553f]"
              >
                ＋
              </button>
            </div>
          </section>

          <div className="space-y-7">

            <section className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-xs font-bold tracking-widest text-[#7c9a7b]">
                YOUR PROGRESS
              </p>
              <h2 className="mt-1 text-2xl font-black">
                継続の記録
              </h2>

              <div className="mt-5 flex items-center justify-between">
                <button
                  onClick={() => changeMonth(-1)}
                  className="rounded-lg px-3 py-2 hover:bg-gray-100"
                >
                  ←
                </button>
                <p className="font-bold">
                  {year}年 {monthIndex + 1}月
                </p>
                <button
                  onClick={() => changeMonth(1)}
                  className="rounded-lg px-3 py-2 hover:bg-gray-100"
                >
                  →
                </button>
              </div>

              <div className="mt-4 grid grid-cols-7 gap-2 text-center">
                {["日", "月", "火", "水", "木", "金", "土"].map((day) => (
                  <p key={day} className="text-xs text-gray-400">
                    {day}
                  </p>
                ))}

                {calendarCells.map((cell) => {
                  if (cell.day === null) {
                    return <div key={cell.key} />;
                  }

                  const key = dateKey(
                    new Date(year, monthIndex, cell.day)
                  );
                  const hasRecord = (records[key] || []).length > 0;
                  const isSelected = selectedDate === key;
                  const isToday = today === key;

                  return (
                    <button
                      key={cell.key}
                      onClick={() => setSelectedDate(key)}
                      className={`flex aspect-square items-center justify-center rounded-xl text-sm font-semibold transition ${
                        isSelected
                          ? "ring-2 ring-[#426b50] ring-offset-2"
                          : ""
                      } ${
                        hasRecord
                          ? "bg-[#71975c] text-white hover:bg-[#426b50]"
                          : "bg-[#eef4e9] hover:bg-[#dce9d2]"
                      } ${
                        isToday && !hasRecord
                          ? "border-2 border-[#71975c]"
                          : ""
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                <span className="h-3 w-3 rounded bg-[#71975c]" />
                練習した日
              </div>

              <button
                onClick={() => {
                  setSelectedDate(today);
                  setMonth(new Date());
                }}
                className="mt-4 w-full rounded-xl bg-[#f1f7e9] py-3 text-sm font-bold text-[#426b50] hover:bg-[#e4efda]"
              >
                今日に戻る
              </button>
            </section>

            <section className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-xs font-bold tracking-widest text-[#7c9a7b]">
                YOUR ARTWORK
              </p>
              <h2 className="mt-1 text-2xl font-black">今日の作品</h2>

              <label className="mt-5 flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#cbd9c3] bg-[#f8faf5] p-4 transition hover:bg-[#f0f5e9]">
                {image ? (
                  <img
                    src={image}
                    alt="今日の作品"
                    className="max-h-64 rounded-xl object-contain"
                  />
                ) : (
                  <>
                    <span className="text-4xl">🖼️</span>
                    <p className="mt-3 text-sm font-bold">
                      作品をアップロード
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      クリックして画像を選択
                    </p>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={uploadImage}
                  className="hidden"
                />
              </label>
            </section>

          </div>
        </div>

        <footer className="mt-10 pb-5 text-center text-xs text-gray-400">
          DrawLog — Every stroke makes you better.
        </footer>

      </div>
    </main>
  );
}
