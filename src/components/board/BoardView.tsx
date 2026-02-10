import { useState } from "react";
import { DndContext, DragOverlay } from "@dnd-kit/core";
import { useBoard } from "../../hooks/useBoard";
import { useTaskDragAndDrop } from "../../hooks/useTaskDragAndDrop";
import { AppHeader } from "../layout/AppHeader";
import { DevModeBanner } from "../layout/DevModeBanner";
import { EmptyBoardState } from "./EmptyBoardState";
import { BoardSettings } from "./BoardSettings";
import { Column } from "../column/Column";
import { AddColumnButton } from "../column/AddColumnButton";
import { TaskDragOverlay } from "../task/TaskDragOverlay";
import { TaskDetailModal } from "../task/TaskDetailModal";

export function BoardView() {
  const [showSettings, setShowSettings] = useState(false);
  const { activeBoard, activeColumns } = useBoard();
  const {
    sensors,
    collisionDetection,
    activeTask,
    onDragStart,
    onDragOver,
    onDragEnd,
  } = useTaskDragAndDrop();

  if (!activeBoard) {
    return (
      <>
        <DevModeBanner />
        <AppHeader />
        <EmptyBoardState />
      </>
    );
  }

  return (
    <>
      <DevModeBanner />
      <AppHeader onOpenSettings={() => setShowSettings(true)} />

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        <div className="flex flex-1 gap-4 overflow-x-auto p-4">
          {activeColumns.map((col) => (
            <Column key={col.id} column={col} />
          ))}
          <AddColumnButton boardId={activeBoard.id} />
        </div>

        <DragOverlay>
          {activeTask ? <TaskDragOverlay task={activeTask} /> : null}
        </DragOverlay>
      </DndContext>

      {showSettings && (
        <BoardSettings onClose={() => setShowSettings(false)} />
      )}

      <TaskDetailModal />
    </>
  );
}
