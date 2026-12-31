import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
  renderToBuffer,
} from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { BadgeTemplate } from "@/lib/credentials/catalog";

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#09090B",
    color: "#F4F4F5",
    padding: 36,
    fontFamily: "Helvetica",
  },
  frame: {
    flex: 1,
    border: "2px solid #3B82F6",
    borderRadius: 12,
    padding: 28,
    backgroundColor: "#0F1117",
    justifyContent: "space-between",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #27272A",
    paddingBottom: 14,
  },
  brand: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#60A5FA",
  },
  tag: {
    fontSize: 9,
    color: "#10B981",
    textTransform: "uppercase",
    letterSpacing: 1.4,
  },
  body: {
    marginTop: 22,
    marginBottom: 18,
  },
  kicker: {
    fontSize: 10,
    color: "#A1A1AA",
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  recipient: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  title: {
    marginTop: 14,
    fontSize: 18,
    fontWeight: "bold",
    color: "#93C5FD",
  },
  desc: {
    marginTop: 8,
    fontSize: 11,
    color: "#D4D4D8",
    lineHeight: 1.5,
  },
  alignBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#161922",
    border: "1px solid #27272A",
  },
  alignTitle: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#10B981",
    marginBottom: 5,
    textTransform: "uppercase",
  },
  alignItem: {
    fontSize: 9,
    color: "#E4E4E7",
    marginBottom: 3,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    borderTop: "1px solid #27272A",
    paddingTop: 14,
  },
  metaCol: {
    maxWidth: "70%",
  },
  metaText: {
    fontSize: 9,
    color: "#A1A1AA",
    marginBottom: 3,
  },
  qrBox: {
    alignItems: "center",
  },
  qrImg: {
    width: 82,
    height: 82,
    backgroundColor: "#FFFFFF",
    padding: 4,
    borderRadius: 6,
  },
  qrCaption: {
    marginTop: 4,
    fontSize: 7,
    color: "#A1A1AA",
  },
});

export interface PdfCertificateInput {
  recipientName: string;
  template: BadgeTemplate;
  verificationCode: string;
  verifyUrl: string;
  issuedAtIso: string;
  issuerDid: string;
}

export async function renderCertificatePdfBuffer(
  input: PdfCertificateInput,
): Promise<Buffer> {
  const qrDataUrl = await QRCode.toDataURL(input.verifyUrl, {
    width: 220,
    margin: 1,
    color: { dark: "#09090B", light: "#FFFFFF" },
  });

  const issuedDate = input.issuedAtIso.slice(0, 10);

  const doc = (
    <Document
      title={`${input.template.name} — ${input.recipientName}`}
      author="CodePro Academy"
      subject="Certificado Open Badges 3.0 Verificable"
    >
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.frame}>
          <View style={styles.headerRow}>
            <Text style={styles.brand}>CodePro Academy</Text>
            <Text style={styles.tag}>Open Badges 3.0 · W3C VC 2.0 · Ed25519</Text>
          </View>

          <View style={styles.body}>
            <Text style={styles.kicker}>Certificado verificable otorgado a</Text>
            <Text style={styles.recipient}>{input.recipientName}</Text>
            <Text style={styles.title}>{input.template.name}</Text>
            <Text style={styles.desc}>{input.template.description}</Text>

            <View style={styles.alignBox}>
              <Text style={styles.alignTitle}>Alineación de competencias internacionales</Text>
              {input.template.alignments.map((al) => (
                <Text key={al.targetCode} style={styles.alignItem}>
                  • {al.targetFramework} [{al.targetCode}]: {al.targetName}
                </Text>
              ))}
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.metaCol}>
              <Text style={styles.metaText}>Código de verificación: {input.verificationCode}</Text>
              <Text style={styles.metaText}>Fecha de emisión: {issuedDate}</Text>
              <Text style={styles.metaText}>Emisor DID: {input.issuerDid}</Text>
              <Text style={styles.metaText}>Verificar en línea: {input.verifyUrl}</Text>
            </View>

            <View style={styles.qrBox}>
              <Image src={qrDataUrl} style={styles.qrImg} />
              <Text style={styles.qrCaption}>Escanea para verificar</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );

  return renderToBuffer(doc);
}
