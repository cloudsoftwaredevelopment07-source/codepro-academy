import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Document, Page, Text, View, Image, StyleSheet, renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";

const styles = StyleSheet.create({
  page: { padding: 36, fontSize: 12, fontFamily: "Times-Roman" },
  title: { fontSize: 22, marginBottom: 12 },
  block: { marginBottom: 8 },
  qr: { width: 96, height: 96, marginTop: 16 },
});

export async function renderCertificatePdf(input: {
  studentName: string;
  achievement: string;
  alignments: string[];
  verificationCode: string;
  verifyUrl: string;
}): Promise<Buffer> {
  const qrBuffer = await QRCode.toBuffer(input.verifyUrl, { type: "png", width: 192 });
  const qrPath = join(mkdtempSync(join(tmpdir(), "codepro-qr-")), "qr.png");
  writeFileSync(qrPath, qrBuffer);
  const document = (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>CodePro Academy</Text>
        <Text style={styles.block}>Certificado profesional por competencias</Text>
        <Text style={styles.block}>Estudiante: {input.studentName}</Text>
        <Text style={styles.block}>Competencia: {input.achievement}</Text>
        {input.alignments.map((item) => (
          <Text key={item} style={styles.block}>
            Alineación: {item}
          </Text>
        ))}
        <Text style={styles.block}>Código de verificación: {input.verificationCode}</Text>
        <Text style={styles.block}>
          Esta credencial acredita el cumplimiento de criterios publicados. No sustituye un título
          universitario ni una habilitación laboral regulada.
        </Text>
        <View>
          {/* El PDF no es HTML; alt no aplica al renderer. */}
          <Image src={qrPath} style={styles.qr} />
        </View>
      </Page>
    </Document>
  );

  return renderToBuffer(document);
}
