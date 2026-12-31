export function buildLinkedInAddUrl(input: {
  name: string;
  issueYear: number;
  issueMonth: number;
  certId: string;
  certUrl: string;
}): string {
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: input.name,
    organizationName: "CodePro Academy",
    issueYear: String(input.issueYear),
    issueMonth: String(input.issueMonth),
    certId: input.certId,
    certUrl: input.certUrl,
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}
