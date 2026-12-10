import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './lib/store';
import { TabBar } from './components/ui';
import Welcome from './screens/Welcome';
import Setup from './screens/Setup';
import Home from './screens/Home';
import Hours from './screens/Hours';
import ShiftForm from './screens/ShiftForm';
import ExportTimesheet from './screens/ExportTimesheet';
import PrintTimesheet from './screens/PrintTimesheet';
import BeforeYouGo from './screens/BeforeYouGo';
import Plan from './screens/Plan';
import GoalDetail from './screens/GoalDetail';
import Insights from './screens/Insights';
import Settings from './screens/Settings';

const NO_TABS = ['/welcome', '/setup', '/print'];

export default function App() {
  const onboarded = useStore((s) => s.profile.onboarded);
  const { pathname } = useLocation();
  const showTabs = onboarded && !NO_TABS.some((p) => pathname.startsWith(p)) && !pathname.startsWith('/hours/');

  return (
    <div className="app">
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/print" element={<PrintTimesheet />} />
        {!onboarded ? (
          <Route path="*" element={<Navigate to="/welcome" replace />} />
        ) : (
          <>
            <Route path="/" element={<Home />} />
            <Route path="/hours" element={<Hours />} />
            <Route path="/hours/new" element={<ShiftForm />} />
            <Route path="/hours/export" element={<ExportTimesheet />} />
            <Route path="/hours/:id" element={<ShiftForm />} />
            <Route path="/go" element={<BeforeYouGo />} />
            <Route path="/plan" element={<Plan />} />
            <Route path="/plan/goal/:id" element={<GoalDetail />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
      {showTabs && <TabBar />}
    </div>
  );
}
