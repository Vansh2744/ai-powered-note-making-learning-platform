import { ArrowRight, Sparkles, Upload, Youtube } from "lucide-react";
import { Link } from "react-router-dom";

function NoteType({ id }: { id: string }) {
  const quickActions = [
    {
      path: "/create/topic",
      label: "Create from Topic",
      description: "Generate AI notes from any topic",
      icon: Sparkles,
      gradient: "bg-cyan-500",
    },
    {
      path: "/create/pdf",
      label: "Upload PDF",
      description: "Generate notes from PDF",
      icon: Upload,
      gradient: "bg-purple-500",
    },
    {
      path: "/create/youtube",
      label: "YouTube Notes",
      description: "Generate notes from videos",
      icon: Youtube,
      gradient: "bg-red-500",
    },
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {quickActions.map((action) => (
        <Link
          key={action.path}
          to={`${action.path}/${id}`}
          className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-glow"
        >
          <div
            className={`absolute top-0 right-0 h-24 w-24 ${action.gradient} opacity-10 blur-2xl transition-opacity group-hover:opacity-20`}
          />
          <div
            className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${action.gradient} shadow-lg mb-4`}
          >
            <action.icon className="h-6 w-6" />
          </div>
          <h3 className="font-semibold text-lg mb-1">{action.label}</h3>
          <p className="text-sm text-muted-foreground">{action.description}</p>
          <ArrowRight className="absolute bottom-6 right-6 h-5 w-5 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 group-hover:translate-x-1" />
        </Link>
      ))}
    </div>
  );
}

export default NoteType;
