import { ApiException, ErrorCode } from "@/types/api";

const messages: Record<ErrorCode, string> = {
  [ErrorCode.USER_NOT_FOUND]:
    "Não encontramos uma conta com esse e-mail. Confira o e-mail ou crie uma conta.",
  [ErrorCode.USER_ALREADY_EXISTS]:
    "Este e-mail ou telefone já está cadastrado. Use outros dados ou entre na sua conta.",
  [ErrorCode.INVALID_CREDENTIALS]:
    "E-mail ou senha incorretos. Confira os dados e tente novamente.",
  [ErrorCode.INTERNAL_SERVER_ERROR]:
    "Não foi possível concluir a solicitação por um erro no servidor. Tente novamente em instantes.",
  [ErrorCode.INVALID_DATA]:
    "Alguns dados são inválidos. Confira os campos preenchidos e tente novamente.",
  [ErrorCode.PASSWORD_RESET_TOKEN_EXPIRED]:
    "O link de recuperação de senha expirou. Solicite um novo link.",
  [ErrorCode.UNAUTHORIZED]:
    "Sua sessão expirou ou você não está conectado. Entre novamente para continuar.",
  [ErrorCode.FORBIDDEN]: "Você não tem permissão para realizar esta ação.",
  [ErrorCode.NOT_FOUND]:
    "O registro solicitado não foi encontrado. Atualize a página e tente novamente.",
  [ErrorCode.CONFLICT]:
    "Não foi possível salvar porque os dados já existem ou foram alterados. Confira os dados e tente novamente.",
  [ErrorCode.TOO_MANY_REQUESTS]:
    "Muitas tentativas em pouco tempo. Aguarde um momento antes de tentar novamente.",
  [ErrorCode.SERVICE_UNAVAILABLE]:
    "O serviço está temporariamente indisponível. Tente novamente em instantes.",
  [ErrorCode.REQUEST_TIMEOUT]:
    "A solicitação demorou mais que o esperado. Tente novamente.",
  [ErrorCode.NETWORK_ERROR]:
    "Não foi possível conectar ao servidor. Confira sua conexão e tente novamente.",
  [ErrorCode.INVALID_RESPONSE]:
    "O servidor retornou uma resposta inválida. Tente novamente em instantes.",
  [ErrorCode.UNKNOWN_ERROR]:
    "Não foi possível concluir a solicitação. Tente novamente.",
  [ErrorCode.AUTH_TOKEN_INVALID]:
    "O acesso à sua conta não é mais válido. Entre novamente para continuar.",
  [ErrorCode.AUTH_TOKEN_EXPIRED]:
    "Sua sessão expirou. Entre novamente para continuar.",
  [ErrorCode.DISCIPLINE_NOT_FOUND]:
    "A disciplina não foi encontrada. Ela pode ter sido removida. Atualize a página e tente novamente.",
  [ErrorCode.EVALUATION_NOT_FOUND]:
    "A avaliação não foi encontrada. Ela pode ter sido removida. Atualize a página e tente novamente.",
  [ErrorCode.TASK_NOT_FOUND]:
    "A tarefa não foi encontrada. Ela pode ter sido removida. Atualize a página e tente novamente.",
  [ErrorCode.MATERIAL_NOT_FOUND]:
    "O material não foi encontrado. Ele pode ter sido removido. Atualize a página e tente novamente.",
  [ErrorCode.SCHEDULE_NOT_FOUND]:
    "O horário não foi encontrado. Ele pode ter sido removido. Atualize a página e tente novamente.",
  [ErrorCode.INBOX_ITEM_NOT_FOUND]:
    "O item da caixa de entrada não foi encontrado. Atualize a página e tente novamente.",
  [ErrorCode.NOTIFICATION_NOT_FOUND]:
    "A notificação não foi encontrada. Atualize a página e tente novamente.",
  [ErrorCode.SEMESTER_NOT_FOUND]:
    "O semestre não foi encontrado. Ele pode ter sido removido. Atualize a página e tente novamente.",
  [ErrorCode.ROUTE_NOT_FOUND]:
    "O endereço solicitado não está disponível. Atualize a página e tente novamente.",
  [ErrorCode.DUPLICATE_RECORD]:
    "Já existe um registro com esses dados. Confira os dados antes de salvar novamente.",
  [ErrorCode.RELATED_RECORD_NOT_FOUND]:
    "Um dos registros vinculados não existe ou impede esta operação. Confira o usuário e a disciplina selecionados.",
  [ErrorCode.INVALID_JSON]:
    "Não foi possível enviar os dados no formato esperado. Atualize a página e tente novamente.",
  [ErrorCode.PLAN_LIMIT_REACHED]:
    "Você atingiu um limite do seu plano. Faça upgrade para continuar.",
  [ErrorCode.PAYLOAD_TOO_LARGE]:
    "Os dados enviados ultrapassam o limite permitido. Reduza o tamanho e tente novamente.",
};

