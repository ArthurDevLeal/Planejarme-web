import * as v from "valibot";
import { apiClient, type ApiClientOptions } from "@/api/client";
import { createApiException, createClientException } from "@/lib/api-errors";
import { ErrorCode } from "@/types/api";

function inputIssueMessage(issue: v.BaseIssue<unknown>): string {
  const requirement = "requirement" in issue ? issue.requirement : undefined;
  switch (issue.type) {
    case "min_length":
      return `Use pelo menos ${requirement} caracteres.`;
    case "max_length":
      return `Use no máximo ${requirement} caracteres.`;
    case "min_value":
      return `Informe um valor maior ou igual a ${requirement}.`;
    case "max_value":
      return `Informe um valor menor ou igual a ${requirement}.`;
    case "email":
      return "Informe um e-mail válido.";
    case "url":
      return "Informe um link válido.";
    case "integer":
      return "Informe um número inteiro.";
    case "finite":
      return "Informe um número finito.";
    case "non_empty":
      return "Preencha este campo.";
    case "check":
      return issue.message;
    default:
      return "Valor inválido. Confira o preenchimento deste campo.";
  }
}

export function parseInput<S extends v.GenericSchema>(
  schema: S,
  input: v.InferInput<S>,
): v.InferOutput<S> {
  const result = v.safeParse(schema, input);
  if (!result.success) {
    throw createApiException(400, {
      errorCode: ErrorCode.INVALID_DATA,
      errors: result.issues.map((issue) => ({
        field: issue.path?.map((entry) => String(entry.key)).join(".") ?? "",
        code: issue.type,
        message: inputIssueMessage(issue),
      })),
    });
  }
  return result.output;
}

export async function request<S extends v.GenericSchema>(
  path: string,
  schema: S,
  options: ApiClientOptions = {},
): Promise<v.InferOutput<S>> {
  const value = await apiClient<unknown>(path, options);
  const result = v.safeParse(schema, value);
  if (!result.success) throw createClientException(ErrorCode.INVALID_RESPONSE);
  return result.output;
}
