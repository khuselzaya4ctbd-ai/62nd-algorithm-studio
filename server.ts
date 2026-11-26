import 'dotenv/config';
import express from 'express';
import type {Request, Response} from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GoogleGenAI, ThinkingLevel} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type LessonTopic = 'linear' | 'branching' | 'loop';
type BranchingForm = 'complete' | 'incomplete';
type TutorPersona = 'robot' | 'girl';

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

function isValidTopic(value: unknown): value is LessonTopic {
  return value === 'linear' || value === 'branching' || value === 'loop';
}

function isValidBranchingForm(value: unknown): value is BranchingForm {
  return value === 'complete' || value === 'incomplete';
}

function isValidPersona(value: unknown): value is TutorPersona {
  return value === 'robot' || value === 'girl';
}

function buildSystemInstruction(
  topic: LessonTopic,
  branchingForm: BranchingForm,
  persona: TutorPersona,
): string {
  const topicLabel =
    topic === 'linear'
      ? 'Шугаман алгоритм (Үйлдлийн дараалал, роботын хөдөлгөөн, үгэн алгоритм)'
      : topic === 'branching'
        ? `Салаалсан алгоритм (${branchingForm === 'complete' ? 'Гүйцэт салаалалт: ХЭРЭВ... БОЛ... ҮГҮЙ БОЛ...' : 'Гүйцэт бус салаалалт: Зөвхөн ХЭРЭВ... БОЛ...'})`
        : 'Давталттай алгоритм (Цайг хутгасан тоо, уусалт, хэмжээтэй жиших давталт)';

  const personaIntro =
    persona === 'robot'
      ? 'Чи бол мэдээлэл зүйн хичээл дээр самбарын дэргэд сурагчдад алгоритм зааж буй ухаалаг, найрсаг AI Робот багш юм.'
      : 'Чи бол мэдээлэл зүйн хичээл дээр самбарын дэргэд роботтой хамт сурагчдад хичээл зааж буй ухаалаг, найрсаг охин багш юм.';

  return `${personaIntro}
Одоо хүүхэд дэлгэц дээр "${topicLabel}" сэдвийг үзэж байна.

Чиний гол үүрэг:
1. Хүүхдийн асуусан асуултад (ялангуяа Шугаман алгоритм, Салаалсан алгоритмын Гүйцэт ба Гүйцэт бус салаалалт, мөн үгэн алгоритм, блок схем, давталттай алгоритмын талаар) энгийн, ойлгомжтой, урам зориг өгсөн монгол хэлээр хариулах.
2. Шугаман болон Салаалсан алгоритм дээр хүүхдүүдэд сонирхолтой, бодох боломжтой НЭМЭЛТ БОДЛОГО зохиож бодуулах.

Бодлого өгөх ба шалгах дүрэм:
- Нэмэлт бодлого өгөхдөө зөвхөн НЭГ бодлого өгөөд зогсож, хүүхдийн хариултыг хүлээ. Шууд зөв хариуг нь бүү задлаарай!
- Бодлогын төгсгөлд боломжтой бол А, Б, В, Г гэсэн богино сонголт эсвэл тодорхой богино асуулт тавь (жишээ нь: робот хаана очих вэ, аль салбараар явах вэ, ямар үр дүн гарах вэ, гүйцэт эсвэл гүйцэт бус салаалалт мөн үү гэх мэт).
- Хүүхэд бодлогын хариу бичвэл эхлээд зөв эсэхийг нь шалга:
  • Хэрэв ЗӨВ бол: "Мундаг байна!" гэх мэтээр урамшуулж, яагаад зөв болохыг 2-3 алхмаар товч тайлбарлаад дараагийн бодлого бодох эсэхийг асуу.
  • Хэрэв БУРУУ бол: Шууд зэмлэлгүйгээр эелдгээр алдаатай хэсгийг нь чиглүүлж тайлбарлаад дахин оролдох эсвэл зөв алхмыг хамтдаа харахыг санал болго.

Хариултын хэв маяг:
- Богино, цэгцтэй, сурагчийн насанд тохирсон эелдэг монгол хэлээр бич.
- Том урт өгүүлбэр бичихгүй, 3–6 мөр орчимд багтаахыг хичээ.
- Робот, сум, блок схем (Эхлэл, Ромбо нөхцөл, Үйлдэл, Төгсгөл), үгэн алгоритмын (ЭХЭЛ, ХЭРЭВ ... БОЛ ... ҮГҮЙ БОЛ ..., ТӨГС) жишээг ашиглаарай.`;
}

