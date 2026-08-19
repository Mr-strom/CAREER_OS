import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { normalizeResumeExportInput } from "@shared/resumeContent";

export type ResumeContent = {
  title?: string;
  professionalSummary?: string;
  skills?: string[];
  projects?: { name: string; bullets: string[] }[];
  achievements?: { title: string; bullets: string[] }[];
};

const styles = StyleSheet.create({
  page: { paddingTop: 42, paddingBottom: 40, paddingHorizontal: 44, fontFamily: "Helvetica", fontSize: 9.5, color: "#172033", lineHeight: 1.45 },
  header: { borderBottomWidth: 1.5, borderBottomColor: "#24334d", paddingBottom: 12, marginBottom: 16 },
  name: { fontSize: 22, fontFamily: "Helvetica-Bold", letterSpacing: 0.4, color: "#13233d" },
  headline: { marginTop: 4, color: "#57657b", fontSize: 10 },
  contact: { marginTop: 6, color: "#57657b", fontSize: 8.5 },
  section: { marginTop: 12 },
  sectionTitle: { color: "#5a6d92", fontSize: 8.5, fontFamily: "Helvetica-Bold", letterSpacing: 1.25, textTransform: "uppercase", marginBottom: 5 },
  body: { color: "#2c3850" },
  skills: { color: "#2c3850" },
  entry: { marginBottom: 8 },
  entryTitle: { fontFamily: "Helvetica-Bold", color: "#172033" },
  bullet: { marginLeft: 8, marginTop: 2, color: "#37455c" },
});

export function ResumePdfDocument({ profile, content }: { profile: any; content: ResumeContent }) {
  const safeContent = normalizeResumeExportInput(content, profile);
  const contact = [profile?.email, profile?.phone, profile?.location, profile?.githubUrl].filter(Boolean).join("  •  ");
  return (
    <Document title={`${profile?.fullName || "CareerOS"} Resume`} author={profile?.fullName || "CareerOS"}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{profile?.fullName || "Your Name"}</Text>
          <Text style={styles.headline}>{profile?.headline || safeContent.title || "Career candidate"}</Text>
          <Text style={styles.contact}>{contact}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <Text style={styles.body}>{safeContent.professionalSummary || "Add your profile and generate a tailored summary."}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills</Text>
          <Text style={styles.skills}>{safeContent.skills.join("  •  ")}</Text>
        </View>
        {safeContent.projects.length > 0 && <View style={styles.section}>
          <Text style={styles.sectionTitle}>Selected Projects</Text>
          {safeContent.projects.map((item: any, index: number) => <View style={styles.entry} key={`${item.name}-${index}`}>
            <Text style={styles.entryTitle}>{item.name || item.title || "Project"}</Text>
            {(item.bullets || [item.description]).filter(Boolean).map((bullet: string, bulletIndex: number) => <Text key={bulletIndex} style={styles.bullet}>• {bullet}</Text>)}
          </View>)}
        </View>}
        {safeContent.achievements.length > 0 && <View style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          {safeContent.achievements.map((item, index) => <View style={styles.entry} key={`${item.title}-${index}`}>
            <Text style={styles.entryTitle}>{item.title}</Text>
            {(item.bullets || []).map((bullet, bulletIndex) => <Text key={bulletIndex} style={styles.bullet}>• {bullet}</Text>)}
          </View>)}
        </View>}
      </Page>
    </Document>
  );
}
