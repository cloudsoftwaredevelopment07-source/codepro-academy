import { handleSubmit } from "@/lib/grading/handle-submit";

export async function POST(request: Request) {
  return handleSubmit(request);
}