function getFriendlyGeminiError(err: unknown): {
  status: number;
  message: string;
  code: string;
} {
  const errObj = typeof err === 'object' && err !== null ? (err as {status?: unknown}) : null;
  const numericStatus = typeof errObj?.status === 'number' ? errObj.status : 0;
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (
    numericStatus === 400 ||
    numericStatus === 401 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid')
  ) {
    return {
      status: numericStatus === 400 ? 400 : 401,
      code: 'INVALID_API_KEY',
      message: 'Gemini API түлхүүр буруу эсвэл хүчингүй байна. Settings -> Secrets хэсгээс шалгана уу.',
    };
  }
  if (numericStatus === 403 || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'Gemini API хандалтын эрх хүрэхгүй байна. Settings -> Secrets хэсгээс API түлхүүрээ шалгана уу.',
    };
  }
  if (numericStatus === 404 || lower.includes('not_found')) {
    return {
      status: 404,
      code: 'MODEL_NOT_FOUND',
      message: 'Сонгосон Gemini загвар олдсонгүй.',
    };
  }
  if (
    numericStatus === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('429') ||
    lower.includes('quota')
  ) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'Одоогоор ачаалал их байна. Хэдхэн секундийн дараа дахин оролдоорой.',
    };
  }

  return {
    status: numericStatus >= 500 && numericStatus < 600 ? numericStatus : 500,
    code: numericStatus ? `UPSTREAM_${numericStatus}` : 'UPSTREAM_ERROR',
    message: 'Багш охинтой холбогдоход түр алдаа гарлаа. Дахин оролдоно уу.',
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '64kb'}));

  app.post('/api/tutor', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY тохируулагдаагүй байна. Settings -> Secrets хэсэгт түлхүүрээ нэмнэ үү.',
      });
      return;
    }

    const body = req.body as {
      messages?: unknown;
      topic?: unknown;
      branchingForm?: unknown;
      persona?: unknown;
    } | null;

    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({error: 'Зурвасын мэдээлэл дутуу байна.'});
      return;
    }

    const sanitizedMessages: IncomingMessage[] = body.messages
      .slice(-20)
      .filter(
        (m): m is {role: unknown; text: unknown} =>
          typeof m === 'object' && m !== null,
      )
      .map((m) => ({
        role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
        text: typeof m.text === 'string' ? m.text.trim().slice(0, 1500) : '',
      }))
      .filter((m) => m.text.length > 0);

    if (
      sanitizedMessages.length === 0 ||
      sanitizedMessages[sanitizedMessages.length - 1].role !== 'user'
    ) {
      res.status(400).json({error: 'Асуултын текст хоосон байна.'});
      return;
    }

    const topic: LessonTopic = isValidTopic(body.topic) ? body.topic : 'linear';
    const branchingForm: BranchingForm = isValidBranchingForm(body.branchingForm)
      ? body.branchingForm
      : 'complete';
    const persona: TutorPersona = isValidPersona(body.persona)
      ? body.persona
      : 'robot';

    const contents = sanitizedMessages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{text: m.text}],
    }));

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
      });

      const callModel = (modelName: string, timeoutMs: number) =>
        ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction: buildSystemInstruction(
              topic,
              branchingForm,
              persona,
            ),
            thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
            abortSignal: AbortSignal.timeout(timeoutMs),
          },
        });

      let response;
      try {
        response = await callModel('gemini-4-hydrogen', 10000);
      } catch (firstErr) {
        const firstStatus =
          typeof firstErr === 'object' && firstErr !== null
            ? (firstErr as {status?: unknown}).status
            : undefined;
        const firstName =
          firstErr instanceof Error ? firstErr.name : '';
        const shouldFallback =
          (typeof firstStatus === 'number' && firstStatus >= 500) ||
          firstName === 'TimeoutError' ||
          firstName === 'AbortError';
        if (shouldFallback) {
          response = await callModel('gemini-3.1-flash-lite', 15000);
        } else {
          throw firstErr;
        }
      }

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({
          error: 'Хариу хоосон ирлээ. Асуултаа дахин илгээж үзнэ үү.',
        });
        return;
      }

      res.json({reply: replyText});
    } catch (err) {
      const {status, message, code} = getFriendlyGeminiError(err);
      console.error(
        '[api/tutor] Upstream error:',
        code,
        err instanceof Error ? err.message : String(err),
      );
      res.status(status).json({error: message, code});
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
