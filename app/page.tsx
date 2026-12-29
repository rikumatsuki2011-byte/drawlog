
"use client";

import { useEffect, useState } from "react";

type Task = {
  id: number;
  name: string;
  detail: string;
  deletedAt?: string;
  history?: {
    name: string;
    detail: string;
    endDate: string;
  }[];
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

const DB_NAME = "drawlog-db";
const STORE_NAME = "images";

function openDrawLogDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveImagesToDB(images: { [date: string]: string }) {
  const db = await openDrawLogDB();

  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(images, "all");

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function loadImagesFromDB(): Promise<{ [date: string]: string } | null> {
  const db = await openDrawLogDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get("all");

    request.onsuccess = () => {
      db.close();
      resolve(request.result ?? null);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

export default function Home() {
  const [today, setToday] = useState("");
useEffect(() => {
  const currentDate = dateKey(new Date());
  setToday(currentDate);
  setSelectedDate(currentDate);
}, []);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
const [editName, setEditName] = useState("");
const [editDetail, setEditDetail] = useState("");
  const [records, setRecords] = useState<Records>({});
  const [images, setImages] = useState<{ [date: string]: string }>({});
  const [showArtwork, setShowArtwork] = useState(false);
  const [showGrowthComparison, setShowGrowthComparison] = useState(false);
  const [comparisonDate, setComparisonDate] = useState("");
  const [enlargedComparisonImage, setEnlargedComparisonImage] = useState("");
  // 作品が保存されている日付を古い順に並べる
const artworkDates = Object.keys(images)
  .filter((date) => Boolean(images[date]))
  .sort();

// 最新の作品の日付
const latestArtworkDate = artworkDates[artworkDates.length - 1] || "";

// 最新作品以外の日付
const comparisonArtworkDates = artworkDates.filter(
  (date) => date !== latestArtworkDate
);
// 比較する過去作品（未選択なら最新より1つ前の作品）
const selectedComparisonDate =
  comparisonDate && comparisonArtworkDates.includes(comparisonDate)
    ? comparisonDate
    : comparisonArtworkDates[comparisonArtworkDates.length - 1] || "";
    // 過去作品から最新作品までの経過日数
const elapsedDays =
  selectedComparisonDate && latestArtworkDate
    ? Math.max(
        0,
        Math.round(
          (new Date(latestArtworkDate + "T00:00:00").getTime() -
            new Date(selectedComparisonDate + "T00:00:00").getTime()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 0;

// 経過月数と残りの日数
const elapsedMonths = Math.floor(elapsedDays / 30);
const remainingDays = elapsedDays % 30;
  const [selectedDate, setSelectedDate] = useState("");
  const [month, setMonth] = useState(new Date(2000, 0, 1));
  const [customTask, setCustomTask] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
const [showLevelUp, setShowLevelUp] = useState(false);
const [displayedLevel, setDisplayedLevel] = useState(1);const [levelInitialized, setLevelInitialized] = useState(false);

useEffect(() => {
  setMonth(new Date());
}, []);
const visibleTasks = tasks
  .filter(
    (task) =>
      !task.deletedAt || selectedDate < task.deletedAt
  )
  .map((task) => {
    const oldVersion = (task.history || []).find(
      (version) => selectedDate < version.endDate
    );

    if (oldVersion) {
      return {
        ...task,
        name: oldVersion.name,
        detail: oldVersion.detail,
      };
    }

    return task;
  });
const completedIds = (records[selectedDate] || []).filter(
  (id) => visibleTasks.some((task) => task.id === id)
);
  const completed = completedIds.length;
  const progress =
    visibleTasks.length === 0
      ? 0
      : Math.round((completed / visibleTasks.length) * 100);
      const totalXP = Object.values(records).reduce(
    (total, ids) => total + ids.length * 10,
    0
  );

  const level = Math.floor(totalXP / 100) + 1;
  const currentLevelXP = totalXP % 100;

const [streak, setStreak] = useState(0);

useEffect(() => {
  if (!isLoaded || !today) return;

  let count = 0;
  const date = new Date(today + "T00:00:00");

  while (true) {
    const key = dateKey(date);

    if ((records[key] || []).length === 0) {
      break;
    }

    count++;
    date.setDate(date.getDate() - 1);
  }

  setStreak(count);
}, [records, today, isLoaded]);

useEffect(() => {
  if (!isLoaded) return;

  if (!levelInitialized) {
    setDisplayedLevel(level);
    setLevelInitialized(true);
    return;
  }

if (level > displayedLevel) {
  setShowLevelUp(true);
  setDisplayedLevel(level);
} else if (level < displayedLevel) {
  setDisplayedLevel(level);
}
}, [
  level,
  displayedLevel,
  isLoaded,
  levelInitialized,
  selectedDate,
  today,
]);

 
useEffect(() => {
  if (!today) return;

  async function loadData() {
    try {
      const savedTasks = localStorage.getItem("drawlog-tasks");
      const savedRecords = localStorage.getItem("drawlog-records");
      const savedImages = localStorage.getItem("drawlog-images");

      if (savedTasks) {
        const parsed = JSON.parse(savedTasks);

        if (Array.isArray(parsed)) {
          setTasks(
            parsed.map((task) => ({
              id: task.id,
              name: task.name,
              detail: task.detail,
              deletedAt: task.deletedAt,
              history: task.history || [],
            }))
          );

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

        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed)
        ) {
          setRecords(parsed);
        }
      }

      // まずIndexedDBに画像があるか確認
      let dbImages = await loadImagesFromDB();

      // なければ、古いlocalStorageから移行
      if (!dbImages && savedImages) {
        const parsedImages = JSON.parse(savedImages);

        if (
          parsedImages &&
          typeof parsedImages === "object" &&
          !Array.isArray(parsedImages)
        ) {
          await saveImagesToDB(parsedImages);
          dbImages = parsedImages;

          // 移行成功後に古いデータを削除
          localStorage.removeItem("drawlog-images");
        }
      }

      if (dbImages) {
        setImages(dbImages);
      }
    } catch (error) {
      console.error("記録の読み込みに失敗しました", error);
    } finally {
      setIsLoaded(true);
    }
  }

  loadData();
}, [today]);

 
useEffect(() => {
  if (!isLoaded) return;

  localStorage.setItem("drawlog-tasks", JSON.stringify(tasks));
  localStorage.setItem("drawlog-records", JSON.stringify(records));
}, [tasks, records, isLoaded]);

useEffect(() => {
  if (!isLoaded) return;

  saveImagesToDB(images).catch((error) => {
    console.error("画像の保存に失敗しました", error);
  });
}, [images, isLoaded]);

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
function handleImageUpload(
  event: React.ChangeEvent<HTMLInputElement>
) {
  const file = event.target.files?.[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    if (typeof reader.result === "string") {
      console.log("画像保存先の日付:", selectedDate);
      setImages((current) => ({
        ...current,
        [selectedDate]: reader.result as string,
      }));
    }
  };

  reader.readAsDataURL(file);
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
function deleteTask(id: number) {
  setTasks((current) =>
    current.map((task) =>
      task.id === id
        ? { ...task, deletedAt: selectedDate }
        : task
    )
  );
}
function editTask(id: number) {
  const task = visibleTasks.find((task) => task.id === id);

  if (!task) return;

  setEditingTaskId(id);
  setEditName(task.name);
  setEditDetail(task.detail);
}
function saveEditTask() {
  if (editingTaskId === null) return;

  if (editName.trim() === "") {
    alert("タスク名を入力してください");
    return;
  }

  setTasks((current) =>
    current.map((item) => {
      if (item.id !== editingTaskId) return item;

      const oldVersion = (item.history || []).find(
        (version) => selectedDate < version.endDate
      ) || {
        name: item.name,
        detail: item.detail,
      };

      const previousHistory = (item.history || []).filter(
        (version) => version.endDate <= selectedDate
      );

      return {
        ...item,
        history: [
          ...previousHistory,
          {
            name: oldVersion.name,
            detail: oldVersion.detail,
            endDate: selectedDate,
          },
        ],
        name: editName.trim(),
        detail: editDetail.trim(),
      };
    })
  );

  setEditingTaskId(null);
}
  function changeMonth(amount: number) {
    setMonth(
      new Date(month.getFullYear(), month.getMonth() + amount, 1)
    );
  }


  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
const practiceDays = Array.from(
  { length: daysInMonth },
  (_, i) => {
    const key = dateKey(new Date(year, monthIndex, i + 1));
    return (records[key] || []).length > 0;
  }
).filter(Boolean).length;

const monthlyRate = Math.round(
  (practiceDays / daysInMonth) * 100
);
const totalPracticeDays = Object.values(records).filter(
  (ids) => ids.length > 0
).length;
const sortedPracticeDates = Object.keys(records)
  .filter((key) => (records[key] || []).length > 0)
  .sort();

let bestStreak = 0;
let currentBest = 0;
let previousDate: Date | null = null;

sortedPracticeDates.forEach((key) => {
  const currentDate = new Date(key + "T00:00:00");

  if (
    previousDate &&
    currentDate.getTime() - previousDate.getTime() ===
      24 * 60 * 60 * 1000
  ) {
    currentBest++;
  } else {
    currentBest = 1;
  }

  bestStreak = Math.max(bestStreak, currentBest);
  previousDate = currentDate;
});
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
    <>
    {showLevelUp && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5">
    <div className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl">
      <div className="text-6xl">🎉</div>

      <h2 className="mt-4 text-3xl font-black text-[#426b50]">
        LEVEL UP!
      </h2>

      <p className="mt-3 text-lg font-bold">
        LEVEL {level}
      </p>

      <p className="mt-2 text-sm text-gray-500">
        新しいレベルに到達しました！
      </p>

      <button
        onClick={() => setShowLevelUp(false)}
        className="mt-6 w-full rounded-xl bg-[#426b50] py-3 font-bold text-white hover:bg-[#34553f]"
      >
        これからも頑張る！
      </button>
    </div>
  </div>
)}
{editingTaskId !== null && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5">
    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
      <h2 className="text-2xl font-black text-[#426b50]">
        EDIT TASK
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        タスクの内容を変更できます。
      </p>

      <div className="mt-6">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          タスク名
        </label>
        <input
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-[#fafbf8] p-3 outline-none focus:border-[#71975c]"
          placeholder="タスク名を入力"
        />
      </div>

      <div className="mt-4">
        <label className="mb-2 block text-sm font-bold text-gray-700">
          説明文
        </label>
        <textarea
          value={editDetail}
          onChange={(e) => setEditDetail(e.target.value)}
          rows={3}
          className="w-full resize-none rounded-xl border border-gray-200 bg-[#fafbf8] p-3 outline-none focus:border-[#71975c]"
          placeholder="説明文を入力"
        />
      </div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={() => setEditingTaskId(null)}
          className="flex-1 rounded-xl border border-gray-200 py-3 font-bold text-gray-500 hover:bg-gray-50"
        >
          キャンセル
        </button>

        <button
          onClick={saveEditTask}
          className="flex-1 rounded-xl bg-[#426b50] py-3 font-bold text-white hover:bg-[#34553f]"
        >
          保存する
        </button>
      </div>
    </div>
  </div>
)}

    <main className="min-h-screen bg-[#f7f8f3] text-[#30382f]">
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10">


<header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
  {/* ロゴ */}
  <div>
    <h1 className="text-3xl font-black tracking-tight text-[#426b50]">
      DrawLog.
    </h1>
    <p className="mt-1 text-sm text-gray-500">
      Your drawing journey starts here.
    </p>
  </div>

  {/* ステータス */}
  <div className="flex w-full gap-3 sm:w-auto">

   {/* 連続練習 */}
<div className="min-w-0 flex-1 rounded-2xl bg-white px-4 py-3 shadow-sm sm:flex-none sm:w-52">
  <div className="flex items-center justify-between">
    <div className="flex items-center">
      <span className="text-xl">🔥</span>
      <span className="ml-2 font-bold">連続練習</span>
    </div>

    <span className="text-xs font-bold text-[#71975c]">
      STREAK
    </span>
  </div>

  <div className="mt-3 flex items-baseline gap-1">
    <span className="text-3xl font-black text-[#426b50]">
      {streak}
    </span>
    <span className="text-sm font-bold text-gray-500">
      日
    </span>
  </div>

  <p className="mt-2 text-[10px] text-gray-400">
    {streak > 0 ? "いい調子！記録を更新しよう！" : "今日から記録を始めよう！"}
  </p>
</div>

  {/* レベル */}
<div className="min-w-0 flex-1 rounded-2xl bg-white px-4 py-3 shadow-sm sm:flex-none sm:w-52">
  <div className="flex items-center justify-between">
    <div className="flex items-center">
      <span className="text-xl">🌱</span>
      <span className="ml-2 font-bold">レベル</span>
    </div>

    <span className="text-lg font-black text-[#426b50]">
      Lv.{level}
    </span>
  </div>

  <p className="mt-3 text-sm font-bold text-[#71975c]">
    {totalXP} XP
  </p>

  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
    <div
      className="h-full rounded-full bg-[#71975c] transition-all duration-500"
      style={{ width: `${currentLevelXP}%` }}
    />
  </div>

  <p className="mt-2 text-[10px] text-gray-400">
    次のレベルまで {100 - currentLevelXP} XP
  </p>
 </div>

 </div>
</header>
<div className="mb-6 flex justify-end gap-2 flex-wrap">
  {/* 成長を振り返る */}
<button
  onClick={() => setShowGrowthComparison(true)}
  className="rounded-xl border border-[#dce8d5] bg-white px-4 py-2 text-sm font-bold text-[#426b50] shadow-sm transition hover:bg-[#f1f7e9]"
>
  📈 成長を振り返る
</button>

  {/* バックアップ保存 */}
  <button
    onClick={() => {
      const backupData = {
        tasks,
        records,
        images,
        exportedAt: new Date().toISOString(),
      };

      const blob = new Blob(
        [JSON.stringify(backupData, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `drawlog-backup-${today}.json`;

      link.click();

      URL.revokeObjectURL(url);
    }}
    className="rounded-xl border border-[#dce8d5] bg-white px-4 py-2 text-sm font-bold text-[#426b50] shadow-sm transition hover:bg-[#f1f7e9]"
  >
    💾 バックアップ保存
  </button>

  {/* バックアップ復元 */}
  <label
    htmlFor="drawlog-restore"
    className="cursor-pointer rounded-xl border border-[#dce8d5] bg-white px-4 py-2 text-sm font-bold text-[#426b50] shadow-sm transition hover:bg-[#f1f7e9]"
  >
    📂 バックアップから復元
  </label>

  <input
    id="drawlog-restore"
    type="file"
    accept=".json,application/json"
    className="hidden"
    onChange={async (e) => {
      const input = e.currentTarget;
      const file = input.files?.[0];

      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (
  !Array.isArray(data.tasks) ||
  !data.records ||
  typeof data.records !== "object" ||
  Array.isArray(data.records) ||
  !data.images ||
  typeof data.images !== "object" ||
  Array.isArray(data.images)
) {
  alert("バックアップファイルの形式が正しくありません");
  return;
}

// タスクの中身を検証
const validTasks = data.tasks.every(
  (task: any) =>
    task &&
    typeof task.id === "number" &&
    typeof task.name === "string" &&
    typeof task.detail === "string" &&
    (
      task.deletedAt === undefined ||
      typeof task.deletedAt === "string"
    ) &&
    (
      task.history === undefined ||
      (
        Array.isArray(task.history) &&
        task.history.every(
          (version: any) =>
            version &&
            typeof version.name === "string" &&
            typeof version.detail === "string" &&
            typeof version.endDate === "string"
        )
      )
    )
);

if (!validTasks) {
  alert("タスクデータに問題があります");
  return;
}

// 記録と画像の値も検証
const validRecords = Object.values(data.records).every(
  (ids: any) =>
    Array.isArray(ids) &&
    ids.every((id: any) => typeof id === "number")
);

const validImages = Object.values(data.images).every(
  (image: any) => typeof image === "string"
);

if (!validRecords || !validImages) {
  alert("記録または画像データに問題があります");
  return;
}

        if (!window.confirm("現在のデータをバックアップの内容で上書きしますか？")) {
          return;
        }

        setTasks(
          data.tasks.map((task: any) => ({
            id: task.id,
            name: task.name,
            detail: task.detail,
            deletedAt: task.deletedAt,
            history: task.history || [],
          }))
        );

       setRecords(data.records);

// IndexedDBへの保存完了を待つ
await saveImagesToDB(data.images);

setImages(data.images);

alert("バックアップから復元しました！");
      } catch {
        alert("ファイルの読み込みに失敗しました");
      } finally {
        input.value = "";
      }
    }}
  />

</div>
{/* 成長比較画面 */}
{showGrowthComparison && (
  <div className="fixed inset-0 z-50 overflow-y-auto bg-[#f7f8f3] p-5">
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-2xl font-black text-[#426b50]">
          📈 成長を振り返る
        </h2>

        <button
          onClick={() => setShowGrowthComparison(false)}
          className="rounded-xl bg-white px-4 py-2 font-bold text-gray-600 shadow-sm"
        >
          ✕ 閉じる
        </button>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-sm">
  <p className="mb-6 text-gray-500">
    過去の作品と現在の作品を比較してみよう。
  </p>

  {artworkDates.length >= 2 && (
  <div className="mb-8 rounded-2xl bg-[#f1f7e9] p-5 text-center">
    <p className="mb-2 text-sm font-bold text-[#71975c]">
      2つの作品の間に流れた時間
    </p>

    <p className="text-3xl font-black text-[#426b50]">
      {elapsedMonths > 0 && `${elapsedMonths}か月`}
      {remainingDays > 0 && `${remainingDays}日`}
      {elapsedDays === 0 && "同じ日"}
    </p>

    <p className="mt-2 text-xs text-gray-500">
      {selectedComparisonDate} → {latestArtworkDate}
    </p>
  </div>
)}

  {artworkDates.length === 0 ? (
    <p className="py-10 text-center text-gray-500">
      まだ作品がありません。まずは作品をアップロードしてみよう！
    </p>
  ) : artworkDates.length === 1 ? (
    <p className="py-10 text-center text-gray-500">
      比較するには、もう1枚作品が必要です。
    </p>
  ) : (
    <div>
      <p className="mb-4 font-bold text-[#426b50]">
        比較する過去の作品を選択
      </p>

      <select
        value={selectedComparisonDate}
        onChange={(e) => setComparisonDate(e.target.value)}
       className="mb-8 w-full cursor-pointer rounded-xl border border-[#dce8d5] bg-[#f8faf5] p-3 font-semibold text-[#426b50] shadow-sm outline-none transition focus:border-[#71975c] focus:ring-2 focus:ring-[#71975c]/20"
      >
        {comparisonArtworkDates.map((date) => (
          <option key={date} value={date}>
            {date}
          </option>
        ))}
      </select>
  <div className="mb-5 flex items-center justify-center gap-3 text-sm font-bold text-[#71975c] sm:hidden">
  <span>過去</span>
 <span className="text-lg">↓</span>
  <span>現在</span>
</div>
<div className="mb-5 hidden items-center justify-center gap-3 text-sm font-bold text-[#71975c] sm:flex">
  <span>過去</span>
  <span className="text-lg">→</span>
  <span>現在</span>
</div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      
        <div>
          <h3 className="mb-3 text-center font-bold text-gray-600">
            過去の作品
          </h3>
          <p className="mb-3 text-center text-sm text-gray-400">
            {selectedComparisonDate}
          </p>
          <img
            src={images[selectedComparisonDate]}
            alt="過去の作品"
            onClick={() => setEnlargedComparisonImage(images[selectedComparisonDate])}
            className="w-full cursor-zoom-in rounded-2xl bg-[#f8faf5] object-contain"
          />
        </div>

        <div>
          <h3 className="mb-3 text-center font-bold text-[#426b50]">
            最新の作品
          </h3>
          <p className="mb-3 text-center text-sm text-gray-400">
            {latestArtworkDate}
          </p>
          <img
            src={images[latestArtworkDate]}
            alt="最新の作品"
              onClick={() => setEnlargedComparisonImage(images[latestArtworkDate])}
            className="w-full cursor-zoom-in rounded-2xl bg-[#f8faf5] object-contain"
          />
        </div>
      </div>
    </div>
  )}
  {/* 比較画像の拡大表示 */}
{enlargedComparisonImage && (
  <div
    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4"
    onClick={() => setEnlargedComparisonImage("")}
  >
    <button
      onClick={() => setEnlargedComparisonImage("")}
      className="absolute right-5 top-5 rounded-xl bg-white px-4 py-2 font-bold text-gray-700"
    >
      ✕ 閉じる
    </button>

    <img
      src={enlargedComparisonImage}
      alt="拡大した作品"
      onClick={(e) => e.stopPropagation()}
      className="h-64 w-full cursor-zoom-in rounded-2xl border border-[#e5eadf] bg-[#f8faf5] p-3 object-contain sm:h-80"
    />
  </div>
)}

</div>
    </div>
  </div>
)}

 <section className="mb-7 rounded-3xl bg-[#426b50] p-5 text-white shadow-lg sm:p-7">
  <p className="text-sm font-semibold text-green-100">
    DAILY MISSION
  </p>

  <h2 className="mt-3 text-2xl font-black sm:text-3xl">
    今日も一歩、上達しよう。
  </h2>

  <p className="mt-3 text-sm text-green-100">
    小さな積み重ねが、未来の一枚を作る。
  </p>

  <div className="mt-7 flex items-end justify-between gap-3">
    <div>
      <p className="text-xs text-green-100 sm:text-sm">
        {selectedDate} の達成率
      </p>
      <p className="mt-1 text-4xl font-black">
        {progress}%
      </p>
    </div>

    <p className="whitespace-nowrap text-xs font-bold sm:text-sm">
      {completed} / {visibleTasks.length} COMPLETE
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

          <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-6">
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
  {visibleTasks.map((task) => {
    const done = completedIds.includes(task.id);

    return (
      <div
        key={task.id}
        className={`flex w-full items-center gap-2 rounded-2xl border p-3 transition-all sm:gap-4 sm:p-4 ${
          done
            ? "border-[#c5dbad] bg-[#f1f7e9]"
            : "border-gray-100 bg-[#fafbf8] hover:border-[#b4cda9]"
        }`}
      >
        <button
          onClick={() => toggleTask(task.id)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left sm:gap-4"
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

          <div className="min-w-0 flex-1">
            <p className={`font-bold ${done ? "text-gray-400 line-through" : ""}`}>
              {task.name}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              {task.detail}
            </p>
          </div>
        </button>

        <span className="shrink-0 whitespace-nowrap text-xs font-bold text-[#71975c] sm:text-sm">
          +10 XP
        </span>
<button
  onClick={() => editTask(task.id)}
  className="shrink-0 rounded-xl px-2 py-2 text-sm font-bold text-blue-400 transition hover:bg-blue-50 hover:text-blue-600"
  aria-label={`${task.name}を編集`}
>
  編集
</button>
        <button
          onClick={() => {
            if (window.confirm(`「${task.name}」を削除しますか？`)) {
              deleteTask(task.id);
            }
          }}
          className="shrink-0 rounded-xl px-2 py-2 text-sm font-bold text-red-400 transition hover:bg-red-50 hover:text-red-600"
          aria-label={`${task.name}を削除`}
        >
          削除
        </button>
      </div>
    );
  })}
</div>

            <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
  <h2 className="text-lg font-bold text-gray-700">
    今日の作品
  </h2>

  <p className="mt-1 text-xs text-gray-400">
    練習した作品を記録しよう
  </p>

  <input
   id="artwork-upload"
  name="artwork"
    type="file"
    accept="image/*"
    onChange={handleImageUpload}
    className="mt-4 block w-full text-sm text-gray-500"
  />

  {images[selectedDate] && (
    <img
      src={images[selectedDate]}
      alt="練習作品"
      onClick={() => setShowArtwork(true)}
      className="mt-4 max-h-80 w-full cursor-zoom-in rounded-xl bg-[#f8faf5] object-contain sm:max-h-96"
    />
  )}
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
          {showArtwork && images[selectedDate] && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">

    {/* 背景を押すと閉じる */}
    <button
      onClick={() => setShowArtwork(false)}
      aria-label="拡大表示を閉じる"
      className="absolute inset-0 cursor-zoom-out"
    />

    {/* 拡大画像 */}
    <div className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col items-end">

      <button
        onClick={() => setShowArtwork(false)}
        className="mb-3 rounded-full bg-white px-4 py-2 text-lg font-bold text-gray-800"
      >
        ✕ 閉じる
      </button>

      <img
        src={images[selectedDate]}
        alt="拡大した練習作品"
        className="max-h-[80vh] w-full rounded-xl object-contain"
      />

    </div>
  </div>
)}

          <div className="space-y-7">

            <section className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-xs font-bold tracking-widest text-[#7c9a7b]">
                YOUR PROGRESS
              </p>
              <h2 className="mt-1 text-2xl font-black">
                継続の記録
              </h2>
<div className="mt-4 rounded-2xl bg-[#f1f7e9] p-4">
  <p className="text-xs font-bold text-gray-500">
    TOTAL PRACTICE DAYS
  </p>

  <p className="mt-1 text-3xl font-black text-[#426b50]">
    {totalPracticeDays}
    <span className="ml-1 text-sm">日</span>
  </p>

  <p className="mt-1 text-xs text-gray-400">
    これまでに練習した日数
  </p>
</div>
<div className="mt-3 rounded-2xl bg-[#f8faf5] p-4">
  <p className="text-xs font-bold text-gray-500">
    BEST STREAK
  </p>
  <p className="mt-1 text-3xl font-black text-[#426b50]">
    {bestStreak}
    <span className="ml-1 text-sm">日</span>
  </p>
  <p className="mt-1 text-xs text-gray-400">
    これまでの最高連続練習日数
  </p>
</div>
              <div className="mt-5 flex items-center justify-between">
                <button
                  onClick={() => changeMonth(-1)}
                  className="rounded-lg px-3 py-2 hover:bg-gray-100"
                >
                  ←
                </button>
                <div className="text-center">
  <p className="font-bold">
    {year}年 {monthIndex + 1}月
  </p>

  <p className="mt-1 text-xs text-gray-400">
    練習日数：{practiceDays} / {daysInMonth}日
  </p>

  <p className="mt-1 text-sm font-bold text-[#71975c]">
    月間達成率 {monthlyRate}%
  </p>
</div>
                <button
                  onClick={() => changeMonth(1)}
                  className="min-h-10 min-w-10 rounded-lg px-3 py-2 text-1g hover:bg-gray-100"
                >
                  →
                </button>
              </div>

              <div className="mt-4 grid grid-cols-7 gap-1.5 text-center sm:gap-2">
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
                  const hasArtwork = Boolean(images[key]);
                  const isSelected = selectedDate === key;
                  const isToday = today === key;

                  return (
                    <button
                      key={cell.key}
                      onClick={() => setSelectedDate(key)}
                      className={`flex aspect-square min-w-0 items-center justify-center rounded-xl text-xs font-semibold transition sm:text-sm ${
                        isSelected
                          ? "ring-2 ring-[#426b50] ring-offset-2"
                          : ""
                      } ${
                        hasRecord
                          ? "bg-[#71975c] text-white hover:bg-[#426b50]"
                          : "bg-[#eef4e9] hover:bg-[#dce9d2]"
                      } ${
  isToday
    ? "border-2 border-[#d49b35]"
    : "border-2 border-transparent"
}`}
                    >
                    <div className="flex flex-col items-center justify-center">
  <span>{cell.day}</span>

  {hasArtwork && (
    <span className="mt-0.5 text-[8px] leading-none">
      🎨
    </span>
  )}
</div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-gray-400">
  <div className="flex items-center gap-2">
    <span className="h-3 w-3 rounded bg-[#71975c]" />
    練習した日
  </div>

  <div className="flex items-center gap-1">
    <span>🎨</span>
    作品を登録した日
  </div>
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



          </div>
        </div>

        <footer className="mt-10 pb-5 text-center text-xs text-gray-400">
          DrawLog — Every stroke makes you better.
        </footer>

      </div>
    </main>
  </>
  );
}

//おちんちん