const fieldLabels: Record<string, string> = {
  name: "Nome",
  email: "E-mail",
  password: "Senha",
  phone: "Telefone",
  course: "Curso",
  institution: "Instituição",
  title: "Título",
  content: "Conteúdo",
  date: "Data",
  dueDate: "Prazo",
  score: "Nota",
  weight: "Peso",
  url: "Link",
  fileUrl: "Link do arquivo",
  fileSizeMb: "Tamanho do arquivo",
  type: "Tipo",
  userId: "Usuário",
  disciplineId: "Disciplina",
  id: "Identificador",
  workloadHours: "Carga horária",
  absences: "Faltas",
  gradingSystem: "Sistema de notas",
  professor: "Professor",
  classroom: "Sala",
  dayOfWeek: "Dia da semana",
  startTime: "Horário de início",
  endTime: "Horário de término",
  priority: "Prioridade",
  status: "Status",
  message: "Mensagem",
  passingScore: "Média para aprovação",
  maxAbsencePct: "Limite de faltas",
};

function validationSummary(errors: unknown): string {
  if (!Array.isArray(errors)) return "";
  return errors
    .slice(0, 3)
    .flatMap((error: unknown) => {
      if (
        !error ||
        typeof error !== "object" ||
        !("field" in error) ||
        !("message" in error)
      )
        return [];
      if (typeof error.field !== "string" || typeof error.message !== "string")
        return [];
      const label = Object.hasOwn(fieldLabels, error.field)
        ? fieldLabels[error.field]
        : "Campo";
      return [`${label}: ${error.message.slice(0, 200)}`];
    })
    .join(" ");
}

function codeFromStatus(status: number): ErrorCode {
  switch (status) {
    case 400:
    case 422:
      return ErrorCode.INVALID_DATA;
    case 401:
      return ErrorCode.UNAUTHORIZED;
    case 403:
      return ErrorCode.FORBIDDEN;
    case 404:
      return ErrorCode.NOT_FOUND;
    case 408:
    case 504:
      return ErrorCode.REQUEST_TIMEOUT;
    case 409:
      return ErrorCode.CONFLICT;
    case 429:
      return ErrorCode.TOO_MANY_REQUESTS;
    case 502:
    case 503:
      return ErrorCode.SERVICE_UNAVAILABLE;
    default:
      return status >= 500
        ? ErrorCode.INTERNAL_SERVER_ERROR
        : ErrorCode.UNKNOWN_ERROR;
  }
}

export function createApiException(
  status: number,
  body: unknown,
  { skipAuth = false }: { skipAuth?: boolean } = {},
): ApiException {
  const payload =
    body !== null && typeof body === "object"
      ? (body as Record<string, unknown>)
      : {};
  const serverCode =
    typeof payload.errorCode === "string" ? payload.errorCode : undefined;
  let displayCode = codeFromStatus(status);

  if (serverCode && Object.hasOwn(messages, serverCode)) {
    displayCode = serverCode as ErrorCode;
  }
  if (status === 404 && serverCode === ErrorCode.INVALID_DATA) {
    displayCode = ErrorCode.NOT_FOUND;
  }
  if (status === 401 && skipAuth) {
    displayCode = ErrorCode.INVALID_CREDENTIALS;
  }

  const details =
    displayCode === ErrorCode.INVALID_DATA
      ? validationSummary(payload.errors)
      : "";
  // O limite do plano muda com o plano: a frase certa (qual limite, quanto) só a API sabe.
  const planLimit =
    displayCode === ErrorCode.PLAN_LIMIT_REACHED && typeof payload.message === "string" ? payload.message : "";
  // Limite mensal (429) e serviço fora (503) trazem a frase certa da API (data de renovação, o que fazer).
  const specific =
    (status === 429 || status === 503) && serverCode && Object.hasOwn(messages, serverCode) && typeof payload.message === "string" ? payload.message : "";
  return new ApiException(
    planLimit || specific || (details ? `${messages[displayCode]} ${details}` : messages[displayCode]),
    status,
    serverCode ?? displayCode,
    payload.errors,
  );
}

export function createClientException(
  code: ErrorCode.NETWORK_ERROR | ErrorCode.INVALID_RESPONSE,
  status = 0,
): ApiException {
  return new ApiException(messages[code], status, code);
}

// O upgrade acontece em Configurações > Plano e cobrança (comparação dos planos e botão do checkout).
export const UPGRADE_HREF = "/dashboard/configuracoes?secao=plano";

/** Para espalhar em `toast.add`: erro de limite do plano ganha o botão "Fazer upgrade". */
export function upgradeAction(error: unknown) {
  if (!(error instanceof ApiException) || error.errorCode !== ErrorCode.PLAN_LIMIT_REACHED) return {};
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- o toast vive fora do React, sem acesso ao router.
  return { actionProps: { children: "Fazer upgrade", onClick: () => window.location.assign(UPGRADE_HREF) } };
}
