import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Calendar } from "lucide-react";
import { format } from "date-fns";

interface NoteCardProps {
  id: string;
  title: string;
  course: string;
  content: string;
  createdAt: Date;
  linkedTaskId?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function NoteCard({
  id,
  title,
  course,
  content,
  createdAt,
  linkedTaskId,
  onEdit,
  onDelete,
}: NoteCardProps) {
  const truncatedContent = content.length > 150 ? content.substring(0, 150) + "..." : content;

  return (
    <Card className="hover-elevate" data-testid={`card-note-${id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <Badge variant="secondary">{course}</Badge>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={onEdit}
              data-testid={`button-edit-note-${id}`}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
              data-testid={`button-delete-note-${id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <h3 className="text-lg font-medium mb-2" data-testid={`text-note-title-${id}`}>
          {title}
        </h3>
        <p className="text-sm text-muted-foreground mb-3">{truncatedContent}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{format(createdAt, "MMM d, yyyy")}</span>
          </div>
          {linkedTaskId && (
            <Badge variant="outline" className="text-xs">
              Linked to task
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
