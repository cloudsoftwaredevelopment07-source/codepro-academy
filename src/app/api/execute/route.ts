import { handleExecute } from "@/lib/execution/handle-execute";

export async function POST(request: Request) {
  return handleExecute(request);
}
