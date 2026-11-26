export interface ClassroomCourse {
  id: string;
  name: string;
  section?: string;
  courseState?: string;
  ownerId?: string;
}

export interface ClassroomCourseWork {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  maxPoints?: number;
  state?: string;
}

export interface ClassroomStudent {
  courseId: string;
  userId: string;
  profile?: {
    id?: string;
    name?: {
      fullName?: string;
    };
    emailAddress?: string;
  };
}

export interface ClassroomSubmission {
  id: string;
  courseId: string;
  courseWorkId: string;
  userId: string;
  state?: string;
  assignedGrade?: number;
  draftGrade?: number;
}

const CLASSROOM_API = 'https://classroom.googleapis.com/v1';

async function classroomFetch<T>(
  path: string,
  accessToken: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(`${CLASSROOM_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({})) as {
      error?: {message?: string; status?: string};
    };
    const msg =
      errBody?.error?.message || `Google Classroom алдаа (${res.status})`;
    throw new Error(msg);
  }

  return (await res.json()) as T;
}

export async function listCourses(
  accessToken: string,
): Promise<ClassroomCourse[]> {
  const data = await classroomFetch<{courses?: ClassroomCourse[]}>(
    '/courses?courseStates=ACTIVE&pageSize=30',
    accessToken,
  );
  return data.courses ?? [];
}

export async function listCourseWork(
  accessToken: string,
  courseId: string,
): Promise<ClassroomCourseWork[]> {
  const data = await classroomFetch<{courseWork?: ClassroomCourseWork[]}>(
    `/courses/${encodeURIComponent(courseId)}/courseWork?pageSize=20`,
    accessToken,
  );
  return data.courseWork ?? [];
}

export async function createAlgorithmCourseWork(
  accessToken: string,
  courseId: string,
  title: string,
  description: string,
  maxPoints = 100,
): Promise<ClassroomCourseWork> {
  return classroomFetch<ClassroomCourseWork>(
    `/courses/${encodeURIComponent(courseId)}/courseWork`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        title,
        description,
        workType: 'ASSIGNMENT',
        state: 'PUBLISHED',
        maxPoints,
      }),
    },
  );
}

export async function listCourseStudents(
  accessToken: string,
  courseId: string,
): Promise<ClassroomStudent[]> {
  const data = await classroomFetch<{students?: ClassroomStudent[]}>(
    `/courses/${encodeURIComponent(courseId)}/students?pageSize=50`,
    accessToken,
  );
  return data.students ?? [];
}

export async function listStudentSubmissions(
  accessToken: string,
  courseId: string,
  courseWorkId: string,
  onlyMine = false,
): Promise<ClassroomSubmission[]> {
  const userFilter = onlyMine ? '&userId=me' : '';
  const data = await classroomFetch<{
    studentSubmissions?: ClassroomSubmission[];
  }>(
    `/courses/${encodeURIComponent(courseId)}/courseWork/${encodeURIComponent(courseWorkId)}/studentSubmissions?pageSize=50${userFilter}`,
    accessToken,
  );
  return data.studentSubmissions ?? [];
}

export async function turnInSubmission(
  accessToken: string,
  courseId: string,
  courseWorkId: string,
  submissionId: string,
): Promise<void> {
  await classroomFetch<Record<string, never>>(
    `/courses/${encodeURIComponent(courseId)}/courseWork/${encodeURIComponent(courseWorkId)}/studentSubmissions/${encodeURIComponent(submissionId)}:turnIn`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({}),
    },
  );
}

export async function updateSubmissionGrade(
  accessToken: string,
  courseId: string,
  courseWorkId: string,
  submissionId: string,
  grade: number,
): Promise<ClassroomSubmission> {
  return classroomFetch<ClassroomSubmission>(
    `/courses/${encodeURIComponent(courseId)}/courseWork/${encodeURIComponent(courseWorkId)}/studentSubmissions/${encodeURIComponent(submissionId)}?updateMask=draftGrade,assignedGrade`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({
        draftGrade: grade,
        assignedGrade: grade,
      }),
    },
  );
}

export async function postCourseAnnouncement(
  accessToken: string,
  courseId: string,
  text: string,
): Promise<void> {
  await classroomFetch<Record<string, unknown>>(
    `/courses/${encodeURIComponent(courseId)}/announcements`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        text,
        state: 'PUBLISHED',
      }),
    },
  );
}
