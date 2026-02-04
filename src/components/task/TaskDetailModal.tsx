import { useState } from "react";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { useBoardStore } from "../../stores/boardStore";
import { useUIStore } from "../../stores/uiStore";
import { generateId } from "../../utils/id";
import { Modal } from "../ui/Modal";
import { Badge } from "../ui/Badge";
import { DatePicker } from "../ui/DatePicker";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Button } from "../ui/Button";
import { LABEL_COLORS } from "../../constants/colors";
import type { Label } from "../../types";

export function TaskDetailModal() {
  const taskDetailId = useUIStore((s) => s.taskDetailId);
  const closeTaskDetail = useUIStore((s) => s.closeTaskDetail);
  const task = useBoardStore((s) =>
    taskDetailId ? s.tasks[taskDetailId] : null
  );
  const updateTask = useBoardStore((s) => s.updateTask);
  const deleteTask = useBoardStore((s) => s.deleteTask);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [newLabelName, setNewLabelName] = useState("");
  const [selectedColor, setSelectedColor] = useState<string>(LABEL_COLORS[5].value);

  if (!task) return null;

  const handleTitleChange = (title: string) => {
    if (title.trim()) {
      updateTask(task.id, { title: title.trim() });
    }
  };

  const handleDescriptionChange = (description: string) => {
    updateTask(task.id, { description });
  };

  const handleDueDateChange = (dueDate: string | null) => {
    updateTask(task.id, { dueDate });
  };

  const handleAddLabel = () => {
    if (!newLabelName.trim()) return;
    const label: Label = {
      id: generateId(),
      name: newLabelName.trim(),
      color: selectedColor,
    };
    updateTask(task.id, { labels: [...task.labels, label] });
    setNewLabelName("");
  };

  const handleRemoveLabel = (labelId: string) => {
    updateTask(task.id, {
      labels: task.labels.filter((l) => l.id !== labelId),
    });
  };

  const handleDelete = () => {
    const taskTitle = task.title;
    deleteTask(task.id);
    closeTaskDetail();
    toast.success(`Task "${taskTitle}" deleted`);
  };

  return (
    <>
      <Modal open={!!taskDetailId} onClose={closeTaskDetail}>
        <div className="space-y-5">
          {/* Title */}
          <input
            type="text"
            defaultValue={task.title}
            onBlur={(e) => handleTitleChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                (e.target as HTMLInputElement).blur();
              }
            }}
            className="w-full border-0 bg-transparent text-lg font-semibold text-gray-900 outline-none focus:ring-0 placeholder:text-gray-400 dark:text-white dark:placeholder:text-gray-500"
            placeholder="Task title"
          />

          {/* Description */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
              Description
            </label>
            <textarea
              defaultValue={task.description}
              onBlur={(e) => handleDescriptionChange(e.target.value)}
              rows={3}
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-500"
              placeholder="Add a description..."
            />
          </div>

          {/* Due Date */}
          <DatePicker
            label="Due date"
            value={task.dueDate}
            onChange={handleDueDateChange}
          />

          {/* Labels */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
              Labels
            </label>
            {task.labels.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {task.labels.map((label) => (
                  <Badge
                    key={label.id}
                    label={label.name}
                    color={label.color}
                    onRemove={() => handleRemoveLabel(label.id)}
                  />
                ))}
              </div>
            )}
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <input
                  type="text"
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddLabel();
                  }}
                  placeholder="Label name"
                  className="block w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm shadow-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-500"
                />
              </div>
              <div className="flex gap-1">
                {LABEL_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setSelectedColor(c.value)}
                    className="h-6 w-6 rounded-full border-2 transition-transform hover:scale-110"
                    style={{
                      backgroundColor: c.value,
                      borderColor:
                        selectedColor === c.value ? "#9ca3af" : "transparent",
                    }}
                    title={c.name}
                  />
                ))}
              </div>
              <Button size="sm" onClick={handleAddLabel} disabled={!newLabelName.trim()}>
                Add
              </Button>
            </div>
          </div>

          {/* Delete */}
          <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
            <Button
              variant="ghost"
              size="sm"
              className="!text-red-600 hover:!bg-red-50"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 size={16} className="mr-1.5" />
              Delete task
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete task"
        message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
      />
    </>
  );
}
