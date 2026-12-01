import { Button, Modal } from "antd";
import { SettingsForm } from "@/features/settings/components/SettingsForm";

interface GameMenuModalProps {
  open: boolean;
  onClose: () => void;
  onHome: () => void;
}

/** 대국 중 메뉴 (보기 설정 · 홈으로) */
export function GameMenuModal({ open, onClose, onHome }: GameMenuModalProps) {
  return (
    <Modal open={open} onCancel={onClose} footer={null} centered width={360} title="메뉴">
      <SettingsForm />
      <Button size="large" block style={{ marginTop: 12 }} onClick={onHome}>
        홈으로 (대국은 저장돼요)
      </Button>
    </Modal>
  );
}
