import { z } from "zod";
import { languageSchema } from "@/content/schemas";
import {
  STUDIO_MAX_FILES,
  STUDIO_MAX_TOTAL_BYTES,
  sanitizeStudioPath,
  validateMultiFilePayload,
} from "@/lib/studio/paths";

export const singleFileExecuteSchema = z.object({
  language: languageSchema,
  code: z.string().min(1, "El código no puede estar vacío.").max(25_000),
  stdin: z.string().max(4_000).optional(),
});

const studioExecutionFileSchema = z.object({
  path: z.string().min(1, "La ruta del archivo es obligatoria."),
  content: z.string().max(STUDIO_MAX_TOTAL_BYTES),
});

export const multiFileExecuteSchema = z
  .object({
    language: languageSchema,
    files: z
      .array(studioExecutionFileSchema)
      .min(1, "Debes enviar al menos un archivo.")
      .max(STUDIO_MAX_FILES, `Máximo ${STUDIO_MAX_FILES} archivos por ejecución.`),
    entryFile: z.string().min(1, "Debes indicar el archivo principal (entryFile)."),
    stdin: z.string().max(4_000).optional(),
  })
  .superRefine((data, ctx) => {
    const payloadCheck = validateMultiFilePayload(data.files);
    if (!payloadCheck.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["files"],
        message: payloadCheck.error ?? "Proyecto multi-archivo inválido.",
      });
      return;
    }

    const entryCheck = sanitizeStudioPath(data.entryFile);
    if (!entryCheck.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["entryFile"],
        message: entryCheck.error ?? "Ruta de archivo principal inválida.",
      });
      return;
    }

    const entryExists = data.files.some(
      (f) => sanitizeStudioPath(f.path).normalized === entryCheck.normalized,
    );
    if (!entryExists) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["entryFile"],
        message: `El archivo principal "${entryCheck.normalized}" no existe en la lista de archivos.`,
      });
    }
  });

/**
 * Esquema retrocompatible de `POST /api/execute`:
 * acepta el contrato clásico de un solo archivo (`{ language, code, stdin }`)
 * o el contrato multi-archivo de CodePro Studio (`{ language, files, entryFile, stdin }`).
 */
export const executeBodySchema = z.union([multiFileExecuteSchema, singleFileExecuteSchema]);

export type ExecuteBodyInput = z.infer<typeof executeBodySchema>;
