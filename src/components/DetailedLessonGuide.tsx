import {AlertTriangle, BookOpen, CheckCircle2, Compass, GitBranch, Repeat} from 'lucide-react';
import type {LessonTopic} from '../types/algorithm';

interface DetailedLessonGuideProps {
  lesson: LessonTopic;
  mistakeContext?: string | null;
  onReturnToPractice?: () => void;
  onOpenPracticeHub?: () => void;
}

interface LessonDetailSpec {
  badge: string;
  title: string;
  summary: string;
  blocks: Array<{shape: string; name: string; role: string}>;
  traceTitle: string;
  traceSteps: Array<{step: string; detail: string; state: string}>;
  commonMistakes: Array<{mistake: string; fix: string}>;
}

const LESSON_DETAILS: Record<LessonTopic, LessonDetailSpec> = {
  linear: {
    badge: 'Хичээл 01 · Дэлгэрэнгүй тайлбар',
    title: 'Шугаман алгоритм, координат болон дараалал',
    summary:
      'Шугаман алгоритм нь нөхцөл шалгалт болон давталтгүйгээр эхлэлээс төгсгөл хүртэл алхам бүрийг бичигдсэн дарааллаар яг нэг удаа гүйцэтгэдэг бүтэц юм.',
    blocks: [
      {
        shape: '⬭ Эхлэл / Төгсгөл',
        name: 'Терминатор (Эхлэл, Төгсгөл)',
        role: 'Алгоритмыг хаанаас эхлэх болон хаана дуусахыг заана.',
      },
      {
        shape: '▱ Оруулах',
        name: 'Оролтын утга авах',
        role: 'Бодлогын анхны өгөгдөл (ж.нь гарааны (X, Y), харсан зүг эсвэл a, b тоонууд)-ийг хамгийн эхэнд авна.',
      },
      {
        shape: '▭ Үйлдэл',
        name: 'Гүйцэтгэх команд',
        role: 'Урагш алхах, 90° эргэх, эсвэл S = a + b, өсөхөөр эрэмбэлэх зэрэг тооцооллыг дарааллаар гүйцэтгэнэ.',
      },
      {
        shape: '▱ Хэвлэх',
        name: 'Гаралт (Үр дүн)',
        role: 'Бүх үйлдэл дууссаны дараа эцсийн координат эсвэл бодсон хариуг дэлгэцэд харуулна.',
      },
    ],
    traceTitle: 'Жишээ бодолтын мөр: Гараа (1, 1), Хойд ↑ → Туг (4, 3)',
    traceSteps: [
      {
        step: '1. Оруулах',
        detail: 'Гарааны цэг (1, 1), зүг: Хойд ↑ авна.',
        state: 'Байрлал: (1, 1) · Хойд ↑',
      },
      {
        step: '2. Урагш 2 алхам',
        detail: 'Хойд (дээш) чиглэл нь Y координатыг нэмэгдүүлнэ (1 + 2 = 3).',
        state: 'Байрлал: (1, 3) · Хойд ↑',
      },
      {
        step: '3. Баруун тийш 90°',
        detail: 'Хойноос баруун эргэхэд Зүүн биш Баруун → зүг рүү харна.',
        state: 'Байрлал: (1, 3) · Баруун →',
      },
      {
        step: '4. Урагш 3 ба Хэвлэх',
        detail: 'Баруун чиглэл нь X координатыг нэмэгдүүлнэ (1 + 3 = 4).',
        state: 'Хүрсэн цэг: (4, 3) ✓',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Оруулах блокийг үйлдлийн дараа тавих эсвэл гарааны чиглэлийг андуурах',
        fix: 'Flowgorithm схемд эхлээд «▱ Оруулах» блокоор гарааны (X, Y) ба чиглэлийг аваад дараа нь хөдлөх үйлдлүүдээ угсарна.',
      },
      {
        mistake: 'X ба Y координатыг солих (дээш явахад X нэмэгдэнэ гэж бодох)',
        fix: 'Хойд ↑ (дээш) ба Өмнөд ↓ (доош) нь Y тэнхлэгийг, харин Баруун → ба Зүүн ← нь X тэнхлэгийг өөрчилдөг.',
      },
      {
        mistake: 'УМЗО тоон бодлогод сэлгэмэлийг буруу хослох (жишээ нь a/b + c/d)',
        fix: 'Эхлээд 4 тоогоо өсөхөөр s₁ ≤ s₂ ≤ s₃ ≤ s₄ эрэмбэлээд, бага хоёрыг хүртвэрт, их хоёрыг хуваарьт (s₁/s₃ + s₂/s₄) байрлуулна.',
      },
    ],
  },
  branching: {
    badge: 'Хичээл 02 · Дэлгэрэнгүй тайлбар',
    title: 'Салаалсан алгоритм: Гүйцэт ба Гүйцэт бус бүтэц',
    summary:
      'Салаалсан алгоритм нь ромбо (◇) нөхцөлийг шалгаад «Тийм» (Үнэн) эсвэл «Үгүй» (Худал) хариунаас хамааран тохирох замыг сонгодог.',
    blocks: [
      {
        shape: '▱ Оруулах',
        name: 'Шалгах утга авах',
        role: 'Нөхцөлтэй тулгах утгыг (жишээ нь оноо = 54, бороо = Үгүй, эсвэл гэрэл = Улаан) эхэнд оруулна.',
      },
      {
        shape: '◇ Нөхцөл (Ромбо)',
        name: 'Харьцуулах шийдвэр',
        role: 'Дотор нь зөвхөн Тийм (Үнэн) эсвэл Үгүй (Худал) гэж хариулагдах нөхцөл бичнэ (жишээ нь: оноо ≥ 60 уу?).',
      },
      {
        shape: '▭ Тийм & Үгүй салаа (Гүйцэт)',
        name: 'Гүйцэт салаалалт',
        role: 'ХЭРЭВ... БОЛ... ҮГҮЙ БОЛ... бүтэцтэй. Тийм ба Үгүй хоёр талд хоёуланд нь заавал гүйцэтгэх үйлдэл байна.',
      },
      {
        shape: '▭ Зөвхөн Тийм (Гүйцэт бус)',
        name: 'Гүйцэт бус салаалалт',
        role: 'Зөвхөн ХЭРЭВ... БОЛ... бүтэцтэй. Нөхцөл «Үгүй» бол ямар ч нэмэлт үйлдэл хийлгүй шууд дараагийн алхам руу орно.',
      },
    ],
    traceTitle: 'Жишээ мөр: Оноо = 54 үед «оноо ≥ 60 уу?» шалгах',
    traceSteps: [
      {
        step: '1. Оруулах',
        detail: 'Шалгах утга оноо = 54-ийг авна.',
        state: 'оноо = 54',
      },
      {
        step: '2. ◇ Нөхцөл шалгах',
        detail: '54 ≥ 60 мөн үү? 54 нь 60-аас бага тул хариу ХУДАЛ (Үгүй).',
        state: 'Үр дүн: ҮГҮЙ',
      },
      {
        step: '3. Салаа сонгох',
        detail: 'Гүйцэт салаалалт бол «Үгүй → Тэнцсэнгүй» биелнэ; Гүйцэт бус бол үйлдэл алгасаад шууд гарна.',
        state: 'Зөвхөн 1 салаа ажиллана',
      },
      {
        step: '4. Хэвлэх / Дуусах',
        detail: 'Сонгогдсон ганц салааны үр дүнг харуулаад алгоритм дуусна.',
        state: 'Гаралт: Тэнцсэнгүй ✓',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Гүйцэт ба Гүйцэт бус салаалалтыг андуурах',
        fix: 'Бодлогод «Үгүй бол ...» гэж хоёр дахь үйлдэл байвал ГҮЙЦЭТ (Тийм ба Үгүй блок хоёулаа орно). Зөвхөн «Тийм бол ...» гэсэн бол ГҮЙЦЭТ БУС (Үгүй блок нэмэхгүй).',
      },
      {
        mistake: 'Тийм ба Үгүй хоёр салаа хоёулаа зэрэг биелнэ гэж андуурах',
        fix: 'Нөхцөл шалгахад зөвхөн ганц л зам нээгддэг: Үнэн бол Тийм замаар, Худал бол Үгүй замаар явна.',
      },
      {
        mistake: 'Оруулах утгыг бодлогын нөхцөлд тааруулаагүй орхих',
        fix: 'Хэрэв бодлого «Худал (Үгүй) зам харуулах» гэсэн бол оруулах оноогоо 60-аас бага (ж.нь 45), «Тийм зам» гэсэн бол 60-аас их (ж.нь 85) болгож тохируулна.',
      },
    ],
  },
  loop: {
    badge: 'Хичээл 03 · Дэлгэрэнгүй тайлбар',
    title: 'Давталттай алгоритм: Жиших нөхцөл ба зогсох цэг',
    summary:
      'Давталттай алгоритм нь нэг буюу бүлэг үйлдлийг тодорхой жиших нөхцөл биелэх (Тийм байх) зуур олон дахин давтаж, нөхцөл «Үгүй» болох агшинд зогсдог.',
    blocks: [
      {
        shape: '▱ Оруулах (N ба эхлэл)',
        name: 'Зорилго ба тоолуур',
        role: 'Давтах тоо эсвэл зорилтот хэмжээ N (ж.нь N = 3 хутгалт, 250 мл), мөн эхлэх утга i = 0-ийг оруулна.',
      },
      {
        shape: '◇ Жиших нөхцөл',
        name: 'Төлөвийг жиших',
        role: 'Одоогийн утгыг зорилтот жишигтэй тулгана (жишээ нь: i < N үү? эсвэл ус < 250 мл уу?).',
      },
      {
        shape: '▭ Давтах үйлдэл + Тоолуур',
        name: 'Үйлдэл ба утга өөрчлөх',
        role: 'Үндсэн үйлдлийг (хутгах, ус нэмэх) хийгээд тоолуурыг i = i + 1 болгож ахиулна.',
      },
      {
        shape: '↺ Буцаж жиших & ▱ Хэвлэх',
        name: 'Буцах сум ба төгсгөл',
        role: 'Нөхцөл рүү буцаж дахин шалгана; i = N болмогц «Үгүй» салаагаар гарч үр дүнг хэвлэнэ.',
      },
    ],
    traceTitle: 'Жишээ мөр: N = 3 үед «ДАВТ (i < 3)» хэрхэн ажиллах вэ?',
    traceSteps: [
      {
        step: '1-р давталт (i = 0)',
        detail: '0 < 3 нь Тийм → 1 дэх удаа хутгана → i = 1 болно.',
        state: 'Хутгасан: 1 удаа',
      },
      {
        step: '2-р давталт (i = 1)',
        detail: '1 < 3 нь Тийм → 2 дахь удаа хутгана → i = 2 болно.',
        state: 'Хутгасан: 2 удаа',
      },
      {
        step: '3-р давталт (i = 2)',
        detail: '2 < 3 нь Тийм → 3 дахь удаа хутгана → i = 3 болно.',
        state: 'Хутгасан: 3 удаа',
      },
      {
        step: 'Шалгалт (i = 3)',
        detail: '3 < 3 нь ҮГҮЙ (Худал) тул давталтаас гарч «Цай бэлэн» гэж хэвлэнэ.',
        state: 'Нийт 3 удаа · Зогсов ✓',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Давталтын тоог 1-ээр зөрүүлэх (i < 3 үед 2 эсвэл 4 удаа гэж бодох)',
        fix: 'i = 0-ээс эхэлж i < N гэж шалгавал i = 0, 1, ..., N−1 буюу яг N удаа давтана (N = 3 бол 0, 1, 2 гээд 3 удаа).',
      },
      {
        mistake: '«↺ Буцаж жиших» блокийг мартсан эсвэл «Хэвлэх»-ийн дараа тавьсан',
        fix: 'Зөв дараалал нь үргэлж: Оруулах → ◇ Жиших нөхцөл → ▭ Давтах үйлдэл → ↺ Буцаж жиших → ▱ Хэвлэх (Төгсгөл) байна.',
      },
      {
        mistake: 'Оруулах N утгыг бодлогын шаардсан тоонд тааруулаагүй',
        fix: 'Оруулах утгын хэсэг дэх N гулсуур болон шалгуур («Хутгах тоогоор», «Уусалтаар» г.м)-ийг бодлоготой яг ижил тохируулна уу.',
      },
    ],
  },
};

