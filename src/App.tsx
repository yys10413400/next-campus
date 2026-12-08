import { useState } from 'react';
import { loadProfile, resetAllLocalData } from './core/profile';
import type { StudentProfile } from './core/types';
import CampusScreen from './ui/screens/CampusScreen';
import StudentSetupScreen from './ui/screens/StudentSetupScreen';
import TeacherScreen from './ui/screens/TeacherScreen';
import TitleScreen from './ui/screens/TitleScreen';

/**
 * 화면 흐름: 타이틀 → (학생) 설정 → 캠퍼스  /  타이틀 → (선생님) 선생님 메뉴
 * 학생용과 선생님용 화면은 서로의 컴포넌트를 가져다 쓰지 않는다.
 */
type Screen = 'title' | 'setup' | 'campus' | 'teacher';

export default function App() {
  const [profile, setProfile] = useState<StudentProfile | null>(() => loadProfile());
  const [screen, setScreen] = useState<Screen>('title');

  const handleReset = () => {
    resetAllLocalData();
    setProfile(null);
    setScreen('title');
  };

  // 프로필 없이 캠퍼스로 갈 수 없다 (데이터 초기화 직후 등)
  const current: Screen = screen === 'campus' && !profile ? 'setup' : screen;

  switch (current) {
    case 'title':
      return (
        <TitleScreen
          profile={profile}
          onContinue={() => setScreen('campus')}
          onNewStudent={() => {
            if (profile) handleReset();
            setScreen('setup');
          }}
          onTeacher={() => setScreen('teacher')}
        />
      );
    case 'setup':
      return (
        <StudentSetupScreen
          onCancel={() => setScreen('title')}
          onDone={(p) => {
            setProfile(p);
            setScreen('campus');
          }}
        />
      );
    case 'campus':
      return <CampusScreen profile={profile!} setProfile={setProfile} onExitToTitle={() => setScreen('title')} onReset={handleReset} />;
    case 'teacher':
      return <TeacherScreen onBack={() => setScreen('title')} onReset={handleReset} />;
  }
}
