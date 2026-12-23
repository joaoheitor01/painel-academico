import { GraduationCap } from "lucide-react";
import { calcAbsence } from "../curriculumData";

// ─── HELPERS ──────────────────────────────────────────────────────────────────
export const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho",
  "Agosto","Setembro","Outubro","Novembro","Dezembro"];

// RF = reprovado por falta (danger). Usa a lógica intacta de calcAbsence.
// `meta` vem do horário sincronizado do aluno (ou do fallback estático).
export function absState(meta, faltas) {
  if (!meta) return null;
  return calcAbsence(meta, faltas);
}

// Header padrão das tabs: capelo violet + curso.
export function CourseHeader({ title, subtitle = "Engenharia de Computação · IFMT", icon: Icon = GraduationCap }) {
  return (
    <div className="bg-card px-4 pt-5 pb-3 border-b border-line">
      {title && <h1 className="text-[20px] font-bold text-brand leading-tight">{title}</h1>}
      <div className="flex items-center gap-2 mt-0.5">
        <div className="w-6 h-6 rounded-lg bg-brand/10 flex items-center justify-center shrink-0">
          <Icon size={14} className="text-brand" />
        </div>
        <span className="text-[13px] font-medium text-muted">{subtitle}</span>
      </div>
    </div>
  );
}

