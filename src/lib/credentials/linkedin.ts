export function buildLinkedInAddCertificationUrl(params: {
  name: string;
  verificationCode: string;
  verifyUrl: string;
  issuedAtIso: string;
}): string {
  const date = new Date(params.issuedAtIso);
  const year = Number.isNaN(date.getTime()) ? new Date().getUTCFullYear() : date.getUTCFullYear();
  const month = Number.isNaN(date.getTime()) ? new Date().getUTCMonth() + 1 : date.getUTCMonth() + 1;

  const url = new URL("https://www.linkedin.com/profile/add");
  url.searchParams.set("startTask", "CERTIFICATION_NAME");
  url.searchParams.set("name", params.name);
  url.searchParams.set("organizationName", "CodePro Academy");
  url.searchParams.set("issueYear", String(year));
  url.searchParams.set("issueMonth", String(month));
  url.searchParams.set("certUrl", params.verifyUrl);
  url.searchParams.set("certId", params.verificationCode);
  return url.toString();
}
