import { useState } from 'react';
import type { StudentProfile } from '../../core/types';
import ConfirmDialog from '../common/ConfirmDialog';

interface Props {
  profile: StudentProfile | null;
  onContinue: () => void;
  onNewStudent: () => void;
  onTeacher: () => void;
}

export default function TitleScreen({ profile, onContinue, onNewStudent, onTeacher }: Props) {
  const [confirmNew, setConfirmNew] = useState(false);

  return (
    <main className="title-screen">
      <div>
        <h1 className="title-logo">
          NEXT <span>CAMPUS</span>
        </h1>
        <p className="title-sub">넥스트 캠퍼스 · AI·코딩·디지털 창작 캠퍼스</p>
      </div>

      <div className="title-actions">
        {profile ? (
          <>
            <button className="btn btn-primary btn-lg" onClick={onContinue} autoFocus>
              이어서 하기 · {profile.nickname}
            </button>
            <button className="btn btn-ghost" onClick={() => setConfirmNew(true)}>
              처음부터 새로 시작하기
            </button>
          </>
        ) : (
          <button className="btn btn-primary btn-lg" onClick={onNewStudent} autoFocus>
            학생으로 시작하기
          </button>
        )}
        <button className="btn btn-ghost" onClick={onTeacher}>
          선생님 메뉴
        </button>
      </div>

      <p className="title-footer">v0.1 프로토타입 · 기록은 이 기기의 브라우저에만 저장돼요</p>

      {confirmNew && (
        <ConfirmDialog
          title="처음부터 새로 시작할까요?"
          message={`지금 이 기기에 저장된 '${profile?.nickname}'의 기록(레벨, 코인, 위치)이 모두 지워지고 되돌릴 수 없어요.`}
          confirmLabel="지우고 새로 시작"
          danger
          onCancel={() => setConfirmNew(false)}
          onConfirm={() => {
            setConfirmNew(false);
            onNewStudent();
          }}
        />
      )}
    </main>
  );
}