export function DetailedLessonGuide({
  lesson,
  mistakeContext,
  onReturnToPractice,
  onOpenPracticeHub,
}: DetailedLessonGuideProps) {
  const spec = LESSON_DETAILS[lesson];

  return (
    <section
      aria-label="Дэлгэрэнгүй хичээл ба тайлбар"
      className="pt-6 border-t border-slate-200 flex flex-col gap-5"
    >
      {mistakeContext && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <BookOpen className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-950">
              <p className="font-semibold">
                Алдаагаа засахын тулд энэ хичээлийг харахыг санал болгож байна
              </p>
              <p className="text-amber-900 mt-0.5 leading-snug">
                {mistakeContext}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onReturnToPractice && (
              <button
                type="button"
                onClick={onReturnToPractice}
                className="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Дадлага руу буцах →
              </button>
            )}
            {onOpenPracticeHub && (
              <button
                type="button"
                onClick={onOpenPracticeHub}
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Бодлого руу буцах →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Detailed Concept Header */}
      <div className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-sky-700 mb-1">
              {lesson === 'linear' && <Compass className="w-3.5 h-3.5" />}
              {lesson === 'branching' && <GitBranch className="w-3.5 h-3.5" />}
              {lesson === 'loop' && <Repeat className="w-3.5 h-3.5" />}
              <span>{spec.badge}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              {spec.title}
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
              {spec.summary}
            </p>
          </div>
        </div>

        {/* 1. Block Roles Grid */}
        <div className="flex flex-col gap-2.5">
          <h3 className="text-sm font-semibold text-slate-900">
            1. Блок бүрийн үүрэг ба дараалал
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {spec.blocks.map((blk) => (
              <div
                key={blk.name}
                className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col gap-1"
              >
                <span className="text-xs font-mono font-semibold text-sky-700">
                  {blk.shape}
                </span>
                <span className="text-sm font-semibold text-slate-900">
                  {blk.name}
                </span>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {blk.role}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Step-by-Step Trace & Common Mistakes (2 Columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Trace Walkthrough */}
          <div className="rounded-xl bg-sky-50/60 border border-sky-200 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sky-900">
              <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
              <h3 className="text-sm font-semibold">{spec.traceTitle}</h3>
            </div>
            <div className="flex flex-col gap-2">
              {spec.traceSteps.map((row) => (
                <div
                  key={row.step}
                  className="rounded-lg bg-white border border-sky-100 px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">
                      {row.step}
                    </p>
                    <p className="text-xs text-slate-600 leading-snug">
                      {row.detail}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-sky-800 bg-sky-50 border border-sky-200 px-2 py-1 rounded-md shrink-0 self-start sm:self-center">
                    {row.state}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Common Mistakes & How to Fix */}
          <div className="rounded-xl bg-rose-50/50 border border-rose-200 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-rose-950">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <h3 className="text-sm font-semibold">
                Түгээмэл алдаа ба хэрхэн засах вэ?
              </h3>
            </div>
            <div className="flex flex-col gap-2.5">
              {spec.commonMistakes.map((item, i) => (
                <div
                  key={i}
                  className="rounded-lg bg-white border border-rose-100 px-3 py-2.5 flex flex-col gap-1"
                >
                  <p className="text-xs font-semibold text-rose-800">
                    Алдаа: {item.mistake}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <span className="font-semibold text-emerald-700">
                      Засах арга:{' '}
                    </span>
                    {item.fix}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
